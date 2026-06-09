const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:3001';
const SAMPLE_FILE = path.join(require('os').homedir(), 'Desktop', 'sample_employee_data_complete.xlsx');

// Admin credentials (you'll need to use your actual admin credentials)
const ADMIN_CREDENTIALS = {
  username: 'admin',  // Change this to your admin username
  password: 'admin123'  // Change this to your admin password
};

async function testImport() {
  console.log('🚀 Starting Import Test...\n');

  try {
    // Step 1: Login as admin
    console.log('📝 Step 1: Logging in as admin...');
    const loginResponse = await axios.post(`${API_URL}/api/admins/login`, ADMIN_CREDENTIALS);
    const token = loginResponse.data.token;
    console.log('✅ Login successful!');
    console.log(`   Token: ${token.substring(0, 20)}...\n`);

    // Step 2: Check if sample file exists
    console.log('📝 Step 2: Checking sample file...');
    if (!fs.existsSync(SAMPLE_FILE)) {
      console.log('❌ Error: Sample file not found at:', SAMPLE_FILE);
      console.log('   Please run: node generate_sample_data.cjs first');
      return;
    }
    const fileSize = fs.statSync(SAMPLE_FILE).size;
    console.log(`✅ Sample file found: ${SAMPLE_FILE}`);
    console.log(`   File size: ${(fileSize / 1024).toFixed(2)} KB\n`);

    // Step 3: Read Excel file and get sheet names
    console.log('📝 Step 3: Analyzing Excel file...');
    const XLSX = require('xlsx');
    const workbook = XLSX.readFile(SAMPLE_FILE);
    console.log(`✅ Excel sheets found: ${workbook.SheetNames.join(', ')}`);
    
    // Get row counts
    const employeeSheet = workbook.Sheets['Employees'];
    const attendanceSheet = workbook.Sheets['Attendance'];
    const employeeData = XLSX.utils.sheet_to_json(employeeSheet);
    const attendanceData = XLSX.utils.sheet_to_json(attendanceSheet);
    console.log(`   - Employees: ${employeeData.length} rows`);
    console.log(`   - Attendance: ${attendanceData.length} rows\n`);

    // Step 4: Test Employee Import
    console.log('📝 Step 4: Testing Employee Import...');
    console.log('   Preparing form data...');
    
    const formData = new FormData();
    formData.append('file', fs.createReadStream(SAMPLE_FILE));

    console.log('   Uploading file to /api/import/employees...');
    const importResponse = await axios.post(`${API_URL}/api/import/employees`, formData, {
      headers: {
        ...formData.getHeaders(),
        'Authorization': `Bearer ${token}`
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });

    console.log('\n✅ IMPORT SUCCESSFUL!\n');
    console.log('📊 Import Results:');
    console.log(`   Total Rows: ${importResponse.data.total || 'N/A'}`);
    console.log(`   ✅ Success: ${importResponse.data.success || 'N/A'}`);
    console.log(`   ❌ Failed: ${importResponse.data.failed || 'N/A'}`);

    if (importResponse.data.errors && importResponse.data.errors.length > 0) {
      console.log('\n⚠️  Errors encountered:');
      importResponse.data.errors.slice(0, 5).forEach(err => {
        console.log(`   Row ${err.row}: ${err.name || 'Unknown'} - ${err.error}`);
      });
      if (importResponse.data.errors.length > 5) {
        console.log(`   ... and ${importResponse.data.errors.length - 5} more errors`);
      }
    }

    if (importResponse.data.imported && importResponse.data.imported.length > 0) {
      console.log('\n✅ Successfully Imported Employees:');
      importResponse.data.imported.slice(0, 5).forEach(emp => {
        console.log(`   - ${emp.name} (${emp.employee_id}) - ${emp.role}`);
      });
      if (importResponse.data.imported.length > 5) {
        console.log(`   ... and ${importResponse.data.imported.length - 5} more employees`);
      }
    }

    console.log('\n🎉 Import test completed successfully!');
    console.log('\n💡 Next Steps:');
    console.log('   1. Go to http://localhost:5173/employees to view imported data');
    console.log('   2. Go to http://localhost:5173/import to try attendance import');
    console.log('   3. Test export functionality\n');

  } catch (error) {
    console.error('\n❌ Error during import test:');
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data.message || error.response.statusText}`);
      if (error.response.data.errors) {
        console.error('   Errors:', JSON.stringify(error.response.data.errors, null, 2));
      }
    } else if (error.request) {
      console.error('   No response from server. Is the backend running on port 3001?');
    } else {
      console.error(`   ${error.message}`);
    }
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Ensure backend server is running: cd backend && npm run dev');
    console.error('   2. Check admin credentials are correct');
    console.error('   3. Verify sample file exists on Desktop');
    console.error('   4. Check backend logs for detailed error messages\n');
  }
}

// Run the test
console.log('═══════════════════════════════════════════════════════════');
console.log('         EMPLOYEE IMPORT TEST AUTOMATION                   ');
console.log('═══════════════════════════════════════════════════════════\n');

testImport();
