import bcrypt from 'bcrypt';
import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { SignupInput, UserPublicRecord } from './auth.interface.js';

const SALT_ROUNDS = 10;

const registerUser = async (payload: SignupInput): Promise<UserPublicRecord> => {
  const existingUser = await pool.query<{ id: number }>(
    'SELECT id FROM users WHERE email = $1',
    [payload.email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError('Email is already registered', 409);
  }

  const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

  const result = await pool.query<UserPublicRecord>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [payload.name, payload.email, hashedPassword, payload.role]
  );

  return result.rows[0];
};

export const authService = {
  registerUser,
};
