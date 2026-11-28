// Validates the content JSON so a bad edit from a prompt fails before it deploys.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content');
const errors = [];
const read = (f) => {
  try { return JSON.parse(readFileSync(join(root, f), 'utf8')); }
  catch (e) { errors.push(`${f}: not valid JSON — ${e.message}`); return null; }
};
const isTime = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
const diets = new Set(['vegetarian', 'vegan', 'gluten-free']);

const site = read('site.json');
if (site) {
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  if (!Array.isArray(site.hours) || site.hours.length !== 7) errors.push('site.json: hours must list all 7 days.');
  else site.hours.forEach((d, i) => {
    if (d.day !== days[i]) errors.push(`site.json: hours[${i}] should be ${days[i]}.`);
    (d.open || []).forEach((r, j) => {
      if (!Array.isArray(r) || r.length !== 2 || !isTime(r[0]) || !isTime(r[1]))
        errors.push(`site.json: ${d.day} range ${j + 1} must be ["HH:MM","HH:MM"].`);
      else if (r[0] >= r[1]) errors.push(`site.json: ${d.day} range ${j + 1} opens after it closes.`);
    });
  });
  if (!site.phone) errors.push('site.json: phone is missing.');
}

const menus = read('menus.json');
if (menus) {
  if (!Array.isArray(menus.menus)) errors.push('menus.json: "menus" must be a list.');
  else menus.menus.forEach((m) => (m.sections || []).forEach((s) => (s.items || []).forEach((i) => {
    if (!i.name) errors.push(`menus.json: an item in "${m.title} / ${s.title}" has no name.`);
    if (i.price != null && !/^\d+(\.\d{1,2})?$/.test(String(i.price)))
      errors.push(`menus.json: price for "${i.name}" should be a number like "18" or "2.50" (no $).`);
    (i.diet || []).forEach((d) => { if (!diets.has(d)) errors.push(`menus.json: "${i.name}" has unknown diet "${d}".`); });
  })));
}

const events = read('events.json');
if (events) (events.items || []).forEach((e) => {
  if (!e.title) errors.push('events.json: an event has no title.');
  if (!isDate(e.date)) errors.push(`events.json: "${e.title}" has an invalid date (need YYYY-MM-DD).`);
});

const specials = read('specials.json');
if (specials) (specials.items || []).forEach((s) => { if (!s.name) errors.push('specials.json: a special has no name.'); });

read('story.json');
read('private-dining.json');

if (errors.length) {
  console.error('Content check failed:\n' + errors.map((e) => ' - ' + e).join('\n'));
  process.exit(1);
}
console.log('Content check passed.');
