import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import connectDB from './src/config/db.js';
import { generalLimiter } from './src/middleware/rateLimiter.js';

// Import routes
import authRoutes from './src/routes/authRoutes.js';
import employeeRoutes from './src/routes/employeeRoutes.js';
import siteRoutes from './src/routes/siteRoutes.js';
import salaryRoutes from './src/routes/salaryRoutes.js';
import importRoutes from './src/routes/importRoutes.js';

// Import models for stats
import Employee from './src/models/Employee.js';
import Site from './src/models/Site.js';
import Salary from './src/models/Salary.js';
import Log from './src/models/Log.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-frontend-domain.vercel.app'] 
    : ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:5177'],
  credentials: true
}));

// Rate limiting
app.use('/api/', generalLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/salary', salaryRoutes);
app.use('/api/import', importRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Rising Army Security API is running',
    timestamp: new Date().toISOString()
  });
});

// Dashboard stats endpoint
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    // Get total counts
    const totalEmployees = await Employee.countDocuments({ status: 'active' });
    
    const totalSites = await Site.countDocuments();
    
    // Total pending salary payments
    const pendingStats = await Salary.aggregate([
      { $match: { payment_status: 'pending' } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          total: { $sum: '$net_salary' }
        }
      }
    ]);

    const pending = pendingStats[0] || { count: 0, total: 0 };

    // Recent employees
    const recentEmployees = await Employee.find({ status: 'active' })
      .select('name role createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Transform recent employees to match frontend expectations
    const transformedRecent = recentEmployees.map(emp => ({
      name: emp.name,
      role: emp.role,
      created_at: emp.createdAt
    }));

    res.json({
      success: true,
      stats: {
        total_employees: totalEmployees,
        total_sites: totalSites,
        pending_payments: {
          count: pending.count,
          amount: pending.total
        },
        recent_employees: transformedRecent
      }
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error:', err);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Connect to MongoDB (will continue even if connection fails)
    const dbConnection = await connectDB();
    
    // Start the server
    app.listen(PORT, () => {
      console.log(`🚀 Rising Army Security API running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
      if (dbConnection) {
        console.log(`📊 MongoDB Connected Successfully`);
      } else {
        console.log(`⚠️  MongoDB Not Connected - Set up database to use API features`);
      }
    });

  } catch (error) {
    console.error('❌ Server startup failed:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

startServer();
