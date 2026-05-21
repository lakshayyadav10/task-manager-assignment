// server/src/modules/auth/auth.controller.js
import { registerSchema, loginSchema } from './auth.schema.js';
import { UserModel } from '../users/users.model.js';
import { hashPassword, verifyPassword } from '../../utils/crypto.js';
import { signToken } from '../../utils/jwt.js';

export async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await UserModel.findOne({ email: data.email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const { hash, salt } = await hashPassword(data.password);

    const user = await UserModel.create({
      name: data.name,
      email: data.email,
      passwordHash: hash,
      passwordSalt: salt,
      role: 'member', // ← HARDCODED — client can never choose this
    });

    const token = signToken({ sub: user._id, role: user.role });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const data = loginSchema.parse(req.body);
    const user = await UserModel.findOne({ email: data.email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await verifyPassword(data.password, user.passwordHash, user.passwordSalt);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken({ sub: user._id, role: user.role });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  res.json({ user: req.user });
}

