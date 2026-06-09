import Site from '../models/Site.js';
import Employee from '../models/Employee.js';
import Log from '../models/Log.js';
import mongoose from 'mongoose';

// Get all sites
const getAllSites = async (req, res) => {
  try {
    const sites = await Site.find().sort({ createdAt: -1 });

    // Get employee count for each site
    const sitesWithCount = await Promise.all(
      sites.map(async (site) => {
        const employeeCount = await Employee.countDocuments({
          site_id: site._id,
          status: 'active'
        });

        return {
          id: site._id,
          site_name: site.site_name,
          location: site.location,
          description: site.description,
          employee_count: employeeCount,
          created_at: site.createdAt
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

// Get site by ID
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

    // Get employees at this site
    const employees = await Employee.find({
      site_id: id,
      status: 'active'
    });

    const employeeCount = employees.length;

    res.json({
      success: true,
      site: {
        id: site._id,
        site_name: site.site_name,
        location: site.location,
        description: site.description,
        employee_count: employeeCount,
        created_at: site.createdAt,
        employees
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
    const { site_name, location, description } = req.body;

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
      description: description || null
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
        description: site.description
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
    const { site_name, location, description } = req.body;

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

    // Update site
    await Site.findByIdAndUpdate(id, {
      site_name,
      location,
      description: description || null
    });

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

// Delete site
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

    // Check if site has employees
    const employeeCount = await Employee.countDocuments({ site_id: id });

    if (employeeCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete site with active employees. Please reassign employees first.'
      });
    }

    const siteName = site.site_name;

    // Delete site
    await Site.findByIdAndDelete(id);

    // Log the action
    await Log.create({
      admin_id: req.user.id,
      action: `Deleted site: ${siteName} (ID: ${id})`
    });

    res.json({
      success: true,
      message: 'Site deleted successfully.'
    });

  } catch (error) {
    console.error('Delete site error:', error);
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
  deleteSite
};
