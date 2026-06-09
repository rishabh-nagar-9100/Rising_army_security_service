import Salary from '../models/Salary.js';
import Employee from '../models/Employee.js';
import Log from '../models/Log.js';
import mongoose from 'mongoose';

// Get all salary records
const getAllSalary = async (req, res) => {
  try {
    const { month, year, employee_id, status } = req.query;
    
    // Build filter query
    const filter = {};
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);
    if (employee_id) {
      if (!mongoose.Types.ObjectId.isValid(employee_id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid employee ID.'
        });
      }
      filter.employee_id = employee_id;
    }
    if (status) filter.payment_status = status;

    const salaryRecords = await Salary.find(filter)
      .populate({
        path: 'employee_id',
        select: 'name role site_id',
        populate: {
          path: 'site_id',
          select: 'site_name location'
        }
      })
      .sort({ year: -1, month: -1, createdAt: -1 });

    // Transform data to match frontend expectations
    const transformedRecords = salaryRecords.map(record => ({
      id: record._id,
      employee_id: record.employee_id?._id,
      employee_name: record.employee_id?.name,
      employee_role: record.employee_id?.role,
      site_name: record.employee_id?.site_id?.site_name,
      site_location: record.employee_id?.site_id?.location,
      basic_salary: record.basic_salary,
      overtime: record.overtime,
      deductions: record.deductions,
      net_salary: record.net_salary,
      payment_status: record.payment_status,
      month: record.month,
      year: record.year,
      created_at: record.createdAt
    }));

    res.json({
      success: true,
      salary_records: transformedRecords
    });

  } catch (error) {
    console.error('Get salary error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Generate salary for employee
const generateSalary = async (req, res) => {
  try {
    const { employee_id, basic_salary, overtime = 0, deductions = 0, month, year } = req.body;

    // Validate required fields
    if (!employee_id || !basic_salary || !month || !year) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID, basic salary, month, and year are required.'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(employee_id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.'
      });
    }

    // Check if employee exists
    const employee = await Employee.findOne({
      _id: employee_id,
      status: 'active'
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found or inactive.'
      });
    }

    // Check if salary already exists for this employee, month, and year
    const existingSalary = await Salary.findOne({
      employee_id,
      month: parseInt(month),
      year: parseInt(year)
    });

    if (existingSalary) {
      return res.status(409).json({
        success: false,
        message: 'Salary record already exists for this employee for the specified month/year.'
      });
    }

    // Calculate net salary
    const net_salary = parseFloat(basic_salary) + parseFloat(overtime) - parseFloat(deductions);

    const salary = await Salary.create({
      employee_id,
      basic_salary: parseFloat(basic_salary),
      overtime: parseFloat(overtime),
      deductions: parseFloat(deductions),
      net_salary,
      month: parseInt(month),
      year: parseInt(year)
    });

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Generated salary for employee ${employee.name} for ${month}/${year}`
    });

    res.status(201).json({
      success: true,
      message: 'Salary generated successfully.',
      salary: {
        id: salary._id,
        employee_id: salary.employee_id,
        basic_salary: salary.basic_salary,
        overtime: salary.overtime,
        deductions: salary.deductions,
        net_salary: salary.net_salary,
        month: salary.month,
        year: salary.year,
        payment_status: salary.payment_status
      }
    });

  } catch (error) {
    console.error('Generate salary error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Update payment status
const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;

    if (!payment_status || !['pending', 'paid'].includes(payment_status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid payment status (pending/paid) is required.'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid salary record ID.'
      });
    }

    // Check if salary record exists
    const salaryRecord = await Salary.findById(id).populate('employee_id', 'name');
    if (!salaryRecord) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found.'
      });
    }

    // Update payment status
    await Salary.findByIdAndUpdate(id, { payment_status });

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Updated payment status to ${payment_status} for ${salaryRecord.employee_id.name} salary (ID: ${id})`
    });

    res.json({
      success: true,
      message: 'Payment status updated successfully.'
    });

  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Get salary statistics
const getSalaryStats = async (req, res) => {
  try {
    // Total pending payments
    const pendingStats = await Salary.aggregate([
      { $match: { payment_status: 'pending' } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          total: { $sum: '$net_salary' }
        }
      }
    ]);

    const pending = pendingStats[0] || { count: 0, total: 0 };

    // Total paid this month
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const paidStats = await Salary.aggregate([
      {
        $match: {
          payment_status: 'paid',
          month: currentMonth,
          year: currentYear
        }
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          total: { $sum: '$net_salary' }
        }
      }
    ]);

    const paid_this_month = paidStats[0] || { count: 0, total: 0 };

    // Monthly breakdown for current year
    const monthlyStats = await Salary.aggregate([
      { $match: { year: currentYear } },
      {
        $group: {
          _id: '$month',
          count: { $sum: 1 },
          total: { $sum: '$net_salary' }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          month: '$_id',
          count: 1,
          total: 1
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        pending: {
          count: pending.count,
          total: pending.total
        },
        paid_this_month: {
          count: paid_this_month.count,
          total: paid_this_month.total
        },
        monthly_breakdown: monthlyStats
      }
    });

  } catch (error) {
    console.error('Get salary stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

export {
  getAllSalary,
  generateSalary,
  updatePaymentStatus,
  getSalaryStats
};
