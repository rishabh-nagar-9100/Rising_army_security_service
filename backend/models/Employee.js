import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  role: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  contact: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20
  },
  site_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Site',
    default: null
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, {
  timestamps: true,
  collection: 'employees'
});

// Index for better query performance
employeeSchema.index({ status: 1 });
employeeSchema.index({ site_id: 1 });

// Virtual populate for site information
employeeSchema.virtual('site', {
  ref: 'Site',
  localField: 'site_id',
  foreignField: '_id',
  justOne: true
});

// Ensure virtual fields are serialized
employeeSchema.set('toJSON', { virtuals: true });

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;
