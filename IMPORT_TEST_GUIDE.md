# Import Function Test Guide

**Test Date:** February 14, 2026  
**Sample Dataset:** `sample_employee_data_complete.xlsx`  
**Location:** Desktop

---

## 📦 Sample Dataset Contents

### File Structure
```
sample_employee_data_complete.xlsx
├── Sheet 1: Employees (20 records)
├── Sheet 2: Attendance (200 records)
└── Sheet 3: Salary Details (20 records)
```

### Employee Records (20 Total)

| Employee ID | Name | Role | City | Phone | Site |
|------------|------|------|------|-------|------|
| EMP001 | Rajesh Kumar | Security Guard | Mumbai | 9876543210 | Corporate Office A |
| EMP002 | Amit Singh | Senior Security Guard | Delhi | 9876543220 | Mall Complex |
| EMP003 | Priya Sharma | Security Supervisor | Bangalore | 9876543230 | Tech Park |
| EMP004 | Mohammed Aziz | Security Guard | Hyderabad | 9876543240 | Residential Complex |
| EMP005 | Suresh Patel | Security Guard | Ahmedabad | 9876543250 | Hospital |
| EMP006 | Anita Verma | Security Guard | Pune | 9876543260 | Shopping Mall |
| EMP007 | Vikram Yadav | Senior Security Guard | Jaipur | 9876543270 | Bank Branch |
| EMP008 | Deepak Joshi | Security Guard | Lucknow | 9876543280 | School Campus |
| EMP009 | Kavita Reddy | Security Supervisor | Chennai | 9876543290 | IT Company |
| EMP010 | Rahul Mishra | Security Guard | Kanpur | 9876543300 | Factory |
| EMP011 | Sneha Gupta | Security Guard | Noida | 9876543310 | Office Building |
| EMP012 | Manoj Tiwari | Senior Security Guard | Patna | 9876543320 | Government Office |
| EMP013 | Sunita Nair | Security Guard | Kochi | 9876543330 | Hotel |
| EMP014 | Arun Kumar | Security Guard | Shimla | 9876543340 | Resort |
| EMP015 | Pooja Bhatt | Security Supervisor | Indore | 9876543350 | Corporate Park |
| EMP016 | Sanjay Pandey | Security Guard | Varanasi | 9876543360 | Warehouse |
| EMP017 | Neha Singh | Security Guard | Bhopal | 9876543370 | University Campus |
| EMP018 | Ramesh Reddy | Senior Security Guard | Visakhapatnam | 9876543380 | Airport Terminal |
| EMP019 | Geeta Desai | Security Guard | Surat | 9876543390 | Textile Mill |
| EMP020 | Harish Rao | Security Guard | Nagpur | 9876543400 | Convention Center |

### Attendance Records (200 Total)
- **Period:** January 1-20, 2024
- **Employees:** EMP001 to EMP010 (10 employees)
- **Days:** 20 days
- **Total Records:** 10 employees × 20 days = 200 records

**Status Distribution:**
- Present: ~70%
- Absent: ~10%
- Half-Day: ~10%
- Leave: ~10%

### Salary Details (20 Records)
- **Month:** January 2024
- **Components:** Basic salary, HRA, Allowances, Deductions (PF, ESI, PT), Net salary
- **Payment Status:** All marked as "Paid"
- **Salary Range:** ₹18,600 - ₹32,200 (net)

---

## 🧪 Test Cases

### Test Case 1: Employee Import - Full Success

**Objective:** Import all 20 employees successfully

**Prerequisites:**
- [ ] Backend server running on port 3001
- [ ] Frontend server running on port 5173
- [ ] Admin logged in
- [ ] Sample file exists on Desktop
- [ ] No existing employees with same phone numbers

**Steps:**
1. Navigate to http://localhost:5173/import
2. Click "Choose File" in Employee Import section
3. Select `sample_employee_data_complete.xlsx`
4. Wait for upload and processing

**Expected Result:**
```
✅ Total: 20
✅ Success: 20
❌ Failed: 0
```

**Validation:**
- Go to Employees page
- Verify 20 new employees appear
- Check random employee profile for complete data

---

### Test Case 2: Employee Import - With Site Validation

**Objective:** Test site name mapping functionality

**Prerequisites:**
- [ ] Sites do NOT exist in database yet

**Steps:**
1. Upload employee file
2. Check error messages

**Expected Result:**
```
❌ Some employees may fail with "Site not found" error
```

**Resolution:**
1. Note which sites are needed
2. Go to Sites page and create:
   - Corporate Office A
   - Mall Complex
   - Tech Park
   - (and other sites as needed)
3. Re-upload employee file
4. All should import successfully

---

### Test Case 3: Employee Import - Duplicate Detection

**Objective:** Test duplicate phone number validation

**Prerequisites:**
- [ ] Some employees already imported

**Steps:**
1. Upload the same file again
2. Check error messages

**Expected Result:**
```
❌ Rows with duplicate phone numbers should fail
✅ Message should say: "Phone number already exists"
```

---

### Test Case 4: Attendance Import - Full Success

**Objective:** Import 200 attendance records

**Prerequisites:**
- [ ] Employees EMP001-EMP010 exist in database
- [ ] No existing attendance for January 2024

**Steps:**
1. Go to Import/Export page
2. Click "Choose File" in Attendance Import section
3. Select `sample_employee_data_complete.xlsx`
4. Ensure "Attendance" sheet is active
5. Upload file

**Expected Result:**
```
✅ Total: 200
✅ Success: 200
❌ Failed: 0
```

**Validation:**
- Go to Attendance page
- Filter by January 2024
- Verify records exist for EMP001-EMP010
- Check various dates (Jan 1-20)

---

### Test Case 5: Attendance Import - Employee Not Found

**Objective:** Test employee identification

**Prerequisites:**
- [ ] Employees EMP001-EMP010 do NOT exist

**Steps:**
1. Upload attendance file before importing employees

**Expected Result:**
```
❌ All 200 records fail
✅ Message: "Employee not found with ID: EMPXXX"
```

---

### Test Case 6: Export Employees

**Objective:** Export all imported employees

**Prerequisites:**
- [ ] 20 employees imported successfully

**Steps:**
1. Go to Import/Export page
2. Click "Export Employees" button
3. Wait for download

**Expected Result:**
- File downloads: `employees_export_YYYYMMDD.xlsx`
- File contains 20 rows (plus header)
- All 37 fields populated correctly
- Data matches imported data

---

### Test Case 7: Field Validation

**Objective:** Verify all 37 fields are imported correctly

**Steps:**
1. After import, open employee profile for EMP001 (Rajesh Kumar)
2. Verify each field

**Expected Data for EMP001:**
```
Basic:
- Name: Rajesh Kumar
- Role: Security Guard
- Employee ID: EMP001
- Status: Active

Contact:
- Phone: 9876543210
- Email: rajesh.kumar@example.com
- Address: 123 MG Road, Mumbai, Maharashtra, 400001

Personal:
- DOB: 15/03/1990
- Gender: Male
- Marital Status: Married
- Blood Group: O+

Documents:
- Aadhar: 123456789012
- PAN: ABCDE1234F

Family:
- Father: Suresh Kumar
- Mother: Lakshmi Devi
- Spouse: Priya Kumar
- Emergency Contact: 9876543211

Employment:
- Join Date: 01/01/2023
- Experience: 5 years
- Previous: 3 years at ABC Security

Work:
- Site: Corporate Office A
- Shift: 09:00 - 18:00

Salary:
- Basic: ₹15,000
- HRA: ₹3,000
- Allowances: ₹2,000
- Total: ₹20,000

Benefits:
- PF: Yes (PF123456)
- ESI: Yes (ESI789012)
- UAN: UAN345678

Notes: Excellent performance
```

---

### Test Case 8: Date Format Parsing

**Objective:** Test different date formats

**Sample Dates in File:**
- Join Date: 01/01/2023 (DD/MM/YYYY)
- DOB: 15/03/1990 (DD/MM/YYYY)

**Expected:**
- All dates parsed correctly
- Displayed in proper format in UI
- No date validation errors

---

### Test Case 9: Time Format Parsing

**Objective:** Test time format for shifts

**Sample Times in File:**
- Shift Start: 09:00
- Shift End: 18:00

**Expected:**
- Times parsed correctly
- Displayed as HH:MM format
- No time validation errors

---

### Test Case 10: Error Handling - Invalid File

**Objective:** Test file validation

**Steps:**
1. Try uploading a PDF file
2. Try uploading a text file
3. Try uploading empty Excel file

**Expected Result:**
```
❌ "Invalid file type. Please upload Excel file (.xlsx, .xls, .csv)"
```

---

## 📊 Test Results Template

```
Test Date: __________
Tester: __________

| Test Case | Status | Notes | Time Taken |
|-----------|--------|-------|------------|
| TC1: Full Import | ⬜ Pass / ⬜ Fail | | |
| TC2: Site Validation | ⬜ Pass / ⬜ Fail | | |
| TC3: Duplicate Detection | ⬜ Pass / ⬜ Fail | | |
| TC4: Attendance Import | ⬜ Pass / ⬜ Fail | | |
| TC5: Employee Not Found | ⬜ Pass / ⬜ Fail | | |
| TC6: Export | ⬜ Pass / ⬜ Fail | | |
| TC7: Field Validation | ⬜ Pass / ⬜ Fail | | |
| TC8: Date Parsing | ⬜ Pass / ⬜ Fail | | |
| TC9: Time Parsing | ⬜ Pass / ⬜ Fail | | |
| TC10: Error Handling | ⬜ Pass / ⬜ Fail | | |

Overall Status: ⬜ All Passed / ⬜ Some Failed

Issues Found:
1. ________________________________
2. ________________________________
3. ________________________________
```

---

## 🔍 Monitoring & Debugging

### Backend Logs to Watch

When importing, watch for these log messages:

```bash
# Success
Import employees request received
Processing row 1: Rajesh Kumar
Employee created successfully: EMP001
Import completed: 20 success, 0 failed

# Errors
Duplicate phone number: 9876543210
Site not found: Corporate Office A
Invalid date format: 32/13/2023
```

### Frontend Console

Open browser DevTools (F12) and watch Network tab:

```
POST /api/import/employees
Status: 200 OK
Response: {success: true, total: 20, success: 20, failed: 0}
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "Site not found"
**Solution:** Create sites first in Sites page before importing employees

### Issue 2: "Duplicate phone number"
**Solution:** Delete existing employees or change phone numbers in Excel

### Issue 3: "Invalid date format"
**Solution:** Use DD/MM/YYYY format consistently

### Issue 4: Import hangs/no response
**Solution:** 
- Check backend logs for errors
- Verify file size < 10MB
- Ensure backend server is running

### Issue 5: "Unauthorized" error
**Solution:**
- Re-login as admin
- Check token is valid
- Verify admin privileges

---

## ✅ Test Completion Checklist

- [ ] All 20 employees imported successfully
- [ ] All employee fields populated correctly
- [ ] Site names mapped correctly
- [ ] All 200 attendance records imported
- [ ] Attendance data linked to correct employees
- [ ] Export function works correctly
- [ ] Duplicate detection working
- [ ] Error messages are clear and helpful
- [ ] UI responsive and shows proper feedback
- [ ] No console errors in browser
- [ ] No server crashes or errors
- [ ] Performance acceptable (imports complete in < 10 seconds)

---

## 📈 Performance Benchmarks

**Expected Import Times:**

| Records | Expected Time | Acceptable Range |
|---------|--------------|------------------|
| 20 employees | 2-3 seconds | < 5 seconds |
| 200 attendance | 5-7 seconds | < 10 seconds |
| Export 20 employees | 1-2 seconds | < 3 seconds |

---

## 📞 Support

If you encounter issues:

1. **Check Documentation:**
   - IMPORT_EXPORT_GUIDE.md
   - IMPORT_QUICK_REFERENCE.md
   - IMPORT_EXPORT_TEST_REPORT.md

2. **Review Logs:**
   - Backend terminal output
   - Browser console (F12)

3. **Verify Setup:**
   - Servers running
   - Admin logged in
   - File exists and is valid

4. **Test Step-by-Step:**
   - Start with 1-2 employees
   - Verify success before full import
   - Check each field manually

---

**Last Updated:** February 14, 2026  
**Version:** 1.0
