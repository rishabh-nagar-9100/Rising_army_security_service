import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Get directory path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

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
    // Drop employees collection to clear stale indexes
    try { await mongoose.connection.db.dropCollection('employees'); } catch(e) { /* ignore if not exists */ }

    const employeeData = [
      { name: 'Arjun Mehta', phone_number: '+91-9876543220', role: 'Security Supervisor', site_id: sites[0]._id, status: 'active' },
      { name: 'Kavita Desai', phone_number: '+91-9876543221', role: 'Security Guard', site_id: sites[0]._id, status: 'active' },
      { name: 'Rohit Joshi', phone_number: '+91-9876543222', role: 'Security Supervisor', site_id: sites[1]._id, status: 'active' },
      { name: 'Neha Kulkarni', phone_number: '+91-9876543223', role: 'Security Guard', site_id: sites[1]._id, status: 'active' },
      { name: 'Vikram Reddy', phone_number: '+91-9876543224', role: 'Security Supervisor', site_id: sites[2]._id, status: 'active' },
      { name: 'Anita Nair', phone_number: '+91-9876543225', role: 'Security Guard', site_id: sites[2]._id, status: 'active' },
      { name: 'Manoj Gupta', phone_number: '+91-9876543226', role: 'Security Supervisor', site_id: sites[3]._id, status: 'active' },
      { name: 'Pooja Sharma', phone_number: '+91-9876543227', role: 'Security Guard', site_id: sites[3]._id, status: 'active' },
    ];
    const employees = [];
    for (const data of employeeData) {
      const emp = await Employee.create(data);
      employees.push(emp);
    }

    // Create salary records for current month
    console.log('💰 Creating salary records...');
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    for (const [index, employee] of employees.entries()) {
      const baseSalary = [35000, 25000, 32000, 24000, 36000, 26000, 34000, 23000][index] || 25000;
      const overtimeHours = Math.floor(Math.random() * 20);
      const overtimeRate = 200;
      const overtimeAmount = overtimeHours * overtimeRate;
      const dressAllowance = 1000;
      const travelAllowance = 1500;
      const grossSalary = baseSalary + overtimeAmount + dressAllowance + travelAllowance;
      const pfDeduction = Math.floor(baseSalary * 0.12);
      const esiDeduction = Math.floor(baseSalary * 0.0075);
      const totalDeductions = pfDeduction + esiDeduction;
      const netSalary = grossSalary - totalDeductions;
      await Salary.create({
        employee_id: employee._id,
        basic_salary: baseSalary,
        overtime_hours: overtimeHours,
        overtime_rate: overtimeRate,
        overtime_amount: overtimeAmount,
        dress_allowance: dressAllowance,
        travel_allowance: travelAllowance,
        pf_deduction: pfDeduction,
        esi_deduction: esiDeduction,
        gross_salary: grossSalary,
        total_deductions: totalDeductions,
        net_salary: netSalary,
        month: currentMonth,
        year: currentYear,
        working_days: 30,
        present_days: 25 + Math.floor(Math.random() * 5)
      });
    }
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
    console.log(`- ${employees.length} salary records`);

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
