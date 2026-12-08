import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.resolve(DATA_DIR, 'wedding_rsvps.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS rsvps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guest_name TEXT NOT NULL,
    contact TEXT NOT NULL,
    attending INTEGER NOT NULL,
    guests_count INTEGER NOT NULL DEFAULT 1,
    events TEXT NOT NULL DEFAULT '[]',
    dietary_notes TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    invite_slug TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    passcode_hash TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS wedding_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    settings_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface DbRsvpRow {
  id: number;
  guest_name: string;
  contact: string;
  attending: number;
  guests_count: number;
  events: string;
  dietary_notes: string;
  message: string;
  invite_slug: string;
  created_at: string;
}

interface DbAdminRow {
  passcode_hash: string;
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) {
    return false;
  }
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) {
    return false;
  }
  const expectedBuffer = Buffer.from(keyHex, 'hex');
  const actualBuffer = crypto.scryptSync(passcode, salt, 64);
  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function getEnvPasscode(): string | null {
  const raw = process.env.ORGANIZER_PASSCODE;
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return null;
}

function getAdminConfigState(): { configured: boolean; source: 'env' | 'database' | 'none'; storedHash: string | null } {
  const envPass = getEnvPasscode();
  if (envPass) {
    return { configured: true, source: 'env', storedHash: null };
  }
  const row = db.prepare('SELECT passcode_hash FROM admin_config WHERE id = 1').get() as DbAdminRow | undefined;
  if (row && row.passcode_hash) {
    return { configured: true, source: 'database', storedHash: row.passcode_hash };
  }
  return { configured: false, source: 'none', storedHash: null };
}

function issueSessionToken(): string {
  const payload = {
    role: 'organizer',
    exp: Date.now() + 12 * 60 * 60 * 1000,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) {
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  const providedBuf = Buffer.from(providedSig, 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'organizer' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireOrganizerAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Organizer authentication is required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function mapDbRow(row: DbRsvpRow) {
  let parsedEvents: string[] = [];
  try {
    const raw = JSON.parse(row.events);
    if (Array.isArray(raw)) {
      parsedEvents = raw.filter((v): v is string => v === 'ceremony' || v === 'reception');
    }
  } catch {
    parsedEvents = [];
  }
  return {
    id: row.id,
    guestName: row.guest_name,
    contact: row.contact,
    attending: row.attending === 1,
    guestsCount: row.guests_count,
    events: parsedEvents,
    dietaryNotes: row.dietary_notes,
    message: row.message,
    inviteSlug: row.invite_slug,
    createdAt: row.created_at,
  };
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

const app = express();
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.get('/api/wedding', (_req: Request, res: Response) => {
  const row = db
    .prepare('SELECT settings_json FROM wedding_settings WHERE id = 1')
    .get() as { settings_json: string } | undefined;
  if (!row) {
    res.json({ settings: null });
    return;
  }
  try {
    res.json({ settings: JSON.parse(row.settings_json) });
  } catch {
    res.json({ settings: null });
  }
});

app.put('/api/admin/wedding', requireOrganizerAuth, (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const allowedKeys = [
    'brideFullName',
    'brideParents',
    'groomFullName',
    'groomParents',
    'weddingDateDisplay',
    'rsvpDeadline',
    'ceremonyVenue',
    'ceremonyAddress',
    'ceremonyTime',
    'receptionVenue',
    'receptionAddress',
    'receptionTime',
  ] as const;

  const clean: Record<string, string> = {};
  for (const key of allowedKeys) {
    const val = body[key];
    if (typeof val !== 'string' || val.trim().length < 2 || val.trim().length > 180) {
      res.status(400).json({ error: `Field "${key}" must be between 2 and 180 characters.` });
      return;
    }
    clean[key] = val.trim();
  }

  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO wedding_settings (id, settings_json, updated_at)
     VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at`,
  ).run(JSON.stringify(clean), now);

  res.json({ settings: clean });
});

app.get('/api/blessings', (_req: Request, res: Response) => {
  const rows = db
    .prepare(
      `SELECT id, guest_name, message, created_at
       FROM rsvps
       WHERE length(trim(message)) > 0
       ORDER BY datetime(created_at) DESC, id DESC
       LIMIT 24`,
    )
    .all() as Array<{ id: number; guest_name: string; message: string; created_at: string }>;

  res.json({
    blessings: rows.map((row) => ({
      id: row.id,
      guestName: row.guest_name,
      message: row.message,
      createdAt: row.created_at,
    })),
  });
});

app.post('/api/rsvps', (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
  const contact = typeof body.contact === 'string' ? body.contact.trim() : '';
  const attending = typeof body.attending === 'boolean' ? body.attending : null;
  const rawCount = typeof body.guestsCount === 'number' ? Math.trunc(body.guestsCount) : 1;
  const rawEvents = Array.isArray(body.events) ? body.events : [];
  const dietaryNotes = typeof body.dietaryNotes === 'string' ? body.dietaryNotes.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const inviteSlug = typeof body.inviteSlug === 'string' ? body.inviteSlug.trim() : '';

  if (guestName.length < 2 || guestName.length > 120) {
    res.status(400).json({ error: 'Please enter a guest or family name (2–120 characters).' });
    return;
  }
  if (contact.length < 3 || contact.length > 120) {
    res.status(400).json({ error: 'Please enter a valid mobile number or email address.' });
    return;
  }
  if (attending === null) {
    res.status(400).json({ error: 'Please confirm whether you will be able to attend.' });
    return;
  }

  const validEvents = rawEvents.filter(
    (item): item is 'ceremony' | 'reception' => item === 'ceremony' || item === 'reception',
  );

  if (attending && validEvents.length === 0) {
    res.status(400).json({ error: 'Please select at least one celebration event you plan to attend.' });
    return;
  }

  const guestsCount = attending ? Math.min(Math.max(rawCount, 1), 6) : 0;
  const safeDietary = dietaryNotes.slice(0, 300);
  const safeMessage = message.slice(0, 600);
  const safeInviteSlug = inviteSlug.slice(0, 120);
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO rsvps (guest_name, contact, attending, guests_count, events, dietary_notes, message, invite_slug, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const info = stmt.run(
    guestName,
    contact,
    attending ? 1 : 0,
    guestsCount,
    JSON.stringify(attending ? Array.from(new Set(validEvents)) : []),
    safeDietary,
    safeMessage,
    safeInviteSlug,
    createdAt,
  );

  const created = db.prepare('SELECT * FROM rsvps WHERE id = ?').get(info.lastInsertRowid) as DbRsvpRow;
  res.status(201).json({ rsvp: mapDbRow(created) });
});

app.get('/api/admin/status', (_req: Request, res: Response) => {
  const state = getAdminConfigState();
  res.json({ configured: state.configured, source: state.source });
});

app.post('/api/admin/setup', (req: Request, res: Response) => {
  const state = getAdminConfigState();
  if (state.configured) {
    res.status(409).json({ error: 'An organizer passcode has already been configured.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
  if (passcode.length < 6 || passcode.length > 72) {
    res.status(400).json({ error: 'Passcode must be between 6 and 72 characters.' });
    return;
  }

  const hash = hashPasscode(passcode);
  const now = new Date().toISOString();
  const insertResult = db
    .prepare(
      `INSERT INTO admin_config (id, passcode_hash, updated_at)
       VALUES (1, ?, ?)
       ON CONFLICT(id) DO NOTHING`,
    )
    .run(hash, now);

  if (insertResult.changes === 0) {
    res.status(409).json({ error: 'An organizer passcode has already been configured.' });
    return;
  }

  res.status(201).json({ token: issueSessionToken(), source: 'database' });
});

app.post('/api/admin/login', (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
  if (!passcode) {
    res.status(400).json({ error: 'Please enter the organizer passcode.' });
    return;
  }

  const state = getAdminConfigState();
  if (!state.configured) {
    res.status(400).json({ error: 'Organizer passcode is not yet configured.' });
    return;
  }

  let valid = false;
  if (state.source === 'env') {
    const envPass = getEnvPasscode();
    valid = envPass !== null && constantTimeStringMatch(passcode, envPass);
  } else if (state.storedHash) {
    valid = verifyPasscodeHash(passcode, state.storedHash);
  }

  if (!valid) {
    res.status(401).json({ error: 'Incorrect organizer passcode.' });
    return;
  }

  res.json({ token: issueSessionToken(), source: state.source });
});

app.get('/api/admin/rsvps', requireOrganizerAuth, (req: Request, res: Response) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const attendanceFilter = typeof req.query.attendance === 'string' ? req.query.attendance : 'all';
  const eventFilter = typeof req.query.event === 'string' ? req.query.event : 'all';

  const allRows = db.prepare('SELECT * FROM rsvps ORDER BY datetime(created_at) DESC, id DESC').all() as DbRsvpRow[];
  const allMapped = allRows.map(mapDbRow);

  const stats = allMapped.reduce(
    (acc, item) => {
      acc.totalResponses += 1;
      if (item.attending) {
        acc.attendingResponses += 1;
        acc.totalConfirmedGuests += item.guestsCount;
        if (item.events.includes('ceremony')) {
          acc.ceremonyGuests += item.guestsCount;
        }
        if (item.events.includes('reception')) {
          acc.receptionGuests += item.guestsCount;
        }
      } else {
        acc.declinedResponses += 1;
      }
      return acc;
    },
    {
      totalResponses: 0,
      attendingResponses: 0,
      declinedResponses: 0,
      totalConfirmedGuests: 0,
      ceremonyGuests: 0,
      receptionGuests: 0,
    },
  );

  const filtered = allMapped.filter((item) => {
    if (attendanceFilter === 'attending' && !item.attending) {
      return false;
    }
    if (attendanceFilter === 'declined' && item.attending) {
      return false;
    }
    if (eventFilter === 'ceremony' && !item.events.includes('ceremony')) {
      return false;
    }
    if (eventFilter === 'reception' && !item.events.includes('reception')) {
      return false;
    }
    if (search) {
      const haystack = `${item.guestName} ${item.contact} ${item.message} ${item.inviteSlug}`.toLowerCase();
      if (!haystack.includes(search)) {
        return false;
      }
    }
    return true;
  });

  res.json({ rsvps: filtered, stats });
});

app.get('/api/admin/rsvps/export', requireOrganizerAuth, (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM rsvps ORDER BY datetime(created_at) DESC, id DESC').all() as DbRsvpRow[];
  const mapped = rows.map(mapDbRow);

  const headers = [
    'ID',
    'Guest Name',
    'Contact',
    'Attendance',
    'Party Size',
    'Events',
    'Dietary Notes',
    'Message',
    'Invited As',
    'Submitted At',
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...mapped.map((item) =>
      [
        item.id,
        item.guestName,
        item.contact,
        item.attending ? 'Attending' : 'Unable to Attend',
        item.guestsCount,
        item.events.join(' & '),
        item.dietaryNotes,
        item.message,
        item.inviteSlug,
        item.createdAt,
      ]
        .map(escapeCsvCell)
        .join(','),
    ),
  ];

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="eternal-promise-rsvps.csv"');
  res.send(lines.join('\r\n'));
});

app.delete('/api/admin/rsvps/:id', requireOrganizerAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid RSVP record ID.' });
    return;
  }
  const result = db.prepare('DELETE FROM rsvps WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'RSVP record not found.' });
    return;
  }
  res.json({ deleted: true });
});


async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');


    const vite = await createViteServer({
      server: {
        middlewareMode: true,
      },
      appType: 'spa',
      optimizeDeps: {
        include: ['is-mobile'],
      },
    });



    app.use(vite.middlewares);

  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Wedding Invitation Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
