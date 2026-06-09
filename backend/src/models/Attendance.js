import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  employee_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  check_in: {
    type: Date
  },
  check_out: {
    type: Date
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'half_day', 'late', 'overtime'],
    default: 'present'
  },
  working_hours: {
    type: Number,
    default: 0
  },
  overtime_hours: {
    type: Number,
    default: 0
  },
  site_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Site'
  },
  notes: {
    type: String,
    trim: true
  },
  marked_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  }
}, {
  timestamps: true,
  collection: 'attendance'
});

// Pre-save middleware to calculate working hours
attendanceSchema.pre('save', function(next) {
  if (this.check_in && this.check_out) {
    const diffTime = this.check_out - this.check_in;
    const hours = diffTime / (1000 * 60 * 60); // Convert to hours
    this.working_hours = Math.round(hours * 100) / 100; // Round to 2 decimal places
    
    // Calculate overtime (assuming 8 hours standard)
    if (hours > 8) {
      this.overtime_hours = Math.round((hours - 8) * 100) / 100;
    }
  }
  next();
});

// Index for better query performance
attendanceSchema.index({ employee_id: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1 });
attendanceSchema.index({ site_id: 1 });
attendanceSchema.index({ status: 1 });

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
