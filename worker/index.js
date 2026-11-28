/*
  Cloudflare Worker: serves the static site and handles the three forms.
  Form submissions are emailed to the restaurant (via MailChannels or Resend) and
  saved to a D1 database so nothing is lost. No third-party booking platform is used.

  Bindings expected (set in the Cloudflare dashboard, not in code):
    ASSETS   - static assets (the built site)
    DB       - D1 database (optional; submissions are stored if present)
    Secrets: NOTIFY_TO, NOTIFY_FROM, RESEND_API_KEY (optional)
*/

const FORMS = {
  reserve: { table: 'reservations', subject: 'New table request', fields: ['name', 'phone', 'email', 'guests', 'date', 'time', 'notes', 'newsletter'] },
  enquiry: { table: 'enquiries', subject: 'New private dining / catering enquiry', fields: ['name', 'email', 'phone', 'type', 'date', 'guests', 'budget', 'notes'] },
  newsletter: { table: 'subscribers', subject: 'New newsletter sign-up', fields: ['email', 'consent'] },
  club: { table: 'club', subject: 'New club / birthday sign-up', fields: ['name', 'email', 'phone', 'birthday', 'sms_consent', 'consent'] },
  rsvp: { table: 'rsvps', subject: 'New event RSVP', fields: ['name', 'email', 'phone', 'event', 'guests', 'consent'] },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/api\/(reserve|enquiry|newsletter|club|rsvp)\/?$/);
    if (match && request.method === 'POST') return handleForm(match[1], request, env);
    if (match) return json({ error: 'Method not allowed.' }, 405);
    return env.ASSETS.fetch(request);
  },
};

async function handleForm(kind, request, env) {
  const spec = FORMS[kind];
  const form = await request.formData();

  // Honeypot: real people leave the hidden "company" field empty.
  if ((form.get('company') || '').trim() !== '') return json({ message: 'Thank you.' });

  const data = {};
  for (const f of spec.fields) data[f] = (form.get(f) || '').toString().trim();

  if (!data.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) return json({ error: 'Please enter a valid email.' }, 400);
  if ((kind === 'newsletter' || kind === 'club') && data.consent !== 'yes') return json({ error: 'Please tick the consent box.' }, 400);

  const record = { ...data, received_at: new Date().toISOString(), ip: request.headers.get('CF-Connecting-IP') || '' };

  try { await store(env, spec.table, record); } catch (e) { /* storage is best-effort */ }
  try { await notify(env, spec.subject, kind, record); } catch (e) {
    return json({ error: "We couldn't send that just now." }, 502);
  }

  const messages = {
    reserve: "Thanks. We'll confirm your table by email or phone shortly.",
    enquiry: "Thanks. We'll come back to you with a menu and a quote.",
    newsletter: "You're on the list. Welcome.",
    club: "Welcome to the club. Watch your inbox around your birthday.",
    rsvp: "You're on the list. See you there.",
  };
  return json({ message: messages[kind] });
}

async function store(env, table, record) {
  if (!env.DB) return;
  const cols = Object.keys(record);
  const sql = `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
  await env.DB.prepare(sql).bind(...cols.map((c) => record[c])).run();
}

async function notify(env, subject, kind, record) {
  const to = env.NOTIFY_TO;
  const from = env.NOTIFY_FROM;
  if (!to || !from) return;
  const lines = Object.entries(record).filter(([k]) => !['ip'].includes(k)).map(([k, v]) => `${k}: ${v || '—'}`);
  const body = `${subject}\n\n${lines.join('\n')}`;

  if (env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: record.email, subject: `${subject} — Chefs N Farmers`, text: body }),
    });
    if (!res.ok) throw new Error('email failed');
    return;
  }
  // Fallback: MailChannels (free from Cloudflare Workers).
  const res = await fetch('https://api.mailchannels.net/tx/v1/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from, name: 'Chefs N Farmers website' },
      reply_to: { email: record.email },
      subject: `${subject} — Chefs N Farmers`,
      content: [{ type: 'text/plain', value: body }],
    }),
  });
  if (!res.ok) throw new Error('email failed');
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
