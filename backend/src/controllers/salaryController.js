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
      
      // Basic salary components
      basic_salary: record.basic_salary,
      overtime_hours: record.overtime_hours,
      overtime_rate: record.overtime_rate,
      overtime_amount: record.overtime_amount,
      
      // Allowances
      dress_allowance: record.dress_allowance,
      travel_allowance: record.travel_allowance,
      special_allowance: record.special_allowance,
      
      // Deductions
      pf_deduction: record.pf_deduction,
      esi_deduction: record.esi_deduction,
      tax_deduction: record.tax_deduction,
      advance_deduction: record.advance_deduction,
      loan_deduction: record.loan_deduction,
      other_deductions: record.other_deductions,
      
      // Calculated amounts
      gross_salary: record.gross_salary,
      total_deductions: record.total_deductions,
      net_salary: record.net_salary,
      
      // Payment information
      payment_status: record.payment_status,
      payment_type: record.payment_type,
      paid_amount: record.paid_amount,
      balance_amount: record.balance_amount,
      payment_date: record.payment_date,
      payment_reference: record.payment_reference,
      
      // Period and additional info
      month: record.month,
      year: record.year,
      working_days: record.working_days,
      present_days: record.present_days,
      remarks: record.remarks,
      created_at: record.createdAt,
      updated_at: record.updatedAt
    }));

    res.json({
      success: true,
      data: transformedRecords
    });

  } catch (error) {
    console.error('Get salary records error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching salary records.'
    });
  }
};

// Generate/Create new salary record
const generateSalary = async (req, res) => {
  try {
    const {
      employee_id,
      basic_salary,
      overtime_hours = 0,
      overtime_rate = 0,
      dress_allowance = 0,
      travel_allowance = 0,
      special_allowance = 0,
      pf_deduction = 0,
      esi_deduction = 0,
      tax_deduction = 0,
      advance_deduction = 0,
      loan_deduction = 0,
      other_deductions = 0,
      payment_type = 'bank_transfer',
      working_days = 30,
      present_days = 30,
      month,
      year,
      remarks = ''
    } = req.body;

    // Validate required fields
    if (!employee_id || !basic_salary || !month || !year) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID, basic salary, month, and year are required.'
      });
    }

    // Validate employee exists
    if (!mongoose.Types.ObjectId.isValid(employee_id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.'
      });
    }

    const employee = await Employee.findById(employee_id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.'
      });
    }

    // Check if salary record already exists for this employee/month/year
    const existingSalary = await Salary.findOne({
      employee_id,
      month: parseInt(month),
      year: parseInt(year)
    });

    if (existingSalary) {
      return res.status(409).json({
        success: false,
        message: `Salary record already exists for ${employee.name} for ${month}/${year}.`
      });
    }

    // Create new salary record (calculations will be done by pre-save middleware)
    const newSalary = new Salary({
      employee_id,
      basic_salary: parseFloat(basic_salary),
      overtime_hours: parseFloat(overtime_hours),
      overtime_rate: parseFloat(overtime_rate),
      dress_allowance: parseFloat(dress_allowance),
      travel_allowance: parseFloat(travel_allowance),
      special_allowance: parseFloat(special_allowance),
      pf_deduction: parseFloat(pf_deduction),
      esi_deduction: parseFloat(esi_deduction),
      tax_deduction: parseFloat(tax_deduction),
      advance_deduction: parseFloat(advance_deduction),
      loan_deduction: parseFloat(loan_deduction),
      other_deductions: parseFloat(other_deductions),
      payment_type,
      working_days: parseInt(working_days),
      present_days: parseInt(present_days),
      month: parseInt(month),
      year: parseInt(year),
      remarks,
      paid_amount: 0 // Initially no payment made
    });

    const savedSalary = await newSalary.save();

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Generated salary record for ${employee.name} for ${month}/${year} - ₹${savedSalary.net_salary}`
    });

    // Populate employee data for response
    await savedSalary.populate({
      path: 'employee_id',
      select: 'name role site_id',
      populate: {
        path: 'site_id',
        select: 'site_name location'
      }
    });

    res.status(201).json({
      success: true,
      message: 'Salary record generated successfully.',
      data: savedSalary
    });

  } catch (error) {
    console.error('Generate salary error:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Salary record already exists for this employee and period.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error generating salary record.'
    });
  }
};

// Update existing salary record
const updateSalary = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid salary record ID.'
      });
    }

    const salaryRecord = await Salary.findById(id).populate('employee_id', 'name');
    if (!salaryRecord) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found.'
      });
    }

    // Update the salary record
    Object.assign(salaryRecord, updateData);
    const updatedSalary = await salaryRecord.save();

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Updated salary record for ${salaryRecord.employee_id.name} for ${salaryRecord.month}/${salaryRecord.year}`
    });

    // Populate employee data for response
    await updatedSalary.populate({
      path: 'employee_id',
      select: 'name role site_id',
      populate: {
        path: 'site_id',
        select: 'site_name location'
      }
    });

    res.json({
      success: true,
      message: 'Salary record updated successfully.',
      data: updatedSalary
    });

  } catch (error) {
    console.error('Update salary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating salary record.'
    });
  }
};

// Update payment information
const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      payment_status, 
      paid_amount, 
      payment_type = 'bank_transfer',
      payment_reference = '',
      remarks = ''
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid salary record ID.'
      });
    }

    const salaryRecord = await Salary.findById(id).populate('employee_id', 'name');
    if (!salaryRecord) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found.'
      });
    }

    // Update payment information
    if (paid_amount !== undefined) {
      salaryRecord.paid_amount = parseFloat(paid_amount);
    }
    if (payment_status) {
      salaryRecord.payment_status = payment_status;
    }
    if (payment_type) {
      salaryRecord.payment_type = payment_type;
    }
    if (payment_reference) {
      salaryRecord.payment_reference = payment_reference;
    }
    if (remarks) {
      salaryRecord.remarks = remarks;
    }

    // Set payment date if making a payment
    if (paid_amount > 0) {
      salaryRecord.payment_date = new Date();
    }

    const updatedSalary = await salaryRecord.save();

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Updated payment for ${salaryRecord.employee_id.name} - Paid: ₹${paid_amount}, Status: ${payment_status}`
    });

    res.json({
      success: true,
      message: 'Payment information updated successfully.',
      data: {
        id: updatedSalary._id,
        payment_status: updatedSalary.payment_status,
        paid_amount: updatedSalary.paid_amount,
        balance_amount: updatedSalary.balance_amount,
        payment_type: updatedSalary.payment_type,
        payment_date: updatedSalary.payment_date,
        payment_reference: updatedSalary.payment_reference
      }
    });

  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating payment status.'
    });
  }
};

// Get salary statistics
const getSalaryStats = async (req, res) => {
  try {
    const { month, year } = req.query;
    
    // Build match filter
    const matchFilter = {};
    if (month) matchFilter.month = parseInt(month);
    if (year) matchFilter.year = parseInt(year);

    const stats = await Salary.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          total_records: { $sum: 1 },
          total_gross_salary: { $sum: '$gross_salary' },
          total_net_salary: { $sum: '$net_salary' },
          total_paid: { $sum: '$paid_amount' },
          total_balance: { $sum: '$balance_amount' },
          total_deductions: { $sum: '$total_deductions' },
          pending_payments: {
            $sum: {
              $cond: [{ $eq: ['$payment_status', 'pending'] }, 1, 0]
            }
          },
          partial_payments: {
            $sum: {
              $cond: [{ $eq: ['$payment_status', 'partial'] }, 1, 0]
            }
          },
          completed_payments: {
            $sum: {
              $cond: [{ $eq: ['$payment_status', 'paid'] }, 1, 0]
            }
          }
        }
      }
    ]);

    const result = stats[0] || {
      total_records: 0,
      total_gross_salary: 0,
      total_net_salary: 0,
      total_paid: 0,
      total_balance: 0,
      total_deductions: 0,
      pending_payments: 0,
      partial_payments: 0,
      completed_payments: 0
    };

    res.json({
      success: true,
      stats: result
    });

  } catch (error) {
    console.error('Get salary stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching salary statistics.'
    });
  }
};

// Delete salary record
const deleteSalary = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid salary record ID.'
      });
    }

    const salaryRecord = await Salary.findById(id).populate('employee_id', 'name');
    if (!salaryRecord) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found.'
      });
    }

    await Salary.findByIdAndDelete(id);

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Deleted salary record for ${salaryRecord.employee_id.name} for ${salaryRecord.month}/${salaryRecord.year}`
    });

    res.json({
      success: true,
      message: 'Salary record deleted successfully.'
    });

  } catch (error) {
    console.error('Delete salary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting salary record.'
    });
  }
};

export {
  getAllSalary,
  generateSalary,
  updateSalary,
  updatePaymentStatus,
  getSalaryStats,
  deleteSalary
};
