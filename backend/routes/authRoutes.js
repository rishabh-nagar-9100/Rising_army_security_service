import express from 'express';
import { login, register, getProfile } from '../controllers/authController.js';
import verifyToken from '../middleware/verifyToken.js';
import isAdmin from '../middleware/isAdmin.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Public routes
router.post('/login', authLimiter, login);

// Protected routes
router.post('/register', verifyToken, isAdmin, register);
router.get('/profile', verifyToken, getProfile);

export default router;
