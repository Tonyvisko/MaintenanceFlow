// Authentication Controller - HTTP Request Handlers

import { Request, Response, NextFunction } from 'express';
import { AuthService, initializeAuthService } from '../services/auth.service';
import { SuccessResponse, ErrorResponse, ApiError } from '../utils/errors';

// Initialize auth service
export const initAuth = async () => {
    await initializeAuthService();
};

/**
 * POST /auth/register
 * Register new user
 */
export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = await AuthService.register(req.body);
        res.status(201).json(SuccessResponse(user, 'User registered successfully', 201));
    } catch (error) {
        next(error);
    }
};

/**
 * POST /auth/login
 * Login and get JWT token
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await AuthService.login(req.body);
        res.status(200).json(SuccessResponse(result, 'Login successful', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * POST /auth/refresh
 * Refresh JWT token
 */
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { token } = req.body;
        if (!token) {
            throw new ApiError(400, 'BAD_REQUEST', 'Token required');
        }
        const newToken = AuthService.refreshToken(token);
        res.status(200).json(SuccessResponse({ token: newToken }, 'Token refreshed', 200));
    } catch (error) {
        next(error);
    }
};

/**
 * GET /auth/activate
 * Render activation page for password setup
 */
export const activateAccountPage = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.query.token as string | undefined;
        if (!token) {
            throw new ApiError(400, 'BAD_REQUEST', 'Activation token required');
        }

        const activationInfo = await AuthService.getActivationInfo(token);
        const html = `<!doctype html>
<html>
  <head><title>Activate Account</title></head>
  <body style="font-family:Arial,sans-serif;max-width:480px;margin:40px auto;">
    <h2>Set your password</h2>
    <p>Activating account for <strong>${activationInfo.email}</strong>.</p>
    <form method="POST" action="/auth/activate">
      <input type="hidden" name="token" value="${token}" />
      <div style="margin-bottom:12px;"><label>Password</label><br/><input type="password" name="password" required style="width:100%;padding:8px;" /></div>
      <div style="margin-bottom:12px;"><label>Confirm Password</label><br/><input type="password" name="confirmPassword" required style="width:100%;padding:8px;" /></div>
      <button type="submit" style="padding:10px 16px;">Activate Account</button>
    </form>
  </body>
</html>`;

        res.type('html').send(html);
    } catch (error) {
        next(error);
    }
};

/**
 * POST /auth/activate
 * Complete account activation by setting the first password
 */
export const activateAccount = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { token, password, confirmPassword } = req.body;
        const activatedUser = await AuthService.activateAccount(token, password, confirmPassword);
        res.status(200).json(SuccessResponse(activatedUser, 'Account activated successfully', 200));
    } catch (error) {
        next(error);
    }
};
