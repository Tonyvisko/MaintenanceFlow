// User Service Routes

import { Router } from 'express';
import { verifyJWT, checkRole } from '../middleware/auth.middleware';
import * as authController from '../controllers/auth.controller';
import * as userController from '../controllers/user.controller';
import {
    validateRegisterRequest,
    validateLoginRequest,
    validateRefreshTokenRequest,
    validateActivateRequest,
    validateChangePasswordRequest,
    validateUpdateProfileRequest,
    validateAdminCreateUserRequest,
    validateUpdateUserRequest,
} from '../middleware/validation.middleware';

const router = Router();

// ===== Public Routes (No Authentication) =====

/**
 * POST /auth/register
 * Register new user
 */
router.post('/auth/register', verifyJWT, checkRole('ADMIN'), validateRegisterRequest, authController.register);

/**
 * POST /auth/login
 * Login and get JWT token
 */
router.post('/auth/login', validateLoginRequest, authController.login);

/**
 * POST /auth/refresh
 * Refresh JWT token
 */
router.post('/auth/refresh', validateRefreshTokenRequest, authController.refreshToken);

/**
 * GET /auth/activate
 * Show activation form for first-time password setup
 */
router.get('/auth/activate', authController.activateAccountPage);

/**
 * POST /auth/activate
 * Complete account activation and set password
 */
router.post('/auth/activate', validateActivateRequest, authController.activateAccount);

// ===== Protected Routes (Authentication Required) =====

/**
 * GET /me
 * Get current user profile
 */
router.get('/me', verifyJWT, userController.getProfile);

/**
 * PUT /me
 * Update current user profile
 */
router.put('/me', verifyJWT, validateUpdateProfileRequest, userController.updateProfile);

/**
 * POST /me/change-password
 * Change password
 */
router.post('/me/change-password', verifyJWT, validateChangePasswordRequest, userController.changePassword);

// ===== Admin Routes (Admin Only) =====

/**
 * GET /users
 * Get all users
 */
router.get('/users', verifyJWT, checkRole('ADMIN'), userController.getAllUsers);

/**
 * GET /users/:id
 * Get user by ID
 */
router.get('/users/:id', verifyJWT, checkRole('ADMIN'), userController.getUserById);

/**
 * POST /users/admin-create
 * Create user by admin
 */
router.post('/users/admin-create', verifyJWT, checkRole('ADMIN'), validateAdminCreateUserRequest, userController.adminCreateUser);

/**
 * PUT /users/:id
 * Update user
 */
router.put('/users/:id', verifyJWT, checkRole('ADMIN'), validateUpdateUserRequest, userController.updateUser);

/**
 * DELETE /users/:id
 * Delete user
 */
router.delete('/users/:id', verifyJWT, checkRole('ADMIN'), userController.deleteUser);

export default router;
