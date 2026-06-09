import express from 'express';
import {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats
} from '../controllers/employeeController.js';
import verifyToken from '../middleware/verifyToken.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

// All employee routes require authentication
router.use(verifyToken);

// GET routes (both admin and viewer can access)
router.get('/', getAllEmployees);
router.get('/stats', getEmployeeStats);
router.get('/:id', getEmployeeById);

// CUD routes (admin only)
router.post('/', isAdmin, createEmployee);
router.put('/:id', isAdmin, updateEmployee);
router.delete('/:id', isAdmin, deleteEmployee);

export default router;
