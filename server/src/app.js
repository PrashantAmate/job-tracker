import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { auth, requireAuth } from './auth.js';
import Application from './model.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', auth);
app.use('/api/applications', requireAuth);

const FIELDS = ['company', 'role', 'status', 'deadline', 'notes'];
// Accept only known fields from the client
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter(f => f in body).map(f => [f, body[f]]));

// Forward async errors to the error handler
const wrap = fn => (req, res, next) => fn(req, res).catch(next);

const checkId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ error: 'Invalid id' });

app.get('/api/applications', wrap(async (req, res) => {
  res.json(await Application.find({ owner: req.userId }).sort({ createdAt: -1 }));
}));

app.post('/api/applications', wrap(async (req, res) => {
  res.status(201).json(await Application.create({ ...pick(req.body), owner: req.userId }));
}));

app.put('/api/applications/:id', checkId, wrap(async (req, res) => {
  const doc = await Application.findOneAndUpdate({ _id: req.params.id, owner: req.userId }, pick(req.body),
    { new: true, runValidators: true });
  if (!doc) return res.status(404).json({ error: 'Application not found' });
  res.json(doc);
}));

app.delete('/api/applications/:id', checkId, wrap(async (req, res) => {
  const doc = await Application.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  if (!doc) return res.status(404).json({ error: 'Application not found' });
  res.status(204).end();
}));

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

export default app;
