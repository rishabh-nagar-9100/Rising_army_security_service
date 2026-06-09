import mongoose from 'mongoose';

const salarySchema = new mongoose.Schema({
  employee_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  
  // Basic Salary Components
  basic_salary: {
    type: Number,
    required: true,
    min: 0
  },
  overtime_hours: {
    type: Number,
    default: 0,
    min: 0
  },
  overtime_rate: {
    type: Number,
    default: 0,
    min: 0
  },
  overtime_amount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Allowances
  dress_allowance: {
    type: Number,
    default: 0,
    min: 0
  },
  travel_allowance: {
    type: Number,
    default: 0,
    min: 0
  },
  special_allowance: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Statutory Deductions
  pf_deduction: {
    type: Number,
    default: 0,
    min: 0
  },
  esi_deduction: {
    type: Number,
    default: 0,
    min: 0
  },
  tax_deduction: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Other Deductions
  advance_deduction: {
    type: Number,
    default: 0,
    min: 0
  },
  loan_deduction: {
    type: Number,
    default: 0,
    min: 0
  },
  other_deductions: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Calculated Fields
  gross_salary: {
    type: Number,
    required: true,
    min: 0
  },
  total_deductions: {
    type: Number,
    required: true,
    min: 0
  },
  net_salary: {
    type: Number,
    required: true,
    min: 0
  },
  
  // Payment Information
  payment_status: {
    type: String,
    enum: ['pending', 'partial', 'paid'],
    default: 'pending'
  },
  payment_type: {
    type: String,
    enum: ['cash', 'bank_transfer', 'cheque', 'upi'],
    default: 'bank_transfer'
  },
  paid_amount: {
    type: Number,
    default: 0,
    min: 0
  },
  balance_amount: {
    type: Number,
    default: 0,
    min: 0
  },
  payment_date: {
    type: Date,
    default: null
  },
  payment_reference: {
    type: String,
    default: ''
  },
  
  // Period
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
  },
  
  // Additional Information
  remarks: {
    type: String,
    default: ''
  },
  working_days: {
    type: Number,
    default: 30,
    min: 1,
    max: 31
  },
  present_days: {
    type: Number,
    default: 30,
    min: 0,
    max: 31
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
salarySchema.index({ payment_type: 1 });

// Pre-save middleware to calculate totals
salarySchema.pre('save', function() {
  // Calculate overtime amount
  this.overtime_amount = this.overtime_hours * this.overtime_rate;
  
  // Calculate gross salary
  this.gross_salary = this.basic_salary + this.overtime_amount + 
                     this.dress_allowance + this.travel_allowance + this.special_allowance;
  
  // Calculate total deductions
  this.total_deductions = this.pf_deduction + this.esi_deduction + this.tax_deduction + 
                         this.advance_deduction + this.loan_deduction + this.other_deductions;
  
  // Calculate net salary
  this.net_salary = this.gross_salary - this.total_deductions;
  
  // Calculate balance amount
  this.balance_amount = this.net_salary - this.paid_amount;
  
  // Update payment status based on paid amount
  if (this.paid_amount === 0) {
    this.payment_status = 'pending';
  } else if (this.paid_amount >= this.net_salary) {
    this.payment_status = 'paid';
    this.balance_amount = 0;
  } else {
    this.payment_status = 'partial';
  }
});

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
