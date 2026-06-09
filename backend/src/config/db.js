import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    // MongoDB connection options (updated for newer Mongoose versions)
    const options = {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('📴 MongoDB connection closed through app termination');
      process.exit(0);
    });

    return conn;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('📝 To fix this:');
    console.log('   1. Install MongoDB locally: brew install mongodb-community');
    console.log('   2. Start MongoDB: brew services start mongodb-community');
    console.log('   3. Or use MongoDB Atlas: https://cloud.mongodb.com');
    console.log('🚀 Server will continue without database (API will return errors until DB is connected)');
    return null; // Return null instead of exiting
  }
};

export default connectDB;

// Test database connection
const testConnection = async () => {
  try {
    await mongoose.connection.db.admin().ping();
    console.log('✅ Database connection test successful');
  } catch (error) {
    console.error('❌ Database connection test failed:', error.message);
  }
};

// Initialize database with sample data
const initializeDatabase = async () => {
  try {
    console.log('🔄 Initializing database with sample data...');
    
    // Import models
    const Admin = (await import('../models/Admin.js')).default;
    const Site = (await import('../models/Site.js')).default;
    const Employee = (await import('../models/Employee.js')).default;
    const Salary = (await import('../models/Salary.js')).default;

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    if (!existingAdmin) {
      // Create default admin user
      await Admin.create({
        username: 'admin',
        password_hash: '$2b$12$LQv3c1yqBwlVHpPjrF3MyOAP.k5l.5WhIy/N/HfY8nY5QgZjq0u4m',
        role: 'admin'
      });
      console.log('✅ Default admin user created');
    }

    // Check if sites already exist
    const siteCount = await Site.countDocuments();
    if (siteCount === 0) {
      const sites = await Site.insertMany([
        {
          site_name: 'Corporate Office Complex',
          location: 'Sector 14, Gurgaon',
          description: 'Main corporate building with 24/7 security coverage'
        },
        {
          site_name: 'Industrial Park Gate 1',
          location: 'Phase 2, Industrial Area',
          description: 'Primary entrance security checkpoint'
        },
        {
          site_name: 'Residential Complex',
          location: 'DLF City Phase 3',
          description: 'Residential area perimeter security'
        }
      ]);
      console.log('✅ Sample sites created');

      // Create sample employees
      const employees = await Employee.insertMany([
        {
          name: 'Rajesh Kumar',
          role: 'Security Guard',
          contact: '+91-9876543210',
          site_id: sites[0]._id,
          status: 'active'
        },
        {
          name: 'Amit Singh',
          role: 'Senior Security Officer',
          contact: '+91-9876543211',
          site_id: sites[0]._id,
          status: 'active'
        },
        {
          name: 'Suresh Sharma',
          role: 'Security Guard',
          contact: '+91-9876543212',
          site_id: sites[1]._id,
          status: 'active'
        },
        {
          name: 'Manoj Verma',
          role: 'Supervisor',
          contact: '+91-9876543213',
          site_id: sites[2]._id,
          status: 'active'
        },
        {
          name: 'Vikram Singh',
          role: 'Security Guard',
          contact: '+91-9876543214',
          site_id: sites[2]._id,
          status: 'active'
        }
      ]);
      console.log('✅ Sample employees created');

      // Create sample salary records
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      await Salary.insertMany([
        {
          employee_id: employees[0]._id,
          basic_salary: 25000,
          overtime: 2000,
          deductions: 1000,
          net_salary: 26000,
          payment_status: 'paid',
          month: currentMonth,
          year: currentYear
        },
        {
          employee_id: employees[1]._id,
          basic_salary: 35000,
          overtime: 3000,
          deductions: 1500,
          net_salary: 36500,
          payment_status: 'paid',
          month: currentMonth,
          year: currentYear
        },
        {
          employee_id: employees[2]._id,
          basic_salary: 25000,
          overtime: 1500,
          deductions: 800,
          net_salary: 25700,
          payment_status: 'pending',
          month: currentMonth,
          year: currentYear
        },
        {
          employee_id: employees[3]._id,
          basic_salary: 40000,
          overtime: 4000,
          deductions: 2000,
          net_salary: 42000,
          payment_status: 'pending',
          month: currentMonth,
          year: currentYear
        },
        {
          employee_id: employees[4]._id,
          basic_salary: 25000,
          overtime: 1000,
          deductions: 500,
          net_salary: 25500,
          payment_status: 'pending',
          month: currentMonth,
          year: currentYear
        }
      ]);
      console.log('✅ Sample salary records created');
    }

    console.log('✅ Database initialization completed successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
  }
};

export { connectDB, testConnection, initializeDatabase };
