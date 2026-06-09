# Excel Import/Export Feature - User Guide

## Overview
The Excel Import/Export feature allows you to bulk import employee data, attendance records, and export all employee information to Excel format.

## Features

### 1. **Employee Data Import**
Import comprehensive employee information including:
- **Personal Information**: Name, Date of Birth, Gender, Blood Group, Marital Status
- **Contact Details**: Phone Number, Email, Complete Address
- **Government Documents**: Aadhar Number, PAN Number
- **Family Details**: Father's Name, Mother's Name, Spouse's Name, Emergency Contact
- **Employment Information**: Join Date, Years of Experience, Site Assignment, Shift Timings
- **Salary Details**: Basic Salary, HRA, Allowances (auto-calculates total)
- **Government Benefits**: PF Number, ESI Number, UAN Number
- **Additional Information**: Previous Experience, Status, Notes

### 2. **Attendance Data Import**
Import attendance records with:
- Employee identification (Employee ID or Phone Number)
- Date
- Check-in and Check-out times
- Status (Present, Absent, Half Day, Leave)
- Site assignment
- Notes

### 3. **Data Export**
Export all employee data to Excel format for:
- Backup purposes
- External reporting
- Data analysis
- Record keeping

## How to Use

### Importing Employee Data

#### Step 1: Download Template
1. Navigate to **Import/Export** page (Admin only)
2. Under "Employee Data" section, click **"Download Employee Template"**
3. An Excel file named `employee_import_template.xlsx` will be downloaded

#### Step 2: Fill the Template
Open the downloaded template and fill in your employee data:

**Required Fields** (Must be filled):
- `name`: Employee's full name
- `phone_number`: Contact number (must be unique)

**Optional but Important Fields**:
- `role`: Job title (e.g., Security Guard, Supervisor)
- `email`: Email address
- `date_of_birth`: Format: YYYY-MM-DD or use Excel date format
- `gender`: male, female, or other
- `marital_status`: single, married, divorced, or widowed
- `blood_group`: A+, A-, B+, B-, AB+, AB-, O+, O-
- `aadhar_number`: 12-digit Aadhar number (must be unique)
- `pan_number`: 10-character PAN (must be unique, auto-converted to uppercase)
- `father_name`, `mother_name`, `spouse_name`: Family details
- `street`, `city`, `state`, `pincode`: Address components
- `join_date`: Format: YYYY-MM-DD
- `years_of_experience`: Number of years
- `previous_experience`: Text description
- `site_name`: Exact name of existing site
- `shift_start_time`, `shift_end_time`: Format: HH:MM (24-hour format)
- `basic_salary`, `hra`, `allowances`: Numeric values
- `pf_applicable`, `esi_applicable`: Yes or No
- `pf_number`, `esi_number`, `uan_number`: Government benefit numbers
- `emergency_contact_name`, `emergency_contact_relationship`, `emergency_contact_phone`: Emergency contact details
- `status`: active, inactive, suspended, or terminated
- `notes`: Additional information

**Important Notes**:
- Phone numbers, Aadhar, and PAN must be unique
- Site name must match exactly with existing sites in the system
- Dates can be entered as text (YYYY-MM-DD) or Excel date format
- Times should be in 24-hour format (e.g., 09:00, 18:00)
- Boolean fields (pf_applicable, esi_applicable) accept: Yes/No, TRUE/FALSE, true/false

#### Step 3: Upload the File
1. Click **"Import Employees"** button
2. Select your filled Excel file
3. Wait for the upload and processing to complete

#### Step 4: Review Results
- A results modal will display:
  - Total records processed
  - Successfully imported records
  - Errors with detailed messages
- Fix any errors in your Excel file and re-import failed rows

### Importing Attendance Data

#### Step 1: Download Template
1. Under "Attendance Data" section, click **"Download Attendance Template"**
2. An Excel file named `attendance_import_template.xlsx` will be downloaded

#### Step 2: Fill the Template
Fill in the attendance data:

**Required Fields**:
- `employee_id` OR `phone_number`: To identify the employee (use one)
- `date`: Attendance date (Format: YYYY-MM-DD)

**Optional Fields**:
- `check_in`: Check-in time (Format: HH:MM)
- `check_out`: Check-out time (Format: HH:MM)
- `status`: present (default), absent, half_day, or leave
- `site_name`: Site where employee worked
- `notes`: Additional information

**Important Notes**:
- Employee must exist in the system (use employee_id or phone_number)
- Cannot import duplicate attendance for same employee on same date
- Times can be Excel time format or text (HH:MM)
- Working hours and overtime are automatically calculated

#### Step 3: Upload and Review
Same process as employee import - upload, review results, fix errors if any.

### Exporting Employee Data

1. Under "Employee Data" section, click **"Export All Employees"**
2. An Excel file will be downloaded with all employee information
3. File name format: `employees_export_[timestamp].xlsx`
4. Contains all fields in a structured format

## Error Handling

### Common Import Errors:

1. **"Employee with phone number XXX already exists"**
   - Solution: Phone numbers must be unique. Check if employee exists or use different number

2. **"Aadhar number XXX already exists"**
   - Solution: Each employee must have unique Aadhar. Verify the number

3. **"Employee not found" (Attendance import)**
   - Solution: Ensure employee exists in system. Check employee_id or phone_number

4. **"Invalid date"**
   - Solution: Use YYYY-MM-DD format or Excel date format

5. **"Site not found"**
   - Solution: Site name must match exactly (case-insensitive). Create site first if needed

6. **"Missing required fields"**
   - Solution: Ensure name and phone_number are filled

## Best Practices

1. **Start Small**: Test with 1-2 records first before importing large datasets
2. **Validate Data**: Check your Excel file for accuracy before importing
3. **Backup**: Export existing data before doing large imports
4. **Site Setup**: Create all sites before importing employees with site assignments
5. **Unique Values**: Ensure phone numbers, Aadhar, and PAN are unique
6. **Date Formats**: Use consistent date formats (YYYY-MM-DD recommended)
7. **Review Results**: Always check the import results and fix errors
8. **Incremental Import**: If you have errors, fix them and re-import just those rows

## File Format Support

- **Supported Formats**: .xlsx, .xls, .csv
- **Maximum File Size**: 10MB
- **Recommended**: Use .xlsx format for best compatibility
- **Character Encoding**: UTF-8 (for special characters)

## Security

- **Admin Only**: Import/Export features are restricted to admin users
- **Audit Trail**: All imports are logged with user information
- **Data Validation**: Automatic validation prevents duplicate and invalid data
- **Secure Upload**: Files are temporarily stored and deleted after processing

## Troubleshooting

### Excel file not uploading
- Check file size (must be under 10MB)
- Ensure file format is .xlsx, .xls, or .csv
- Try saving the file in .xlsx format

### Import shows "0 successful"
- Verify required fields are filled
- Check for format errors in dates and times
- Ensure site names match existing sites
- Look at error messages for specific issues

### Data not appearing after import
- Refresh the employee list page
- Check if records were marked as errors in import results
- Verify employee status is set to "active"

## Support

If you encounter issues:
1. Review the import results for specific error messages
2. Check the template fields match the requirements
3. Ensure data format is correct
4. Contact system administrator for assistance

## Sample Data

The downloaded templates include sample data showing the correct format for each field. Use these as a guide when filling your data.

## Workflow Example

### Importing 50 New Employees:

1. Download employee template
2. Fill first 2 rows with test data
3. Import and verify successful
4. Fill remaining 48 rows
5. Import and review results
6. Fix any errors
7. Re-import failed records
8. Verify all employees in system
9. Export data for backup

This workflow minimizes errors and ensures data quality.
