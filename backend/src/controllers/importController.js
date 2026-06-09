import xlsx from 'xlsx';
import fs from 'fs';
import Employee from '../models/Employee.js';
import Site from '../models/Site.js';
import Attendance from '../models/Attendance.js';
import { logActivity } from '../utils/logger.js';

/**
 * Import employees from Excel file
 * Expected columns:
 * - name, role, phone_number, email, date_of_birth, gender, marital_status, blood_group
 * - aadhar_number, pan_number, father_name, mother_name, spouse_name
 * - street, city, state, pincode
 * - join_date, years_of_experience, previous_experience
 * - site_name, shift_start_time, shift_end_time
 * - basic_salary, hra, allowances
 * - pf_applicable, pf_number, esi_applicable, esi_number, uan_number
 * - emergency_contact_name, emergency_contact_relationship, emergency_contact_phone
 * - status, notes
 */
export const importEmployees = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Read the Excel file
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Excel file is empty'
      });
    }

    const results = {
      success: [],
      errors: [],
      total: data.length
    };

    // Get all sites for reference
    const sites = await Site.find({});
    const siteMap = {};
    sites.forEach(site => {
      siteMap[site.site_name.toLowerCase()] = site._id;
    });

    // Process each row
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 2; // Excel row number (accounting for header)

      // Normalize column names (remove asterisks from headers)
      const normalizedRow = {};
      Object.keys(row).forEach(key => {
        const cleanKey = key.replace(/\*/g, '').trim();
        normalizedRow[cleanKey] = row[key];
      });

      try {
        // Validate required fields
        if (!normalizedRow.name || !normalizedRow.phone_number) {
          results.errors.push({
            row: rowNumber,
            data: normalizedRow.name || 'Unknown',
            error: 'Missing required fields (name or phone_number)'
          });
          continue;
        }

        // Check for duplicate phone number
        const existingEmployee = await Employee.findOne({ phone_number: normalizedRow.phone_number });
        if (existingEmployee) {
          results.errors.push({
            row: rowNumber,
            data: normalizedRow.name,
            error: `Employee with phone number ${normalizedRow.phone_number} already exists`
          });
          continue;
        }

        // Check for duplicate Aadhar
        if (normalizedRow.aadhar_number) {
          const existingAadhar = await Employee.findOne({ aadhar_number: normalizedRow.aadhar_number });
          if (existingAadhar) {
            results.errors.push({
              row: rowNumber,
              data: normalizedRow.name,
              error: `Aadhar number ${normalizedRow.aadhar_number} already exists`
            });
            continue;
          }
        }

        // Check for duplicate PAN
        if (normalizedRow.pan_number) {
          const existingPAN = await Employee.findOne({ pan_number: normalizedRow.pan_number.toString().toUpperCase() });
          if (existingPAN) {
            results.errors.push({
              row: rowNumber,
              data: normalizedRow.name,
              error: `PAN number ${normalizedRow.pan_number} already exists`
            });
            continue;
          }
        }

        // Find site ID
        let siteId = null;
        if (normalizedRow.site_name) {
          siteId = siteMap[normalizedRow.site_name.toLowerCase()];
        }

        // Parse date fields
        const parseExcelDate = (value) => {
          if (!value) return null;
          if (value instanceof Date) return value;
          if (typeof value === 'number') {
            // Excel date serial number
            return new Date((value - 25569) * 86400 * 1000);
          }
          // Try to parse string date
          const date = new Date(value);
          return isNaN(date.getTime()) ? null : date;
        };

        // Calculate total salary
        const basicSalary = parseFloat(normalizedRow.basic_salary) || 0;
        const hra = parseFloat(normalizedRow.hra) || 0;
        const allowances = parseFloat(normalizedRow.allowances) || 0;
        const totalSalary = basicSalary + hra + allowances;

        // Create employee object
        const employeeData = {
          // Basic Information
          name: normalizedRow.name.trim(),
          role: normalizedRow.role || 'Security Guard',
          photo: normalizedRow.photo || '',
          
          // Contact Information
          phone_number: normalizedRow.phone_number.toString().trim(),
          email: normalizedRow.email ? normalizedRow.email.trim().toLowerCase() : '',
          address: {
            street: normalizedRow.street || '',
            city: normalizedRow.city || '',
            state: normalizedRow.state || '',
            pincode: normalizedRow.pincode ? normalizedRow.pincode.toString() : '',
            country: normalizedRow.country || 'India'
          },
          
          // Personal Information
          date_of_birth: parseExcelDate(normalizedRow.date_of_birth),
          gender: normalizedRow.gender ? normalizedRow.gender.toLowerCase() : '',
          marital_status: normalizedRow.marital_status ? normalizedRow.marital_status.toLowerCase() : 'single',
          blood_group: normalizedRow.blood_group || '',
          
          // Government Documents
          aadhar_number: normalizedRow.aadhar_number ? normalizedRow.aadhar_number.toString().trim() : '',
          pan_number: normalizedRow.pan_number ? normalizedRow.pan_number.toString().trim().toUpperCase() : '',
          
          // Family Details
          father_name: normalizedRow.father_name || '',
          mother_name: normalizedRow.mother_name || '',
          spouse_name: normalizedRow.spouse_name || '',
          emergency_contact: {
            name: normalizedRow.emergency_contact_name || '',
            relationship: normalizedRow.emergency_contact_relationship || '',
            phone: normalizedRow.emergency_contact_phone ? normalizedRow.emergency_contact_phone.toString() : ''
          },
          
          // Employment Details
          join_date: parseExcelDate(normalizedRow.join_date) || new Date(),
          years_of_experience: parseInt(normalizedRow.years_of_experience) || 0,
          previous_experience: normalizedRow.previous_experience || '',
          salary_details: {
            basic_salary: basicSalary,
            hra: hra,
            allowances: allowances,
            total_salary: totalSalary
          },
          
          // Government Benefits
          esi_number: normalizedRow.esi_number || '',
          esi_applicable: normalizedRow.esi_applicable === 'yes' || normalizedRow.esi_applicable === 'Yes' || normalizedRow.esi_applicable === 'TRUE' || normalizedRow.esi_applicable === true,
          pf_number: normalizedRow.pf_number || '',
          pf_applicable: normalizedRow.pf_applicable === 'yes' || normalizedRow.pf_applicable === 'Yes' || normalizedRow.pf_applicable === 'TRUE' || normalizedRow.pf_applicable === true,
          uan_number: normalizedRow.uan_number || '',
          
          // Work Details
          shift_timings: {
            start_time: normalizedRow.shift_start_time || '09:00',
            end_time: normalizedRow.shift_end_time || '18:00'
          },
          site_id: siteId,
          
          // Status and Notes
          status: normalizedRow.status ? normalizedRow.status.toLowerCase() : 'active',
          notes: normalizedRow.notes || ''
        };

        // Create employee
        const employee = new Employee(employeeData);
        await employee.save();

        // Log activity
        await logActivity(req.user.id, 'CREATE', 'Employee', employee._id, {
          name: employee.name,
          source: 'Excel Import'
        });

        results.success.push({
          row: rowNumber,
          name: employee.name,
          employee_id: employee.employee_id
        });

      } catch (error) {
        results.errors.push({
          row: rowNumber,
          data: normalizedRow.name || 'Unknown',
          error: error.message
        });
      }
    }

    // Delete uploaded file
    fs.unlinkSync(req.file.path);

    res.status(200).json({
      success: true,
      message: `Import completed. ${results.success.length} employees imported successfully, ${results.errors.length} errors.`,
      results: results
    });

  } catch (error) {
    // Delete uploaded file if exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    console.error('Import employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to import employees',
      error: error.message
    });
  }
};

/**
 * Import attendance records from Excel file
 * Expected columns:
 * - employee_id or phone_number (to identify employee)
 * - date, check_in, check_out
 * - status (present, absent, half_day, leave)
 * - site_name
 * - notes
 */
export const importAttendance = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Read the Excel file
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Excel file is empty'
      });
    }

    const results = {
      success: [],
      errors: [],
      total: data.length
    };

    // Get all sites and employees
    const sites = await Site.find({});
    const siteMap = {};
    sites.forEach(site => {
      siteMap[site.site_name.toLowerCase()] = site._id;
    });

    const employees = await Employee.find({});
    const employeeMap = {};
    const employeePhoneMap = {};
    employees.forEach(emp => {
      employeeMap[emp.employee_id] = emp._id;
      employeePhoneMap[emp.phone_number] = emp._id;
    });

    // Parse date and time
    const parseExcelDate = (value) => {
      if (!value) return null;
      if (value instanceof Date) return value;
      if (typeof value === 'number') {
        return new Date((value - 25569) * 86400 * 1000);
      }
      const date = new Date(value);
      return isNaN(date.getTime()) ? null : date;
    };

    const parseTime = (value) => {
      if (!value) return null;
      if (typeof value === 'string') return value;
      if (typeof value === 'number') {
        // Excel time serial number (fraction of a day)
        const totalMinutes = Math.round(value * 24 * 60);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
      }
      return null;
    };

    // Process each row
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 2;

      // Normalize column names (remove asterisks from headers)
      const normalizedRow = {};
      Object.keys(row).forEach(key => {
        const cleanKey = key.replace(/\*/g, '').trim();
        normalizedRow[cleanKey] = row[key];
      });

      try {
        // Find employee
        let employeeId = null;
        if (normalizedRow.employee_id) {
          employeeId = employeeMap[normalizedRow.employee_id];
        } else if (normalizedRow.phone_number) {
          employeeId = employeePhoneMap[normalizedRow.phone_number.toString()];
        }

        if (!employeeId) {
          results.errors.push({
            row: rowNumber,
            data: normalizedRow.employee_id || normalizedRow.phone_number || 'Unknown',
            error: 'Employee not found'
          });
          continue;
        }

        // Parse date
        const date = parseExcelDate(normalizedRow.date);
        if (!date) {
          results.errors.push({
            row: rowNumber,
            data: normalizedRow.employee_id || normalizedRow.phone_number,
            error: 'Invalid date'
          });
          continue;
        }

        // Check for duplicate attendance record
        const existingAttendance = await Attendance.findOne({
          employee_id: employeeId,
          date: {
            $gte: new Date(date.setHours(0, 0, 0, 0)),
            $lt: new Date(date.setHours(23, 59, 59, 999))
          }
        });

        if (existingAttendance) {
          results.errors.push({
            row: rowNumber,
            data: normalizedRow.employee_id || normalizedRow.phone_number,
            error: `Attendance record already exists for ${date.toLocaleDateString()}`
          });
          continue;
        }

        // Find site
        let siteId = null;
        if (normalizedRow.site_name) {
          siteId = siteMap[normalizedRow.site_name.toLowerCase()];
        }

        // Create attendance record
        const attendanceData = {
          employee_id: employeeId,
          date: date,
          check_in: parseTime(normalizedRow.check_in_time || normalizedRow.check_in),
          check_out: parseTime(normalizedRow.check_out_time || normalizedRow.check_out),
          status: normalizedRow.status ? normalizedRow.status.toLowerCase() : 'present',
          site_id: siteId,
          notes: normalizedRow.notes || '',
          created_by: req.user.id
        };

        const attendance = new Attendance(attendanceData);
        await attendance.save();

        // Log activity
        await logActivity(req.user.id, 'CREATE', 'Attendance', attendance._id, {
          employee_id: normalizedRow.employee_id || normalizedRow.phone_number,
          date: date.toLocaleDateString(),
          source: 'Excel Import'
        });

        results.success.push({
          row: rowNumber,
          employee: normalizedRow.employee_id || normalizedRow.phone_number,
          date: date.toLocaleDateString()
        });

      } catch (error) {
        results.errors.push({
          row: rowNumber,
          data: normalizedRow.employee_id || normalizedRow.phone_number || 'Unknown',
          error: error.message
        });
      }
    }

    // Delete uploaded file
    fs.unlinkSync(req.file.path);

    res.status(200).json({
      success: true,
      message: `Import completed. ${results.success.length} attendance records imported successfully, ${results.errors.length} errors.`,
      results: results
    });

  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    console.error('Import attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to import attendance',
      error: error.message
    });
  }
};

/**
 * Download Excel template for employee import
 */
export const downloadEmployeeTemplate = (req, res) => {
  try {
    const template = [
      {
        name: 'John Doe',
        role: 'Security Guard',
        phone_number: '9876543210',
        email: 'john@example.com',
        date_of_birth: '1990-01-15',
        gender: 'male',
        marital_status: 'married',
        blood_group: 'O+',
        aadhar_number: '123456789012',
        pan_number: 'ABCDE1234F',
        father_name: 'Father Name',
        mother_name: 'Mother Name',
        spouse_name: 'Spouse Name',
        street: '123 Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        join_date: '2023-01-01',
        years_of_experience: '5',
        previous_experience: 'Previous company details',
        site_name: 'Corporate Office',
        shift_start_time: '09:00',
        shift_end_time: '18:00',
        basic_salary: '15000',
        hra: '5000',
        allowances: '2000',
        pf_applicable: 'Yes',
        pf_number: 'PF123456',
        esi_applicable: 'Yes',
        esi_number: 'ESI123456',
        uan_number: 'UAN123456',
        emergency_contact_name: 'Emergency Contact',
        emergency_contact_relationship: 'Father',
        emergency_contact_phone: '9876543211',
        status: 'active',
        notes: 'Additional notes'
      }
    ];

    const ws = xlsx.utils.json_to_sheet(template);
    const wb = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, ws, 'Employees');

    const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename=employee_import_template.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);

  } catch (error) {
    console.error('Download template error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download template',
      error: error.message
    });
  }
};

/**
 * Download Excel template for attendance import
 */
export const downloadAttendanceTemplate = (req, res) => {
  try {
    const template = [
      {
        employee_id: 'EMP0001',
        phone_number: '9876543210',
        date: '2024-02-14',
        check_in: '09:00',
        check_out: '18:00',
        status: 'present',
        site_name: 'Corporate Office',
        notes: 'Regular attendance'
      }
    ];

    const ws = xlsx.utils.json_to_sheet(template);
    const wb = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, ws, 'Attendance');

    const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename=attendance_import_template.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);

  } catch (error) {
    console.error('Download template error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download template',
      error: error.message
    });
  }
};

/**
 * Export all employees to Excel
 */
export const exportEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({}).populate('site_id', 'site_name').lean();

    const exportData = employees.map(emp => ({
      employee_id: emp.employee_id,
      name: emp.name,
      role: emp.role,
      phone_number: emp.phone_number,
      email: emp.email || '',
      date_of_birth: emp.date_of_birth ? new Date(emp.date_of_birth).toLocaleDateString('en-IN') : '',
      age: emp.age || '',
      gender: emp.gender || '',
      marital_status: emp.marital_status || '',
      blood_group: emp.blood_group || '',
      aadhar_number: emp.aadhar_number || '',
      pan_number: emp.pan_number || '',
      father_name: emp.father_name || '',
      mother_name: emp.mother_name || '',
      spouse_name: emp.spouse_name || '',
      street: emp.address?.street || '',
      city: emp.address?.city || '',
      state: emp.address?.state || '',
      pincode: emp.address?.pincode || '',
      join_date: emp.join_date ? new Date(emp.join_date).toLocaleDateString('en-IN') : '',
      years_of_experience: emp.years_of_experience || 0,
      previous_experience: emp.previous_experience || '',
      site_name: emp.site_id?.site_name || '',
      shift_start_time: emp.shift_timings?.start_time || '',
      shift_end_time: emp.shift_timings?.end_time || '',
      basic_salary: emp.salary_details?.basic_salary || 0,
      hra: emp.salary_details?.hra || 0,
      allowances: emp.salary_details?.allowances || 0,
      total_salary: emp.salary_details?.total_salary || 0,
      pf_applicable: emp.pf_applicable ? 'Yes' : 'No',
      pf_number: emp.pf_number || '',
      esi_applicable: emp.esi_applicable ? 'Yes' : 'No',
      esi_number: emp.esi_number || '',
      uan_number: emp.uan_number || '',
      emergency_contact_name: emp.emergency_contact?.name || '',
      emergency_contact_relationship: emp.emergency_contact?.relationship || '',
      emergency_contact_phone: emp.emergency_contact?.phone || '',
      status: emp.status,
      notes: emp.notes || ''
    }));

    const ws = xlsx.utils.json_to_sheet(exportData);
    const wb = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, ws, 'Employees');

    const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', `attachment; filename=employees_export_${Date.now()}.xlsx`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);

  } catch (error) {
    console.error('Export employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export employees',
      error: error.message
    });
  }
};
