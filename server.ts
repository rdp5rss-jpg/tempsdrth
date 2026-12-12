import express from 'express';
import { MongoClient } from 'mongodb';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const MONGODB_URI = 'mongodb+srv://kubkefhfkefv:rjtnshbt5rshdrt@cluster0.zspd8kc.mongodb.net/';
const DB_NAME = 'laxmi_sunrise_demo';
const COLLECTION_NAME = 'submissions';

let dbClient: MongoClient | null = null;

async function getDb() {
  if (!dbClient) {
    dbClient = new MongoClient(MONGODB_URI);
    await dbClient.connect();
  }
  return dbClient.db(DB_NAME).collection(COLLECTION_NAME);
}

// API Routes
app.get('/api/submissions', async (req, res) => {
  try {
    const collection = await getDb();
    const items = await collection.find({}).sort({ createdAt: -1 }).toArray();
    const formatted = items.map((item) => ({
      id: String(item.submissionId || item._id),
      submissionId: String(item.submissionId || item._id),
      demoProfile: String(item.demoProfile || ''),
      profileName: String(item.profileName || ''),
      contact: String(item.contact || ''),
      magaa: String(item.magaa || ''),
      dateOfBirth: String(item.dateOfBirth || ''),
      points: Number(item.points || 0),
      expectedSalary: Number(item.expectedSalary || 0),
      status: item.status === 'pending' ? 'pending' : 'completed',
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString(),
    }));
    res.json(formatted);
  } catch (err) {
    console.error('Failed to fetch submissions from MongoDB:', err);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

app.post('/api/submissions/upsert', async (req, res) => {
  try {
    const { draftId, ...input } = req.body;
    const collection = await getDb();
    const nowIso = new Date().toISOString();
    const submissionId = draftId || `SUB-${Date.now().toString(36).toUpperCase()}`;

    const updateDoc = {
      submissionId,
      demoProfile: String(input.demoProfile || input.profileName || 'Draft Entry'),
      profileName: String(input.profileName || 'Draft Entry'),
      contact: String(input.contact || ''),
      magaa: String(input.magaa || ''),
      dateOfBirth: String(input.dateOfBirth || ''),
      points: Number(input.points || 0),
      expectedSalary: Number(input.expectedSalary || 0),
      status: input.status === 'pending' ? 'pending' : 'completed',
      updatedAt: nowIso,
    };

    let existing = await collection.findOne({ submissionId });
    if (existing) {
      await collection.updateOne({ submissionId }, { $set: updateDoc });
    } else {
      await collection.insertOne({
        ...updateDoc,
        createdAt: nowIso,
      });
    }

    const saved = await collection.findOne({ submissionId });
    res.json({
      id: submissionId,
      submissionId,
      demoProfile: String(saved?.demoProfile || ''),
      profileName: String(saved?.profileName || ''),
      contact: String(saved?.contact || ''),
      magaa: String(saved?.magaa || ''),
      dateOfBirth: String(saved?.dateOfBirth || ''),
      points: Number(saved?.points || 0),
      expectedSalary: Number(saved?.expectedSalary || 0),
      status: saved?.status === 'pending' ? 'pending' : 'completed',
      createdAt: saved?.createdAt || nowIso,
      updatedAt: saved?.updatedAt || nowIso,
    });
  } catch (err) {
    console.error('Failed to upsert submission in MongoDB:', err);
    res.status(500).json({ error: 'Failed to save submission' });
  }
});

app.patch('/api/submissions/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const collection = await getDb();
    const nowIso = new Date().toISOString();

    await collection.updateOne(
      { submissionId: id },
      { $set: { status: status === 'pending' ? 'pending' : 'completed', updatedAt: nowIso } }
    );

    const updated = await collection.findOne({ submissionId: id });
    if (!updated) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    res.json({
      id: updated.submissionId,
      submissionId: updated.submissionId,
      demoProfile: String(updated.demoProfile || ''),
      profileName: String(updated.profileName || ''),
      contact: String(updated.contact || ''),
      magaa: String(updated.magaa || ''),
      dateOfBirth: String(updated.dateOfBirth || ''),
      points: Number(updated.points || 0),
      expectedSalary: Number(updated.expectedSalary || 0),
      status: updated.status === 'pending' ? 'pending' : 'completed',
      createdAt: updated.createdAt || nowIso,
      updatedAt: updated.updatedAt || nowIso,
    });
  } catch (err) {
    console.error('Failed to update status in MongoDB:', err);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

app.delete('/api/submissions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const collection = await getDb();
    await collection.deleteOne({ submissionId: id });
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to delete submission in MongoDB:', err);
    res.status(500).json({ error: 'Failed to delete submission' });
  }
});

// Serve static files if dist exists, otherwise fall back
app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).send('App is running in dev mode. Please build first or use Vite dev server.');
    }
  });
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT} with MongoDB backend persistence`);
});
