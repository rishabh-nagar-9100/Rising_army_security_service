import express from 'express';
import {
  getAllSalary,
  generateSalary,
  updateSalary,
  updatePaymentStatus,
  getSalaryStats,
  deleteSalary
} from '../controllers/salaryController.js';
import verifyToken from '../middleware/verifyToken.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

// All salary routes require authentication and admin privileges
router.use(verifyToken, isAdmin);

// Salary CRUD operations
router.get('/', getAllSalary);
router.get('/stats', getSalaryStats);
router.post('/generate', generateSalary);
router.put('/:id', updateSalary);
router.put('/pay/:id', updatePaymentStatus);
router.delete('/:id', deleteSalary);

export default router;
