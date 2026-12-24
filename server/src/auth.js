import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const User = mongoose.model('User', new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }
}));

const sign = user => ({ token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' }) });

// Strings only, which also blocks query objects such as { "$ne": null }
function credentials(req, res, next) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) ||
      typeof password !== 'string' || password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: 'Enter a valid email and a password of 8 to 72 characters' });
  }
  req.email = email.trim().toLowerCase();
  next();
}

export const auth = Router();

auth.post('/register', credentials, async (req, res, next) => {
  try {
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    res.status(201).json(sign(await User.create({ email: req.email, passwordHash })));
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'That email is already registered' });
    next(err);
  }
});

auth.post('/login', credentials, async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.email });
    const ok = user && await bcrypt.compare(req.body.password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Wrong email or password' });
    res.json(sign(user));
  } catch (err) {
    next(err);
  }
});

export function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again' });
  }
}
