import Site from '../models/Site.js';
import Employee from '../models/Employee.js';
import Log from '../models/Log.js';
import mongoose from 'mongoose';

// Get all sites
const getAllSites = async (req, res) => {
  try {
    const sites = await Site.find().sort({ createdAt: -1 });

    // Get employee count and guard count for each site
    const sitesWithCount = await Promise.all(
      sites.map(async (site) => {
        const employees = await Employee.find({
          site_id: site._id,
          status: 'active'
        });

        const employeeCount = employees.length;
        const guardCount = employees.filter(emp => 
          emp.role.toLowerCase().includes('guard') || 
          emp.role.toLowerCase().includes('security')
        ).length;

        return {
          id: site._id,
          site_name: site.site_name,
          location: site.location,
          description: site.description,
          photo: site.photo,
          contact_person: site.contact_person,
          contact_number: site.contact_number,
          email: site.email,
          address: site.address,
          site_type: site.site_type,
          working_hours: site.working_hours,
          shift_pattern: site.shift_pattern,
          required_guards: site.required_guards,
          security_features: site.security_features,
          client_name: site.client_name,
          contract_start_date: site.contract_start_date,
          contract_end_date: site.contract_end_date,
          monthly_rate: site.monthly_rate,
          status: site.status,
          notes: site.notes,
          employee_count: employeeCount,
          guard_count: guardCount,
          created_at: site.createdAt,
          updated_at: site.updatedAt
        };
      })
    );

    res.json({
      success: true,
      sites: sitesWithCount
    });

  } catch (error) {
    console.error('Get sites error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Get site by ID with detailed information
const getSiteById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid site ID.'
      });
    }

    const site = await Site.findById(id);
    if (!site) {
      return res.status(404).json({
        success: false,
        message: 'Site not found.'
      });
    }

    // Get employees at this site with detailed information
    const employees = await Employee.find({
      site_id: id,
      status: 'active'
    }).select('name role phone_number join_date shift_timings');

    // Get guard count by role
    const guardCount = employees.filter(emp => 
      emp.role.toLowerCase().includes('guard') || 
      emp.role.toLowerCase().includes('security')
    ).length;

    const totalEmployees = employees.length;

    // Get recent activities/logs for this site
    const recentLogs = await Log.find({
      action: { $regex: site.site_name, $options: 'i' }
    })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('admin_id', 'name');

    res.json({
      success: true,
      site: {
        id: site._id,
        site_name: site.site_name,
        location: site.location,
        description: site.description,
        photo: site.photo,
        contact_person: site.contact_person,
        contact_number: site.contact_number,
        email: site.email,
        address: site.address,
        site_type: site.site_type,
        working_hours: site.working_hours,
        shift_pattern: site.shift_pattern,
        required_guards: site.required_guards,
        security_features: site.security_features,
        client_name: site.client_name,
        contract_start_date: site.contract_start_date,
        contract_end_date: site.contract_end_date,
        monthly_rate: site.monthly_rate,
        status: site.status,
        notes: site.notes,
        employee_count: totalEmployees,
        guard_count: guardCount,
        created_at: site.createdAt,
        updated_at: site.updatedAt,
        employees,
        recent_logs: recentLogs
      }
    });

  } catch (error) {
    console.error('Get site error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Create new site
const createSite = async (req, res) => {
  try {
    const { 
      site_name, 
      location, 
      description, 
      photo,
      contact_person,
      contact_number,
      email,
      address,
      site_type,
      working_hours,
      shift_pattern,
      required_guards,
      security_features,
      client_name,
      contract_start_date,
      contract_end_date,
      monthly_rate,
      notes
    } = req.body;

    // Validate required fields
    if (!site_name || !location) {
      return res.status(400).json({
        success: false,
        message: 'Site name and location are required.'
      });
    }

    const site = await Site.create({
      site_name,
      location,
      description: description || null,
      photo: photo || null,
      contact_person: contact_person || null,
      contact_number: contact_number || null,
      email: email || null,
      address: address || null,
      site_type: site_type || 'commercial',
      working_hours: working_hours || { start_time: '09:00', end_time: '18:00' },
      shift_pattern: shift_pattern || 'single',
      required_guards: required_guards || 1,
      security_features: security_features || [],
      client_name: client_name || null,
      contract_start_date: contract_start_date || null,
      contract_end_date: contract_end_date || null,
      monthly_rate: monthly_rate || 0,
      notes: notes || null
    });

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Created new site: ${site_name}`
    });

    res.status(201).json({
      success: true,
      message: 'Site created successfully.',
      site: {
        id: site._id,
        site_name: site.site_name,
        location: site.location,
        description: site.description,
        photo: site.photo,
        contact_person: site.contact_person,
        contact_number: site.contact_number,
        email: site.email,
        address: site.address,
        site_type: site.site_type,
        working_hours: site.working_hours,
        shift_pattern: site.shift_pattern,
        required_guards: site.required_guards,
        security_features: site.security_features,
        client_name: site.client_name,
        contract_start_date: site.contract_start_date,
        contract_end_date: site.contract_end_date,
        monthly_rate: site.monthly_rate,
        status: site.status,
        notes: site.notes
      }
    });

  } catch (error) {
    console.error('Create site error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Update site
const updateSite = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      site_name, 
      location, 
      description, 
      photo,
      contact_person,
      contact_number,
      email,
      address,
      site_type,
      working_hours,
      shift_pattern,
      required_guards,
      security_features,
      client_name,
      contract_start_date,
      contract_end_date,
      monthly_rate,
      status,
      notes
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid site ID.'
      });
    }

    // Check if site exists
    const site = await Site.findById(id);
    if (!site) {
      return res.status(404).json({
        success: false,
        message: 'Site not found.'
      });
    }

    // Update site with new data
    const updateData = {};
    if (site_name) updateData.site_name = site_name;
    if (location) updateData.location = location;
    if (description !== undefined) updateData.description = description;
    if (photo !== undefined) updateData.photo = photo;
    if (contact_person !== undefined) updateData.contact_person = contact_person;
    if (contact_number !== undefined) updateData.contact_number = contact_number;
    if (email !== undefined) updateData.email = email;
    if (address !== undefined) updateData.address = address;
    if (site_type) updateData.site_type = site_type;
    if (working_hours) updateData.working_hours = working_hours;
    if (shift_pattern) updateData.shift_pattern = shift_pattern;
    if (required_guards !== undefined) updateData.required_guards = required_guards;
    if (security_features !== undefined) updateData.security_features = security_features;
    if (client_name !== undefined) updateData.client_name = client_name;
    if (contract_start_date !== undefined) updateData.contract_start_date = contract_start_date;
    if (contract_end_date !== undefined) updateData.contract_end_date = contract_end_date;
    if (monthly_rate !== undefined) updateData.monthly_rate = monthly_rate;
    if (status) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    const updatedSite = await Site.findByIdAndUpdate(id, updateData, { new: true });

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Updated site: ${site_name} (ID: ${id})`
    });

    res.json({
      success: true,
      message: 'Site updated successfully.'
    });

  } catch (error) {
    console.error('Update site error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Archive site (soft delete - no actual deletion)
const deleteSite = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid site ID.'
      });
    }

    // Check if site exists
    const site = await Site.findById(id);
    if (!site) {
      return res.status(404).json({
        success: false,
        message: 'Site not found.'
      });
    }

    // Check if site has active employees
    const employeeCount = await Employee.countDocuments({ 
      site_id: id, 
      status: 'active' 
    });

    if (employeeCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot archive site with active employees. Please reassign employees first.'
      });
    }

    const siteName = site.site_name;

    // Instead of deleting, update status to inactive
    await Site.findByIdAndUpdate(id, { 
      status: 'inactive',
      notes: `${site.notes ? site.notes + '\n\n' : ''}[ARCHIVED] Site archived on ${new Date().toISOString()}`
    });

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Archived site: ${siteName} (ID: ${id})`
    });

    res.json({
      success: true,
      message: 'Site archived successfully. Site data has been preserved and status updated to inactive.'
    });

  } catch (error) {
    console.error('Archive site error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

// Get site statistics
const getSiteStats = async (req, res) => {
  try {
    const totalSites = await Site.countDocuments();
    const activeSites = await Site.countDocuments({ status: 'active' });
    
    // Get sites with employee counts
    const sites = await Site.find();
    let totalEmployees = 0;
    let totalGuards = 0;
    
    const siteStats = await Promise.all(
      sites.map(async (site) => {
        const employees = await Employee.find({
          site_id: site._id,
          status: 'active'
        });
        
        const employeeCount = employees.length;
        const guardCount = employees.filter(emp => 
          emp.role.toLowerCase().includes('guard') || 
          emp.role.toLowerCase().includes('security')
        ).length;
        
        totalEmployees += employeeCount;
        totalGuards += guardCount;
        
        return {
          site_id: site._id,
          site_name: site.site_name,
          employee_count: employeeCount,
          guard_count: guardCount,
          required_guards: site.required_guards,
          coverage_percentage: site.required_guards > 0 ? Math.round((guardCount / site.required_guards) * 100) : 0
        };
      })
    );
    
    // Calculate site types distribution
    const siteTypes = await Site.aggregate([
      { $group: { _id: '$site_type', count: { $sum: 1 } } }
    ]);
    
    // Calculate contract values
    const contractStats = await Site.aggregate([
      {
        $group: {
          _id: null,
          total_monthly_revenue: { $sum: '$monthly_rate' },
          active_contracts: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        total_sites: totalSites,
        active_sites: activeSites,
        inactive_sites: totalSites - activeSites,
        total_employees: totalEmployees,
        total_guards: totalGuards,
        total_monthly_revenue: contractStats[0]?.total_monthly_revenue || 0,
        active_contracts: contractStats[0]?.active_contracts || 0,
        site_types: siteTypes,
        site_coverage: siteStats
      }
    });

  } catch (error) {
    console.error('Get site stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

export {
  getAllSites,
  getSiteById,
  createSite,
  updateSite,
  deleteSite,
  getSiteStats
};
