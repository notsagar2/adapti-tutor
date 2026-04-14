// Chat controller stubs: start, send message, history, end session.
import { Request, Response } from 'express';

export const startSession = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};

export const sendMessage = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};

export const getSession = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};

export const endSession = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};

export const getHistory = async (_req: Request, res: Response) => {
  return res.status(501).json({ message: 'Not implemented' });
};
