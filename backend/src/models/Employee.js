import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  employee_id: {
    type: String,
    unique: true,
    trim: true
  },
  role: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  photo: {
    type: String,
    trim: true
  },
  
  // Contact Information
  phone_number: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 100
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: { type: String, default: 'India' }
  },
  
  // Personal Information
  date_of_birth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other']
  },
  marital_status: {
    type: String,
    enum: ['single', 'married', 'divorced', 'widowed'],
    default: 'single'
  },
  blood_group: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  
  // Government Documents
  aadhar_number: {
    type: String,
    trim: true,
    maxlength: 12
  },
  pan_number: {
    type: String,
    trim: true,
    uppercase: true,
    maxlength: 10
  },
  
  // Family Details
  father_name: {
    type: String,
    trim: true,
    maxlength: 100
  },
  mother_name: {
    type: String,
    trim: true,
    maxlength: 100
  },
  spouse_name: {
    type: String,
    trim: true,
    maxlength: 100
  },
  children: [{
    name: String,
    age: Number,
    gender: String
  }],
  emergency_contact: {
    name: String,
    relationship: String,
    phone: String
  },
  
  // Employment Details
  join_date: {
    type: Date,
    default: Date.now
  },
  years_of_experience: {
    type: Number,
    default: 0
  },
  previous_experience: {
    type: String,
    trim: true
  },
  salary_details: {
    basic_salary: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    total_salary: { type: Number, default: 0 }
  },
  
  // Government Benefits
  esi_number: {
    type: String,
    trim: true
  },
  esi_applicable: {
    type: Boolean,
    default: false
  },
  pf_number: {
    type: String,
    trim: true
  },
  pf_applicable: {
    type: Boolean,
    default: false
  },
  uan_number: {
    type: String,
    trim: true
  },
  
  // Work Details
  shift_timings: {
    start_time: { type: String, default: '09:00' },
    end_time: { type: String, default: '18:00' }
  },
  site_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Site',
    default: null
  },
  reporting_manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null
  },
  
  // Status and Notes
  status: {
    type: String,
    enum: ['active', 'inactive', 'terminated', 'suspended'],
    default: 'active'
  },
  termination_date: {
    type: Date
  },
  termination_reason: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  collection: 'employees'
});

// Pre-save middleware to generate employee ID
employeeSchema.pre('save', async function() {
  if (!this.employee_id) {
    const count = await mongoose.model('Employee').countDocuments();
    this.employee_id = `EMP${String(count + 1).padStart(4, '0')}`;
  }
});

// Virtual for full name with employee ID
employeeSchema.virtual('display_name').get(function() {
  return `${this.name} (${this.employee_id})`;
});

// Virtual for age calculation
employeeSchema.virtual('age').get(function() {
  if (!this.date_of_birth) return null;
  const today = new Date();
  const birthDate = new Date(this.date_of_birth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Virtual for service duration
employeeSchema.virtual('service_duration').get(function() {
  if (!this.join_date) return null;
  const today = new Date();
  const joinDate = new Date(this.join_date);
  const diffTime = Math.abs(today - joinDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  return { years, months, days: diffDays };
});

// Index for better query performance
employeeSchema.index({ status: 1 });
employeeSchema.index({ site_id: 1 });
employeeSchema.index({ employee_id: 1 });
employeeSchema.index({ aadhar_number: 1 });
employeeSchema.index({ join_date: 1 });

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
