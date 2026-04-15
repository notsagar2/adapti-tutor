// Auth controller: register, login, logout, me.
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import StudentProfile from '../models/StudentProfile';
import { AuthRequest } from '../middleware/auth';

const signToken = (userId: string) =>
  jwt.sign({ userId }, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  } as jwt.SignOptions);

export const register = async (req: Request, res: Response) => {
  const { email, password, name, proficiencyLevel } = req.body || {};
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'email, password, name are required' });
  }

  const allowedLevels = ['beginner', 'intermediate', 'advanced'];
  const level = allowedLevels.includes(proficiencyLevel) ? proficiencyLevel : 'beginner';

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already in use' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash, name });

  await StudentProfile.create({ userId: user._id, proficiencyLevel: level });

  const token = signToken(String(user._id));
  return res.status(201).json({
    token,
    user: { id: user._id, email: user.email, name: user.name, role: user.role },
  });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'email and password required' });
  }

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  user.lastLogin = new Date();
  await user.save();

  const token = signToken(String(user._id));
  return res.json({
    token,
    user: { id: user._id, email: user.email, name: user.name, role: user.role },
  });
};

export const logout = async (_req: Request, res: Response) => {
  return res.json({ message: 'Logged out' });
};

export const me = async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.userId).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.json({
    user: { id: user._id, email: user.email, name: user.name, role: user.role },
  });
};
