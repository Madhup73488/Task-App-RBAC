import { Request, Response, NextFunction } from 'express';

const KNOWN_ERRORS: Record<string, number> = {
  'Email already in use': 409,
  'Invalid email or password': 401,
  'User not found': 404,
  'Project not found': 404,
  'Ticket not found': 404,
  'Invitation not found': 404,
  'Invalid invitation token': 400,
  'Invitation has already been accepted': 409,
  'Invitation token has expired': 410,
  'A pending invitation already exists for this email and project': 409,
  'Forbidden': 403,
  'Not a member of this project': 403,
};

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  const status = KNOWN_ERRORS[err.message] ?? 500;
  const isServerError = status >= 500;

  if (isServerError) {
    console.error(`\x1b[31m[ERROR]\x1b[0m ${req.method} ${req.path}`);
    console.error(err.stack ?? err.message);
  } else {
    console.warn(`\x1b[33m[WARN]\x1b[0m ${req.method} ${req.path} → ${status} ${err.message}`);
  }

  res.status(status).json({
    success: false,
    message: err.message,
  });
}
