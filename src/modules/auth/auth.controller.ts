import { Request, Response } from 'express';
import { sendResponse } from '../../utils/sendResponse.js';
import { SignupInput } from './auth.interface.js';
import { authService } from './auth.service.js';

const signup = async (req: Request, res: Response): Promise<void> => {
  const payload = req.body as SignupInput;
  const user = await authService.registerUser(payload);

  sendResponse(res, 201, 'User registered successfully', user);
};

export const authController = {
  signup,
};
