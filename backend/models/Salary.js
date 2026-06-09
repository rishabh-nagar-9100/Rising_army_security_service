import mongoose from 'mongoose';

const salarySchema = new mongoose.Schema({
  employee_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  basic_salary: {
    type: Number,
    required: true,
    min: 0
  },
  overtime: {
    type: Number,
    default: 0,
    min: 0
  },
  deductions: {
    type: Number,
    default: 0,
    min: 0
  },
  net_salary: {
    type: Number,
    required: true,
    min: 0
  },
  payment_status: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending'
  },
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  year: {
    type: Number,
    required: true,
    min: 2020,
    max: 2030
  }
}, {
  timestamps: true,
  collection: 'salary'
});

// Compound index to prevent duplicate salary records for same employee/month/year
salarySchema.index({ employee_id: 1, month: 1, year: 1 }, { unique: true });

// Index for better query performance
salarySchema.index({ payment_status: 1 });
salarySchema.index({ month: 1, year: 1 });

// Virtual populate for employee information
salarySchema.virtual('employee', {
  ref: 'Employee',
  localField: 'employee_id',
  foreignField: '_id',
  justOne: true
});

// Ensure virtual fields are serialized
salarySchema.set('toJSON', { virtuals: true });

const Salary = mongoose.model('Salary', salarySchema);

export default Salary;
