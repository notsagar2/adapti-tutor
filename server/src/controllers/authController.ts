// Auth controller stubs: register, login, logout, me.
import { Request, Response } from 'express';

export const register = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};

export const login = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};

export const logout = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};

export const me = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};
