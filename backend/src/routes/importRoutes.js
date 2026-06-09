import express from 'express';
import upload from '../middleware/upload.js';
import {
  importEmployees,
  importAttendance,
  downloadEmployeeTemplate,
  downloadAttendanceTemplate,
  exportEmployees
} from '../controllers/importController.js';
import verifyToken from '../middleware/verifyToken.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Import routes (admin only)
router.post('/employees', isAdmin, upload.single('file'), importEmployees);
router.post('/attendance', isAdmin, upload.single('file'), importAttendance);

// Template download routes (admin only)
router.get('/templates/employees', isAdmin, downloadEmployeeTemplate);
router.get('/templates/attendance', isAdmin, downloadAttendanceTemplate);

// Export route (admin only)
router.get('/export/employees', isAdmin, exportEmployees);

export default router;
