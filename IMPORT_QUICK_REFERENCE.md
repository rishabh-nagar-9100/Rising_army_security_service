# Excel Import/Export Feature - Quick Reference

## 📊 What Can You Import?

### 1. Employee Data ✅
- Personal info (name, DOB, gender, blood group)
- Contact details (phone, email, address)
- Documents (Aadhar, PAN)
- Family (parents, spouse, emergency contact)
- Employment (join date, experience, site, shifts)
- Salary (basic, HRA, allowances)
- Benefits (PF, ESI, UAN)

### 2. Attendance Records ✅
- Employee identification
- Date, check-in, check-out
- Status (present/absent/half_day/leave)
- Site assignment

### 3. Export Employee Data ✅
- Export all employees to Excel for backup/analysis

## 🚀 Quick Start

### Import Employees (3 Steps):
1. **Download Template** → Click "Download Employee Template"
2. **Fill Data** → Open Excel, fill your employee details
3. **Upload** → Click "Import Employees" and select your file

### Import Attendance (3 Steps):
1. **Download Template** → Click "Download Attendance Template"  
2. **Fill Data** → Add employee_id/phone + date + times
3. **Upload** → Click "Import Attendance" and select your file

## 📝 Required Fields

### Employee Import:
- ✅ `name` - Employee name (Required)
- ✅ `phone_number` - Must be unique (Required)
- ⚠️ `role` - Job title (Recommended)

### Attendance Import:
- ✅ `employee_id` OR `phone_number` (Required)
- ✅ `date` (Required)

## ⚠️ Important Rules

1. **Unique Values**: Phone, Aadhar, PAN must be unique
2. **Date Format**: Use YYYY-MM-DD (e.g., 2024-02-14)
3. **Time Format**: Use HH:MM in 24-hour (e.g., 09:00, 18:00)
4. **Site Names**: Must match existing sites exactly
5. **Boolean Fields**: Use Yes/No or TRUE/FALSE
6. **File Size**: Maximum 10MB
7. **File Types**: .xlsx, .xls, or .csv

## 🎯 Excel Column Names

### Employee Template Columns:
```
name, role, phone_number, email, date_of_birth, gender, marital_status, 
blood_group, aadhar_number, pan_number, father_name, mother_name, spouse_name,
street, city, state, pincode, join_date, years_of_experience, 
previous_experience, site_name, shift_start_time, shift_end_time,
basic_salary, hra, allowances, pf_applicable, pf_number, esi_applicable,
esi_number, uan_number, emergency_contact_name, emergency_contact_relationship,
emergency_contact_phone, status, notes
```

### Attendance Template Columns:
```
employee_id, phone_number, date, check_in, check_out, status, site_name, notes
```

## ✨ Pro Tips

1. **Test First**: Import 1-2 records before bulk import
2. **Create Sites First**: Set up sites before assigning employees
3. **Use Templates**: Download templates for correct format
4. **Review Results**: Check success/error counts after import
5. **Fix & Re-import**: Only re-import failed rows after fixing
6. **Backup**: Export data before large imports
7. **Incremental**: Import in batches of 50-100 for easier error management

## 🔍 Common Errors & Solutions

| Error | Solution |
|-------|----------|
| Phone number exists | Use different number or update existing employee |
| Employee not found | Ensure employee exists (for attendance) |
| Invalid date | Use YYYY-MM-DD format |
| Site not found | Create site first or check spelling |
| Missing required fields | Fill name and phone_number |
| Duplicate attendance | Cannot import same date twice for one employee |

## 📱 Access

**Location**: Navigation Menu → Import/Export (Admin only)

**Permissions**: Only admin users can access import/export features

## 📞 Example Data

### Employee Example:
```
name: John Doe
role: Security Guard
phone_number: 9876543210
email: john@example.com
date_of_birth: 1990-01-15
gender: male
site_name: Corporate Office
shift_start_time: 09:00
shift_end_time: 18:00
basic_salary: 15000
pf_applicable: Yes
status: active
```

### Attendance Example:
```
employee_id: EMP0001
date: 2024-02-14
check_in: 09:00
check_out: 18:00
status: present
site_name: Corporate Office
```

## 🎉 Benefits

- ⚡ **Fast**: Import hundreds of employees in seconds
- ✅ **Validated**: Automatic duplicate and error checking
- 📊 **Comprehensive**: All employee fields supported
- 🔄 **Reversible**: Export anytime for backup
- 📝 **Detailed Results**: See exactly what succeeded/failed
- 🛡️ **Secure**: Admin-only, logged activity

## 📚 Need More Help?

See full documentation: `IMPORT_EXPORT_GUIDE.md`
