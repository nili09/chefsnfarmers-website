-- Run with: wrangler d1 execute chefsnfarmers --file db/schema.sql
CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, phone TEXT, email TEXT, guests TEXT, date TEXT, time TEXT, notes TEXT, newsletter TEXT,
  received_at TEXT, ip TEXT
);
CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, email TEXT, phone TEXT, type TEXT, date TEXT, guests TEXT, budget TEXT, notes TEXT,
  received_at TEXT, ip TEXT
);
CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT, consent TEXT, received_at TEXT, ip TEXT
);
CREATE TABLE IF NOT EXISTS club (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, email TEXT, phone TEXT, birthday TEXT, sms_consent TEXT, consent TEXT,
  received_at TEXT, ip TEXT
);
CREATE TABLE IF NOT EXISTS rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, email TEXT, phone TEXT, event TEXT, guests TEXT, consent TEXT,
  received_at TEXT, ip TEXT
);
