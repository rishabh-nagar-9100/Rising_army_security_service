# 📊 Excel Import Templates - Quick Guide

## ✅ Templates Generated Successfully!

I've created **2 Excel templates** for you on your Desktop:

1. **`employee_import_template.xlsx`** (22 KB) - For importing employee data
2. **`attendance_import_template.xlsx`** (17 KB) - For importing attendance records

---

## 📋 Employee Import Template

### Required Fields (marked with *)
- **name*** - Full name of employee
- **role*** - Job title (e.g., Security Guard, Supervisor)
- **phone_number*** - 10-digit mobile number (must be unique)

### All Available Fields (37 total)

#### Basic Information
- name*, role*, phone_number*, email, employee_id

#### Address Details
- street, city, state, pincode

#### Personal Information
- date_of_birth (Format: DD/MM/YYYY)
- gender (male/female/other)
- marital_status (single/married/divorced/widowed)
- blood_group (A+, A-, B+, B-, AB+, AB-, O+, O-)

#### Government Documents
- aadhar_number (12 digits)
- pan_number (10 characters, uppercase)

#### Family Details
- father_name, mother_name, spouse_name

#### Emergency Contact
- emergency_contact_name
- emergency_contact_relationship
- emergency_contact_phone

#### Employment Details
- join_date (Format: DD/MM/YYYY)
- years_of_experience (number)
- previous_experience (text)

#### Work Assignment
- site_name (must match existing site name)
- shift_start_time (Format: HH:MM, e.g., 09:00)
- shift_end_time (Format: HH:MM, e.g., 18:00)

#### Salary Information
- basic_salary (numbers only)
- hra (House Rent Allowance)
- allowances (Other allowances)

#### Government Benefits
- pf_applicable (yes/no)
- pf_number
- esi_applicable (yes/no)
- esi_number
- uan_number (UAN)

#### Status & Notes
- status (active/inactive/terminated/suspended)
- notes (any additional information)

---

## 📅 Attendance Import Template

### Required Fields
- **date*** - Date of attendance (Format: DD/MM/YYYY)

### Identification (At least one required)
- employee_id - Employee ID (e.g., EMP0001)
- phone_number - 10-digit mobile number

### Time Details
- check_in_time (Format: HH:MM, e.g., 09:00)
- check_out_time (Format: HH:MM, e.g., 18:00)

### Status & Notes
- status (present/absent/half-day/leave)
- overtime_hours (number)
- notes (any additional information)

---

## 🚀 How to Use the Templates

### Step 1: Open the Template
1. Go to your **Desktop**
2. Double-click `employee_import_template.xlsx`
3. The file will open in Excel/Numbers

### Step 2: Review Sample Data
- The template contains **sample rows** with example data
- Review these to understand the expected format
- Note the fields marked with * (required)

### Step 3: Add Your Data
1. **Delete the sample rows** (keep the header row)
2. Add your actual employee data row by row
3. Fill at least the required fields (marked with *)
4. Optional fields can be left empty

### Step 4: Save the File
- Save the file with a new name (e.g., `my_employees.xlsx`)
- Or keep the same name if you prefer

### Step 5: Import via Application
1. Open your browser: http://localhost:5173
2. Login as **admin**
3. Click **"Import/Export"** in the sidebar
4. In the Employee Import section, click **"Choose File"**
5. Select your filled Excel file
6. Wait for processing
7. View results in the modal

---

## ✏️ Sample Data in Templates

### Employee Template (2 sample rows)

**Employee 1: John Doe**
- Role: Security Guard
- Phone: 9876543210
- Email: john.doe@example.com
- City: Mumbai
- Salary: ₹15,000 + ₹5,000 HRA + ₹2,000 allowances
- Status: Active

**Employee 2: Jane Smith**
- Role: Supervisor
- Phone: 9876543211
- Email: jane.smith@example.com
- City: Delhi
- Salary: ₹25,000 + ₹8,000 HRA + ₹3,000 allowances
- Status: Active

### Attendance Template (3 sample rows)
- Shows different ways to identify employees (ID or phone)
- Includes present and leave status examples
- Demonstrates time formats

---

## ⚠️ Important Notes

### Data Validation
1. **Phone Numbers**: Must be unique (no duplicates)
2. **Aadhar Numbers**: Must be unique if provided
3. **PAN Numbers**: Must be unique if provided
4. **Site Names**: Must match existing sites in your system
5. **Dates**: Use DD/MM/YYYY format (e.g., 15/01/1990)
6. **Times**: Use 24-hour format HH:MM (e.g., 09:00, 18:30)

### Common Mistakes to Avoid
❌ Don't delete the header row
❌ Don't change column names
❌ Don't use special characters in phone numbers
❌ Don't mix date formats
❌ Don't leave required fields empty

✅ Keep the header row exactly as is
✅ Only delete sample data rows
✅ Use consistent date/time formats
✅ Fill all required fields
✅ Use plain numbers for phone (no +91, spaces, dashes)

---

## 📊 Field Format Examples

| Field | ✅ Correct | ❌ Wrong |
|-------|----------|---------|
| phone_number | 9876543210 | +91-9876543210 |
| date_of_birth | 15/01/1990 | 1990-01-15 |
| shift_start_time | 09:00 | 9 AM |
| gender | male | Male |
| pf_applicable | yes | Yes |
| basic_salary | 15000 | ₹15,000 |

---

## 🔍 Testing Your Import

### Quick Test (Recommended First)
1. Keep only 1-2 sample employees
2. Modify their phone numbers to be unique
3. Import this small file first
4. Check if it works correctly
5. Then import your full data

### What Happens During Import
1. **File Upload**: Your file is uploaded to the server
2. **Validation**: Each row is checked for errors
3. **Duplicate Check**: Phone, Aadhar, PAN are checked
4. **Site Mapping**: Site names are matched with existing sites
5. **Data Creation**: Valid employees are created
6. **Results**: Success and error summary is shown

---

## 📈 Import Results

After import, you'll see a modal with:

### Success Section (Green ✅)
- Total successful imports
- List of employee names created

### Error Section (Red ❌)
- Row number where error occurred
- Employee name (if available)
- Detailed error message

### Common Error Messages
- "Missing required fields" - Fill name, role, or phone
- "Employee with phone number already exists" - Use unique phone
- "Aadhar number already exists" - Use unique Aadhar
- "Site not found" - Check site name spelling

---

## 🎯 Best Practices

1. **Start Small**: Import 5-10 employees first to test
2. **Check Sites**: Create all sites before importing employees
3. **Unique Values**: Ensure phone, Aadhar, PAN are unique
4. **Consistent Format**: Use same date/time format throughout
5. **Backup**: Keep a copy of your Excel file
6. **Verify**: Check imported data in Employees page

---

## 🆘 Need Help?

### Option 1: Download from Application
Instead of using these files, you can:
1. Go to Import/Export page
2. Click "Download Template" button
3. Use that template (always up-to-date)

### Option 2: Check Documentation
See these files for more details:
- `IMPORT_EXPORT_GUIDE.md` - Comprehensive guide
- `IMPORT_QUICK_REFERENCE.md` - Quick reference
- `IMPORT_EXPORT_TEST_REPORT.md` - Testing guide
- `IMPORT_EXPORT_STATUS.md` - Status check

### Option 3: Check Errors
If import fails:
1. Read error messages carefully
2. Check row numbers mentioned in errors
3. Fix those specific rows
4. Try importing again

---

## 📞 Quick Reference

### File Locations
```
Desktop/employee_import_template.xlsx (22 KB, 37 columns, 2 samples)
Desktop/attendance_import_template.xlsx (17 KB, 8 columns, 3 samples)
```

### Application URLs
```
Frontend: http://localhost:5173
Backend:  http://localhost:3001
Import Page: http://localhost:5173/import (admin only)
```

### Required Access
- Must be logged in as **admin**
- Navigate to **Import/Export** in sidebar
- Both templates and import features available

---

## ✨ Summary

You now have:
✅ Employee import template with 37 fields
✅ Attendance import template with 8 fields
✅ Sample data to understand format
✅ Clear instructions for usage
✅ Working import/export system

**Next Steps:**
1. Open `employee_import_template.xlsx` on Desktop
2. Review the sample data
3. Delete sample rows and add your data
4. Save the file
5. Import via the application

**Happy Importing! 🎉**

---

*Generated: February 14, 2026*  
*Templates Location: `/Users/rishabhnagar9100/Desktop/`*  
*Version: 1.0*
