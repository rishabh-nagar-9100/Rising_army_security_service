import Employee from '../models/Employee.js';
import Site from '../models/Site.js';
import Log from '../models/Log.js';
import mongoose from 'mongoose';

// Get all employees
const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('site_id', 'site_name location')
      .sort({ createdAt: -1 });

    // Transform data to match frontend expectations
    const transformedEmployees = employees.map(emp => ({
      id: emp._id,
      name: emp.name,
      role: emp.role,
      contact: emp.contact,
      site_id: emp.site_id?._id || null,
      site_name: emp.site_id?.site_name || null,
      site_location: emp.site_id?.location || null,
      status: emp.status,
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

// Get employee by ID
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
      .populate('site_id', 'site_name location');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.'
      });
    }

    // Transform data to match frontend expectations
    const transformedEmployee = {
      id: employee._id,
      name: employee.name,
      role: employee.role,
      contact: employee.contact,
      site_id: employee.site_id?._id || null,
      site_name: employee.site_id?.site_name || null,
      site_location: employee.site_id?.location || null,
      status: employee.status,
      created_at: employee.createdAt
    };

    res.json({
      success: true,
      employee: transformedEmployee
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
    const { name, role, contact, site_id, status = 'active' } = req.body;

    // Validate required fields
    if (!name || !role || !contact) {
      return res.status(400).json({
        success: false,
        message: 'Name, role, and contact are required.'
      });
    }

    // Verify site exists if site_id is provided
    if (site_id && site_id !== '') {
      if (!mongoose.Types.ObjectId.isValid(site_id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid site ID.'
        });
      }

      const site = await Site.findById(site_id);
      if (!site) {
        return res.status(400).json({
          success: false,
          message: 'Site not found.'
        });
      }
    }

    const employee = await Employee.create({
      name,
      role,
      contact,
      site_id: site_id && site_id !== '' ? site_id : null,
      status
    });

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Created new employee: ${name}`
    });

    res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      employee: {
        id: employee._id,
        name: employee.name,
        role: employee.role,
        contact: employee.contact,
        site_id: employee.site_id,
        status: employee.status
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
    const { name, role, contact, site_id, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.'
      });
    }

    // Check if employee exists
    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.'
      });
    }

    // Verify site exists if site_id is provided
    if (site_id && site_id !== '') {
      if (!mongoose.Types.ObjectId.isValid(site_id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid site ID.'
        });
      }

      const site = await Site.findById(site_id);
      if (!site) {
        return res.status(400).json({
          success: false,
          message: 'Site not found.'
        });
      }
    }

    // Update employee
    const updatedEmployee = await Employee.findByIdAndUpdate(
      id,
      {
        name,
        role,
        contact,
        site_id: site_id && site_id !== '' ? site_id : null,
        status
      },
      { new: true }
    );

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Updated employee: ${name} (ID: ${id})`
    });

    res.json({
      success: true,
      message: 'Employee updated successfully.'
    });

  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Delete employee
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.'
      });
    }

    // Check if employee exists
    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.'
      });
    }

    const employeeName = employee.name;

    // Delete employee
    await Employee.findByIdAndDelete(id);

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Deleted employee: ${employeeName} (ID: ${id})`
    });

    res.json({
      success: true,
      message: 'Employee deleted successfully.'
    });

  } catch (error) {
    console.error('Delete employee error:', error);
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
  deleteEmployee
};
