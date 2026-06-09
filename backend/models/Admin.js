import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 50
  },
  password_hash: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'viewer'],
    default: 'admin'
  }
}, {
  timestamps: true, // This creates createdAt and updatedAt fields
  collection: 'admins'
});

// Create indexes
adminSchema.index({ username: 1 }, { unique: true });

const Admin = mongoose.model('Admin', adminSchema);

export default Admin;
