import Employee from '../models/Employee.js';
import Site from '../models/Site.js';
import Attendance from '../models/Attendance.js';
import Log from '../models/Log.js';
import mongoose from 'mongoose';

// Get all employees with basic info for listing
const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('site_id', 'site_name location')
      .sort({ createdAt: -1 });

    // Transform data to match frontend expectations
    const transformedEmployees = employees.map(emp => ({
      id: emp._id,
      employee_id: emp.employee_id,
      name: emp.name,
      role: emp.role,
      phone_number: emp.phone_number,
      email: emp.email,
      photo: emp.photo,
      site_id: emp.site_id?._id || null,
      site_name: emp.site_id?.site_name || null,
      site_location: emp.site_id?.location || null,
      status: emp.status,
      join_date: emp.join_date,
      age: emp.age,
      service_duration: emp.service_duration,
      created_at: emp.createdAt
    }));

    res.json({
      success: true,
      employees: transformedEmployees
    });

  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Get employee by ID with complete profile
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.'
      });
    }

    const employee = await Employee.findById(id)
      .populate('site_id', 'site_name location address contact_person contact_number')
      .populate('reporting_manager', 'name employee_id role');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.'
      });
    }

    // Get attendance statistics for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const attendanceStats = await Attendance.aggregate([
      {
        $match: {
          employee_id: new mongoose.Types.ObjectId(id),
          date: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          total_hours: { $sum: '$working_hours' },
          total_overtime: { $sum: '$overtime_hours' }
        }
      }
    ]);

    // Get recent attendance records
    const recentAttendance = await Attendance.find({
      employee_id: id
    })
    .sort({ date: -1 })
    .limit(10)
    .populate('site_id', 'site_name');

    res.json({
      success: true,
      employee: {
        // Basic Information
        id: employee._id,
        employee_id: employee.employee_id,
        name: employee.name,
        role: employee.role,
        photo: employee.photo,
        display_name: employee.display_name,
        
        // Contact Information
        phone_number: employee.phone_number,
        email: employee.email,
        address: employee.address,
        
        // Personal Information
        date_of_birth: employee.date_of_birth,
        age: employee.age,
        gender: employee.gender,
        marital_status: employee.marital_status,
        blood_group: employee.blood_group,
        
        // Government Documents
        aadhar_number: employee.aadhar_number,
        pan_number: employee.pan_number,
        
        // Family Details
        father_name: employee.father_name,
        mother_name: employee.mother_name,
        spouse_name: employee.spouse_name,
        children: employee.children,
        emergency_contact: employee.emergency_contact,
        
        // Employment Details
        join_date: employee.join_date,
        years_of_experience: employee.years_of_experience,
        previous_experience: employee.previous_experience,
        salary_details: employee.salary_details,
        service_duration: employee.service_duration,
        
        // Government Benefits
        esi_number: employee.esi_number,
        esi_applicable: employee.esi_applicable,
        pf_number: employee.pf_number,
        pf_applicable: employee.pf_applicable,
        uan_number: employee.uan_number,
        
        // Work Details
        shift_timings: employee.shift_timings,
        site: employee.site_id,
        reporting_manager: employee.reporting_manager,
        
        // Status and Notes
        status: employee.status,
        termination_date: employee.termination_date,
        termination_reason: employee.termination_reason,
        notes: employee.notes,
        
        // Timestamps
        created_at: employee.createdAt,
        updated_at: employee.updatedAt,
        
        // Attendance Data
        attendance_stats: attendanceStats,
        recent_attendance: recentAttendance
      }
    });

  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Create new employee
const createEmployee = async (req, res) => {
  try {
    const employeeData = req.body;

    // Validate required fields
    if (!employeeData.name || !employeeData.role || !employeeData.phone_number) {
      return res.status(400).json({
        success: false,
        message: 'Name, role, and phone number are required.'
      });
    }

    // Check for duplicate Aadhar number
    if (employeeData.aadhar_number) {
      const existingAadhar = await Employee.findOne({ 
        aadhar_number: employeeData.aadhar_number,
        aadhar_number: { $ne: null }
      });
      
      if (existingAadhar) {
        return res.status(400).json({
          success: false,
          message: 'Employee with this Aadhar number already exists.'
        });
      }
    }

    // Check for duplicate PAN number
    if (employeeData.pan_number) {
      const existingPAN = await Employee.findOne({ 
        pan_number: employeeData.pan_number,
        pan_number: { $ne: null }
      });
      
      if (existingPAN) {
        return res.status(400).json({
          success: false,
          message: 'Employee with this PAN number already exists.'
        });
      }
    }

    const employee = await Employee.create(employeeData);

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Created new employee: ${employee.name} (${employee.employee_id})`
    });

    res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      employee: {
        id: employee._id,
        employee_id: employee.employee_id,
        name: employee.name,
        role: employee.role,
        phone_number: employee.phone_number
      }
    });

  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Update employee
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.'
      });
    }

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.'
      });
    }

    // Check for duplicate Aadhar number (excluding current employee)
    if (updateData.aadhar_number && updateData.aadhar_number !== employee.aadhar_number) {
      const existingAadhar = await Employee.findOne({ 
        aadhar_number: updateData.aadhar_number,
        _id: { $ne: id }
      });
      
      if (existingAadhar) {
        return res.status(400).json({
          success: false,
          message: 'Another employee with this Aadhar number already exists.'
        });
      }
    }

    // Check for duplicate PAN number (excluding current employee)
    if (updateData.pan_number && updateData.pan_number !== employee.pan_number) {
      const existingPAN = await Employee.findOne({ 
        pan_number: updateData.pan_number,
        _id: { $ne: id }
      });
      
      if (existingPAN) {
        return res.status(400).json({
          success: false,
          message: 'Another employee with this PAN number already exists.'
        });
      }
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(id, updateData, { 
      new: true,
      runValidators: true 
    });

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Updated employee: ${updatedEmployee.name} (${updatedEmployee.employee_id})`
    });

    res.json({
      success: true,
      message: 'Employee updated successfully.',
      employee: updatedEmployee
    });

  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Archive employee (soft delete)
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.'
      });
    }

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.'
      });
    }

    const employeeName = employee.name;
    const employeeId = employee.employee_id;

    // Instead of deleting, update status to inactive and add termination details
    await Employee.findByIdAndUpdate(id, {
      status: 'terminated',
      termination_date: new Date(),
      termination_reason: 'Administrative action',
      notes: `${employee.notes ? employee.notes + '\n\n' : ''}[TERMINATED] Employee record archived on ${new Date().toISOString()}`
    });

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Archived employee: ${employeeName} (${employeeId})`
    });

    res.json({
      success: true,
      message: 'Employee archived successfully. Employee data has been preserved and status updated to terminated.'
    });

  } catch (error) {
    console.error('Archive employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Get employee statistics
const getEmployeeStats = async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments();
    const activeEmployees = await Employee.countDocuments({ status: 'active' });
    const inactiveEmployees = await Employee.countDocuments({ status: 'inactive' });
    const terminatedEmployees = await Employee.countDocuments({ status: 'terminated' });
    
    // Get role distribution
    const roleStats = await Employee.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$role', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Get site distribution
    const siteStats = await Employee.aggregate([
      { $match: { status: 'active' } },
      { $lookup: { from: 'sites', localField: 'site_id', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $group: { _id: '$site.site_name', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Get joining trend for last 12 months
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    const joiningTrend = await Employee.aggregate([
      { $match: { join_date: { $gte: oneYearAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$join_date' },
            month: { $month: '$join_date' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        total_employees: totalEmployees,
        active_employees: activeEmployees,
        inactive_employees: inactiveEmployees,
        terminated_employees: terminatedEmployees,
        role_distribution: roleStats,
        site_distribution: siteStats,
        joining_trend: joiningTrend
      }
    });

  } catch (error) {
    console.error('Get employee stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

export {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats
};
