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
