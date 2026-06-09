import xlsx from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Employee Template
console.log('📄 Generating Employee Import Template...\n');

const employeeHeaders = [
  'name*', 'role*', 'phone_number*', 'email', 'employee_id',
  'street', 'city', 'state', 'pincode',
  'date_of_birth', 'gender', 'marital_status', 'blood_group',
  'aadhar_number', 'pan_number',
  'father_name', 'mother_name', 'spouse_name',
  'emergency_contact_name', 'emergency_contact_relationship', 'emergency_contact_phone',
  'join_date', 'years_of_experience', 'previous_experience',
  'site_name', 'shift_start_time', 'shift_end_time',
  'basic_salary', 'hra', 'allowances',
  'pf_applicable', 'pf_number', 'esi_applicable', 'esi_number', 'uan_number',
  'status', 'notes'
];

const employeeSample = [
  {
    'name*': 'John Doe',
    'role*': 'Security Guard',
    'phone_number*': '9876543210',
    'email': 'john.doe@example.com',
    'employee_id': 'Leave empty for auto-generation',
    'street': '123 Main Street',
    'city': 'Mumbai',
    'state': 'Maharashtra',
    'pincode': '400001',
    'date_of_birth': '15/01/1990',
    'gender': 'male',
    'marital_status': 'married',
    'blood_group': 'O+',
    'aadhar_number': '123456789012',
    'pan_number': 'ABCDE1234F',
    'father_name': 'Robert Doe',
    'mother_name': 'Mary Doe',
    'spouse_name': 'Jane Doe',
    'emergency_contact_name': 'Jane Doe',
    'emergency_contact_relationship': 'Spouse',
    'emergency_contact_phone': '9876543211',
    'join_date': '01/01/2024',
    'years_of_experience': '5',
    'previous_experience': 'Security Guard at XYZ Company',
    'site_name': 'Corporate Office',
    'shift_start_time': '09:00',
    'shift_end_time': '18:00',
    'basic_salary': '15000',
    'hra': '5000',
    'allowances': '2000',
    'pf_applicable': 'yes',
    'pf_number': 'PF123456',
    'esi_applicable': 'yes',
    'esi_number': 'ESI123456',
    'uan_number': 'UAN123456789012',
    'status': 'active',
    'notes': 'Sample employee - Delete this row and add your data'
  },
  {
    'name*': 'Jane Smith',
    'role*': 'Supervisor',
    'phone_number*': '9876543211',
    'email': 'jane.smith@example.com',
    'employee_id': '',
    'street': '456 Park Avenue',
    'city': 'Delhi',
    'state': 'Delhi',
    'pincode': '110001',
    'date_of_birth': '20/03/1988',
    'gender': 'female',
    'marital_status': 'single',
    'blood_group': 'A+',
    'aadhar_number': '987654321098',
    'pan_number': 'XYZAB5678C',
    'father_name': 'James Smith',
    'mother_name': 'Lisa Smith',
    'spouse_name': '',
    'emergency_contact_name': 'James Smith',
    'emergency_contact_relationship': 'Father',
    'emergency_contact_phone': '9876543212',
    'join_date': '15/06/2023',
    'years_of_experience': '8',
    'previous_experience': 'Security Supervisor at ABC Security',
    'site_name': 'Mall Branch',
    'shift_start_time': '10:00',
    'shift_end_time': '19:00',
    'basic_salary': '25000',
    'hra': '8000',
    'allowances': '3000',
    'pf_applicable': 'yes',
    'pf_number': 'PF654321',
    'esi_applicable': 'no',
    'esi_number': '',
    'uan_number': 'UAN987654321098',
    'status': 'active',
    'notes': 'Another sample - Replace with actual data'
  }
];

const employeeWb = xlsx.utils.book_new();
const employeeWs = xlsx.utils.json_to_sheet(employeeSample);

// Set column widths
employeeWs['!cols'] = employeeHeaders.map(() => ({ wch: 18 }));

xlsx.utils.book_append_sheet(employeeWb, employeeWs, 'Employees');

const employeeFile = path.join(__dirname, 'employee_import_template.xlsx');
xlsx.writeFile(employeeWb, employeeFile);

console.log('✅ Employee Template Created!');
console.log('📁 Location:', employeeFile);
console.log('📊 Fields: 37 columns');
console.log('👥 Sample Rows: 2');
console.log('');

// Attendance Template
console.log('📄 Generating Attendance Import Template...\n');

const attendanceHeaders = [
  'employee_id', 'phone_number', 'date*', 'check_in_time', 'check_out_time',
  'status', 'overtime_hours', 'notes'
];

const attendanceSample = [
  {
    'employee_id': 'EMP0001',
    'phone_number': '9876543210',
    'date*': '01/02/2024',
    'check_in_time': '09:00',
    'check_out_time': '18:00',
    'status': 'present',
    'overtime_hours': '0',
    'notes': 'Regular shift'
  },
  {
    'employee_id': '',
    'phone_number': '9876543211',
    'date*': '01/02/2024',
    'check_in_time': '10:00',
    'check_out_time': '19:00',
    'status': 'present',
    'overtime_hours': '0',
    'notes': 'Supervisor shift'
  },
  {
    'employee_id': 'EMP0001',
    'phone_number': '',
    'date*': '02/02/2024',
    'check_in_time': '',
    'check_out_time': '',
    'status': 'leave',
    'overtime_hours': '0',
    'notes': 'Sick leave'
  }
];

const attendanceWb = xlsx.utils.book_new();
const attendanceWs = xlsx.utils.json_to_sheet(attendanceSample);

// Set column widths
attendanceWs['!cols'] = attendanceHeaders.map(() => ({ wch: 18 }));

xlsx.utils.book_append_sheet(attendanceWb, attendanceWs, 'Attendance');

const attendanceFile = path.join(__dirname, 'attendance_import_template.xlsx');
xlsx.writeFile(attendanceWb, attendanceFile);

console.log('✅ Attendance Template Created!');
console.log('📁 Location:', attendanceFile);
console.log('📊 Fields: 8 columns');
console.log('👥 Sample Rows: 3');
console.log('');

console.log('═══════════════════════════════════════════════════════');
console.log('');
console.log('📋 TEMPLATE USAGE INSTRUCTIONS:');
console.log('');
console.log('1. Open the Excel file');
console.log('2. Delete the sample rows (keep headers)');
console.log('3. Add your employee/attendance data');
console.log('4. Fields marked with * are required');
console.log('5. Save the file');
console.log('6. Upload in the Import/Export page');
console.log('');
console.log('💡 TIP: You can also download templates directly from');
console.log('   the Import/Export page in the application.');
console.log('');
console.log('═══════════════════════════════════════════════════════');
