import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
  admin_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  action: {
    type: String,
    required: true,
    maxlength: 255
  }
}, {
  timestamps: true,
  collection: 'logs'
});

// Index for better query performance
logSchema.index({ admin_id: 1 });
logSchema.index({ createdAt: -1 });

// Virtual populate for admin information
logSchema.virtual('admin', {
  ref: 'Admin',
  localField: 'admin_id',
  foreignField: '_id',
  justOne: true
});

// Ensure virtual fields are serialized
logSchema.set('toJSON', { virtuals: true });

const Log = mongoose.model('Log', logSchema);

export default Log;
