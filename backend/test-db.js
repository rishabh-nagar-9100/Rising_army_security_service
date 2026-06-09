import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const testDatabase = async () => {
  try {
    console.log('🔍 Testing database connection...');
    console.log(`Host: ${process.env.DB_HOST}`);
    console.log(`User: ${process.env.DB_USER}`);
    console.log(`Database: ${process.env.DB_NAME}`);
    
    // First, connect without database to create it
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });
    
    console.log('✅ MySQL connection successful');
    
    // Create database if it doesn't exist
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log(`✅ Database '${process.env.DB_NAME}' created/verified`);
    
    // Close connection
    await connection.end();
    
    // Now connect to the specific database
    const dbConnection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    
    console.log('✅ Database connection successful');
    
    // Test a simple query
    const [rows] = await dbConnection.execute('SELECT 1 as test');
    console.log('✅ Test query successful:', rows);
    
    await dbConnection.end();
    console.log('🎉 Database setup test completed successfully!');
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(`Error: ${error.message}`);
    console.error(`Code: ${error.code}`);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Troubleshooting tips:');
      console.log('1. Make sure MySQL server is running');
      console.log('2. Check if MySQL is running on port 3306');
      console.log('3. Try: brew services start mysql (if installed via Homebrew)');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Authentication tips:');
      console.log('1. Check your MySQL username and password');
      console.log('2. Update the .env file with correct credentials');
      console.log('3. Try creating a new MySQL user if needed');
    }
  }
};

testDatabase();
