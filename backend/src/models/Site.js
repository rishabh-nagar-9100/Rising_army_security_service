import mongoose from 'mongoose';

const siteSchema = new mongoose.Schema({
  site_name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  location: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true
  },
  photo: {
    type: String,
    trim: true
  },
  contact_person: {
    type: String,
    trim: true,
    maxlength: 100
  },
  contact_number: {
    type: String,
    trim: true,
    maxlength: 15
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 100
  },
  address: {
    type: String,
    trim: true,
    maxlength: 500
  },
  site_type: {
    type: String,
    enum: ['residential', 'commercial', 'industrial', 'government', 'educational', 'healthcare', 'retail', 'other'],
    default: 'commercial'
  },
  working_hours: {
    start_time: {
      type: String,
      default: '09:00'
    },
    end_time: {
      type: String,
      default: '18:00'
    }
  },
  shift_pattern: {
    type: String,
    enum: ['single', 'double', 'triple', '24x7'],
    default: 'single'
  },
  required_guards: {
    type: Number,
    default: 1,
    min: 1
  },
  security_features: [{
    type: String,
    enum: ['cctv', 'access_control', 'alarm_system', 'fire_safety', 'patrol', 'vehicle_check', 'visitor_management', 'other']
  }],
  client_name: {
    type: String,
    trim: true,
    maxlength: 100
  },
  contract_start_date: {
    type: Date
  },
  contract_end_date: {
    type: Date
  },
  monthly_rate: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  collection: 'sites'
});

// Virtual field to get employee count (will be populated when needed)
siteSchema.virtual('employee_count', {
  ref: 'Employee',
  localField: '_id',
  foreignField: 'site_id',
  count: true,
  match: { status: 'active' }
});

// Ensure virtual fields are serialized
siteSchema.set('toJSON', { virtuals: true });

const Site = mongoose.model('Site', siteSchema);

export default Site;
