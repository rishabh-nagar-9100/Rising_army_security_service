import express from 'express';
import {
  getAllSites,
  getSiteById,
  createSite,
  updateSite,
  deleteSite,
  getSiteStats
} from '../controllers/siteController.js';
import verifyToken from '../middleware/verifyToken.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

// All site routes require authentication
router.use(verifyToken);

// GET routes (both admin and viewer can access)
router.get('/', getAllSites);
router.get('/stats', getSiteStats);
router.get('/:id', getSiteById);

// CUD routes (admin only)
router.post('/', isAdmin, createSite);
router.put('/:id', isAdmin, updateSite);
router.delete('/:id', isAdmin, deleteSite);

export default router;
