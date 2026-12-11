import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';

type SubmissionStatus = 'completed' | 'pending';
type AuthMode = 'env' | 'claimed' | 'unclaimed';

interface StoredAdminCredential {
  email: string;
  passwordHash: string;
  updatedAt: string;
}

interface StoredSubmission {
  id: string;
  submissionId: string;
  demoProfile: string;
  profileName: string;
  contact: string;
  dateOfBirth: string;
  points: number;
  status: SubmissionStatus;
  createdAt: string;
  updatedAt: string;
}

interface AdminStoreData {
  admin: StoredAdminCredential | null;
  submissions: StoredSubmission[];
}

interface SessionPayload {
  email: string;
  iat: number;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  adminUser?: {
    email: string;
    authMode: Exclude<AuthMode, 'unclaimed'>;
  };
}

const PORT = Number(process.env.APP_PORT) || 3000;
const STORE_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(STORE_DIR, 'admin-store.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

// Session signing key: read from process.env or generate ephemeral per-process secret
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

function ensureStoreLoaded(): AdminStoreData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AdminStoreData>;
      return {
        admin:
          parsed.admin &&
          typeof parsed.admin.email === 'string' &&
          typeof parsed.admin.passwordHash === 'string'
            ? {
                email: parsed.admin.email,
                passwordHash: parsed.admin.passwordHash,
                updatedAt:
                  typeof parsed.admin.updatedAt === 'string'
                    ? parsed.admin.updatedAt
                    : new Date().toISOString(),
              }
            : null,
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      };
    }
  } catch {
    // Fall back to empty store if unreadable/corrupt
  }
  return { admin: null, submissions: [] };
}

let storeCache: AdminStoreData = ensureStoreLoaded();

function persistStore(nextStore: AdminStoreData): void {
  storeCache = nextStore;
  fs.mkdirSync(STORE_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(nextStore, null, 2), { mode: 0o600 });
}

function getEnvCredentials(): { email: string; password: string } | null {
  const email = process.env.ADMIN_EMAIL?.trim() ?? '';
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (email.length > 0 && password.length > 0) {
    return { email, password };
  }
  return null;
}

function getAuthMode(): AuthMode {
  if (getEnvCredentials()) {
    return 'env';
  }
  if (storeCache.admin) {
    return 'claimed';
  }
  return 'unclaimed';
}

function safeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function signSessionToken(email: string): string {
  const now = Date.now();
  const payload: SessionPayload = {
    email,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as Partial<SessionPayload>;
    if (
      typeof parsed.email !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return {
      email: parsed.email,
      iat: typeof parsed.iat === 'number' ? parsed.iat : 0,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const mode = getAuthMode();
  if (mode === 'unclaimed') {
    res.status(401).json({ error: 'Admin account setup is required.' });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  const activeEmail =
    mode === 'env' ? getEnvCredentials()!.email : storeCache.admin?.email ?? '';
  if (!safeEqualStrings(payload.email.toLowerCase(), activeEmail.toLowerCase())) {
    res.status(401).json({ error: 'Session no longer matches the active administrator.' });
    return;
  }

  req.adminUser = {
    email: activeEmail,
    authMode: mode,
  };
  next();
}

function sortSubmissionsDesc(list: StoredSubmission[]): StoredSubmission[] {
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

const SAMPLE_ENTRIES: Array<{
  id: string;
  demoProfile: string;
  profileName: string;
  contact: string;
  dateOfBirth: string;
  points: number;
  status: SubmissionStatus;
}> = [
  {
    id: 'SUB-DEMO-1001',
    demoProfile: 'Sunrise Member #101',
    profileName: 'Aarav Thapa (Sample)',
    contact: '980-000-0101',
    dateOfBirth: '1995-04-12',
    points: 14200,
    status: 'completed',
  },
  {
    id: 'SUB-DEMO-1002',
    demoProfile: 'Sunrise Member #102',
    profileName: 'Prativa Shrestha (Sample)',
    contact: 'prativa.demo@example.com',
    dateOfBirth: '1998-08-23',
    points: 8650,
    status: 'completed',
  },
  {
    id: 'SUB-DEMO-1003',
    demoProfile: 'Sunrise Member #103',
    profileName: 'Bikash Gurung (Sample)',
    contact: '980-000-0103',
    dateOfBirth: '1992-11-05',
    points: 3400,
    status: 'pending',
  },
  {
    id: 'SUB-DEMO-1004',
    demoProfile: 'Sunrise Member #104',
    profileName: 'Srijana Karki (Sample)',
    contact: '',
    dateOfBirth: '1999-02-18',
    points: 19500,
    status: 'completed',
  },
  {
    id: 'SUB-DEMO-1005',
    demoProfile: 'Sunrise Member #105',
    profileName: 'Nabin Adhikari (Sample)',
    contact: 'nabin.demo@example.com',
    dateOfBirth: '1991-07-29',
    points: 5100,
    status: 'pending',
  },
  {
    id: 'SUB-DEMO-1006',
    demoProfile: 'Sunrise Member #106',
    profileName: 'Anisha Tamang (Sample)',
    contact: '980-000-0106',
    dateOfBirth: '1997-12-03',
    points: 11800,
    status: 'completed',
  },
];

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Auth status (public metadata only; never exposes secrets)
  app.get('/api/admin/auth/status', (_req: Request, res: Response) => {
    const mode = getAuthMode();
    res.json({
      mode,
      configured: mode !== 'unclaimed',
    });
  });

  // One-time first-run admin setup when no env credentials or claimed hash exist
  let claimLocked = false;
  app.post('/api/admin/auth/claim', (req: Request, res: Response) => {
    if (claimLocked || getAuthMode() !== 'unclaimed') {
      res.status(409).json({ error: 'Administrator credentials are already configured.' });
      return;
    }

    claimLocked = true;
    try {
      const body = req.body as Record<string, unknown>;
      const email = typeof body?.email === 'string' ? body.email.trim() : '';
      const password = typeof body?.password === 'string' ? body.password : '';

      if (!isValidEmailFormat(email)) {
        res.status(400).json({ error: 'Please enter a valid admin email address.' });
        return;
      }
      if (password.length < 8 || password.length > 256) {
        res.status(400).json({ error: 'Password must be between 8 and 256 characters.' });
        return;
      }

      const passwordHash = hashPassword(password);
      persistStore({
        ...storeCache,
        admin: {
          email,
          passwordHash,
          updatedAt: new Date().toISOString(),
        },
      });

      const token = signSessionToken(email);
      res.status(201).json({
        token,
        email,
        authMode: 'claimed',
      });
    } finally {
      claimLocked = false;
    }
  });

  // Server-side Email/Password login
  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const mode = getAuthMode();
    if (mode === 'unclaimed') {
      res.status(409).json({
        error: 'Admin account has not been set up yet. Complete initial setup first.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Please enter both your admin email and password.' });
      return;
    }

    if (mode === 'env') {
      const envCreds = getEnvCredentials()!;
      const emailMatch = safeEqualStrings(email.toLowerCase(), envCreds.email.toLowerCase());
      const passwordMatch = safeEqualStrings(password, envCreds.password);
      if (!emailMatch || !passwordMatch) {
        res.status(401).json({ error: 'Invalid admin email or password.' });
        return;
      }
      const token = signSessionToken(envCreds.email);
      res.json({
        token,
        email: envCreds.email,
        authMode: 'env',
      });
      return;
    }

    const claimed = storeCache.admin;
    if (!claimed) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    const emailMatch = safeEqualStrings(email.toLowerCase(), claimed.email.toLowerCase());
    const passwordMatch = verifyPasswordHash(password, claimed.passwordHash);
    if (!emailMatch || !passwordMatch) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    const token = signSessionToken(claimed.email);
    res.json({
      token,
      email: claimed.email,
      authMode: 'claimed',
    });
  });

  app.get('/api/admin/auth/me', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({
      email: req.adminUser!.email,
      authMode: req.adminUser!.authMode,
    });
  });

  app.post(
    '/api/admin/security/email',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      if (req.adminUser!.authMode === 'env') {
        res.status(400).json({
          error:
            'Admin email is currently managed by environment secrets (ADMIN_EMAIL). Update it in your environment configuration.',
        });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const newEmail = typeof body?.newEmail === 'string' ? body.newEmail.trim() : '';
      const currentPassword =
        typeof body?.currentPassword === 'string' ? body.currentPassword : '';

      if (!isValidEmailFormat(newEmail)) {
        res.status(400).json({ error: 'Please enter a valid new email address.' });
        return;
      }
      if (!currentPassword || !storeCache.admin) {
        res.status(400).json({ error: 'Please enter your current password to confirm.' });
        return;
      }
      if (!verifyPasswordHash(currentPassword, storeCache.admin.passwordHash)) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      persistStore({
        ...storeCache,
        admin: {
          ...storeCache.admin,
          email: newEmail,
          updatedAt: new Date().toISOString(),
        },
      });

      const token = signSessionToken(newEmail);
      res.json({
        email: newEmail,
        token,
      });
    },
  );

  app.post(
    '/api/admin/security/password',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      if (req.adminUser!.authMode === 'env') {
        res.status(400).json({
          error:
            'Admin password is currently managed by environment secrets (ADMIN_PASSWORD). Update it in your environment configuration.',
        });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const currentPassword =
        typeof body?.currentPassword === 'string' ? body.currentPassword : '';
      const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

      if (!currentPassword || !storeCache.admin) {
        res.status(400).json({ error: 'Please enter your current password.' });
        return;
      }
      if (newPassword.length < 8 || newPassword.length > 256) {
        res.status(400).json({ error: 'New password must be between 8 and 256 characters.' });
        return;
      }
      if (!verifyPasswordHash(currentPassword, storeCache.admin.passwordHash)) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      persistStore({
        ...storeCache,
        admin: {
          ...storeCache.admin,
          passwordHash: hashPassword(newPassword),
          updatedAt: new Date().toISOString(),
        },
      });

      res.json({ ok: true });
    },
  );

  // Public submission endpoint for the demo web form
  app.post('/api/submissions', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const requestedId =
      typeof body?.submissionId === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(body.submissionId)
        ? body.submissionId
        : `SUB-${Date.now().toString(36).toUpperCase()}`;

    const profileName =
      typeof body?.profileName === 'string' && body.profileName.trim().length > 0
        ? body.profileName.trim().slice(0, 120)
        : 'Demo Member';
    const demoProfile =
      typeof body?.demoProfile === 'string' && body.demoProfile.trim().length > 0
        ? body.demoProfile.trim().slice(0, 120)
        : profileName;
    const contact = typeof body?.contact === 'string' ? body.contact.trim().slice(0, 120) : '';
    const dateOfBirth =
      typeof body?.dateOfBirth === 'string' ? body.dateOfBirth.trim().slice(0, 20) : '';
    const rawPoints = typeof body?.points === 'number' ? body.points : Number(body?.points ?? 0);
    const status: SubmissionStatus = body?.status === 'pending' ? 'pending' : 'completed';

    const points = Number.isFinite(rawPoints)
      ? Math.max(0, Math.min(1000000000, Math.round(rawPoints)))
      : 0;

    const nowIso = new Date().toISOString();
    const record: StoredSubmission = {
      id: requestedId,
      submissionId: requestedId,
      demoProfile,
      profileName,
      contact,
      dateOfBirth,
      points,
      status,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    persistStore({
      ...storeCache,
      submissions: [record, ...storeCache.submissions.filter((s) => s.submissionId !== requestedId)],
    });

    res.status(201).json({
      ok: true,
      submission: record,
    });
  });

  app.get('/api/admin/submissions', requireAdminAuth, (_req: Request, res: Response) => {
    res.json({
      submissions: sortSubmissionsDesc(storeCache.submissions),
    });
  });

  app.post('/api/admin/submissions', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const demoProfile =
      typeof body?.demoProfile === 'string' ? body.demoProfile.trim().slice(0, 120) : '';
    const profileName =
      typeof body?.profileName === 'string' ? body.profileName.trim().slice(0, 120) : '';
    const contact = typeof body?.contact === 'string' ? body.contact.trim().slice(0, 120) : '';
    const dateOfBirth =
      typeof body?.dateOfBirth === 'string' ? body.dateOfBirth.trim().slice(0, 20) : '';
    const rawPoints = typeof body?.points === 'number' ? body.points : Number(body?.points ?? 0);
    const status: SubmissionStatus = body?.status === 'pending' ? 'pending' : 'completed';

    if (!demoProfile || !profileName) {
      res.status(400).json({ error: 'Demo Profile and Demo Profile Name are required.' });
      return;
    }

    const points = Number.isFinite(rawPoints)
      ? Math.max(0, Math.min(1000000000, Math.round(rawPoints)))
      : 0;

    const cleanId = `SUB-${Date.now().toString(36).toUpperCase()}`;
    const nowIso = new Date().toISOString();
    const record: StoredSubmission = {
      id: cleanId,
      submissionId: cleanId,
      demoProfile,
      profileName,
      contact,
      dateOfBirth,
      points,
      status,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    persistStore({
      ...storeCache,
      submissions: [record, ...storeCache.submissions],
    });

    res.status(201).json({ submission: record });
  });

  app.post('/api/admin/submissions/seed', requireAdminAuth, (_req: Request, res: Response) => {
    const existingById = new Map(storeCache.submissions.map((item) => [item.submissionId, item]));
    const nowMs = Date.now();

    SAMPLE_ENTRIES.forEach((entry, index) => {
      const existing = existingById.get(entry.id);
      const timestamp = new Date(nowMs - index * 60_000).toISOString();
      existingById.set(entry.id, {
        id: entry.id,
        submissionId: entry.id,
        demoProfile: entry.demoProfile,
        profileName: entry.profileName,
        contact: entry.contact,
        dateOfBirth: entry.dateOfBirth,
        points: entry.points,
        status: entry.status,
        createdAt: existing?.createdAt ?? timestamp,
        updatedAt: timestamp,
      });
    });

    const nextSubmissions = sortSubmissionsDesc(Array.from(existingById.values()));
    persistStore({
      ...storeCache,
      submissions: nextSubmissions,
    });

    res.json({
      submissions: nextSubmissions,
      addedCount: SAMPLE_ENTRIES.length,
    });
  });

  app.patch(
    '/api/admin/submissions/:submissionId',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const targetId = String(req.params.submissionId || '').trim();
      const body = req.body as Record<string, unknown>;
      const nextStatus: SubmissionStatus | null =
        body?.status === 'completed' || body?.status === 'pending' ? body.status : null;

      if (!nextStatus) {
        res.status(400).json({ error: 'Invalid submission status.' });
        return;
      }

      const idx = storeCache.submissions.findIndex((item) => item.submissionId === targetId);
      if (idx === -1) {
        res.status(404).json({ error: 'Submission not found.' });
        return;
      }

      const updated: StoredSubmission = {
        ...storeCache.submissions[idx],
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };
      const nextList = [...storeCache.submissions];
      nextList[idx] = updated;

      persistStore({
        ...storeCache,
        submissions: nextList,
      });

      res.json({ submission: updated });
    },
  );

  app.delete(
    '/api/admin/submissions/:submissionId',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const targetId = String(req.params.submissionId || '').trim();
      const filtered = storeCache.submissions.filter((item) => item.submissionId !== targetId);
      if (filtered.length === storeCache.submissions.length) {
        res.status(404).json({ error: 'Submission not found.' });
        return;
      }

      persistStore({
        ...storeCache,
        submissions: filtered,
      });

      res.json({ ok: true });
    },
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
