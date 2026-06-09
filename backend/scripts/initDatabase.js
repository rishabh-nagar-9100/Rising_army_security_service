import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Get directory path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import models
import Admin from '../models/Admin.js';
import Site from '../models/Site.js';
import Employee from '../models/Employee.js';
import Salary from '../models/Salary.js';
import Log from '../models/Log.js';

const initDatabase = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - remove in production)
    console.log('🧹 Clearing existing data...');
    await Admin.deleteMany({});
    await Site.deleteMany({});
    await Employee.deleteMany({});
    await Salary.deleteMany({});
    await Log.deleteMany({});

    // Create admin user
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const admin = await Admin.create({
      username: 'admin',
      password_hash: hashedPassword,
      role: 'admin'
    });
    console.log('✅ Admin user created');

    // Create sites
    console.log('🏢 Creating sites...');
    const sites = await Site.insertMany([
      {
        site_name: 'Corporate Office',
        location: 'Mumbai, Maharashtra',
        contact_person: 'Rajesh Sharma',
        phone: '+91-9876543210',
        address: '123 Business District, Mumbai'
      },
      {
        site_name: 'Industrial Complex A',
        location: 'Pune, Maharashtra',
        contact_person: 'Priya Patel',
        phone: '+91-9876543211',
        address: '456 Industrial Area, Pune'
      },
      {
        site_name: 'Tech Park Security',
        location: 'Bangalore, Karnataka',
        contact_person: 'Amit Kumar',
        phone: '+91-9876543212',
        address: '789 Tech Park, Bangalore'
      },
      {
        site_name: 'Warehouse District',
        location: 'Delhi, NCR',
        contact_person: 'Sunita Singh',
        phone: '+91-9876543213',
        address: '321 Warehouse Complex, Delhi'
      }
    ]);
    console.log('✅ Sites created');

    // Create employees
    console.log('👥 Creating employees...');
    const employees = await Employee.insertMany([
      // Corporate Office employees
      {
        name: 'Arjun Mehta',
        contact: '+91-9876543220',
        role: 'Security Supervisor',
        site_id: sites[0]._id,
        status: 'active'
      },
      {
        name: 'Kavita Desai',
        contact: '+91-9876543221',
        role: 'Security Guard',
        site_id: sites[0]._id,
        status: 'active'
      },
      
      // Industrial Complex A employees
      {
        name: 'Rohit Joshi',
        contact: '+91-9876543222',
        role: 'Security Supervisor',
        site_id: sites[1]._id,
        status: 'active'
      },
      {
        name: 'Neha Kulkarni',
        contact: '+91-9876543223',
        role: 'Security Guard',
        site_id: sites[1]._id,
        status: 'active'
      },
      
      // Tech Park Security employees
      {
        name: 'Vikram Reddy',
        contact: '+91-9876543224',
        role: 'Security Supervisor',
        site_id: sites[2]._id,
        status: 'active'
      },
      {
        name: 'Anita Nair',
        contact: '+91-9876543225',
        role: 'Security Guard',
        site_id: sites[2]._id,
        status: 'active'
      },
      
      // Warehouse District employees
      {
        name: 'Manoj Gupta',
        contact: '+91-9876543226',
        role: 'Security Supervisor',
        site_id: sites[3]._id,
        status: 'active'
      },
      {
        name: 'Pooja Sharma',
        contact: '+91-9876543227',
        role: 'Security Guard',
        site_id: sites[3]._id,
        status: 'active'
      }
    ]);
    console.log('✅ Employees created');

    // Create salary records for current month
    console.log('💰 Creating salary records...');
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const salaryRecords = employees.map((employee, index) => {
      const baseSalary = [35000, 25000, 32000, 24000, 36000, 26000, 34000, 23000][index] || 25000;
      const overtime = Math.floor(Math.random() * 5000);
      const deductions = Math.floor(Math.random() * 2000);
      return {
        employee_id: employee._id,
        basic_salary: baseSalary,
        overtime: overtime,
        deductions: deductions,
        net_salary: baseSalary + overtime - deductions,
        month: currentMonth,
        year: currentYear,
        payment_status: Math.random() > 0.5 ? 'paid' : 'pending'
      };
    });

    await Salary.insertMany(salaryRecords);
    console.log('✅ Salary records created');

    // Create some log entries
    console.log('📝 Creating activity logs...');
    await Log.insertMany([
      {
        admin_id: admin._id,
        action: 'Database initialized with sample data'
      },
      {
        admin_id: admin._id,
        action: `Created ${employees.length} employees across ${sites.length} sites`
      },
      {
        admin_id: admin._id,
        action: `Generated salary records for ${currentMonth}/${currentYear}`
      }
    ]);
    console.log('✅ Activity logs created');

    console.log('\n🎉 Database initialization completed successfully!');
    console.log('\nLogin credentials:');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('\nSample data created:');
    console.log(`- ${sites.length} sites`);
    console.log(`- ${employees.length} employees`);
    console.log(`- ${salaryRecords.length} salary records`);

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run the initialization
initDatabase();
