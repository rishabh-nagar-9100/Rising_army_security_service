import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { employeesAPI, sitesAPI } from '../services/api';
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Phone, 
  MapPin, 
  AlertCircle,
  X,
  Eye,
  Mail,
  Calendar,
  Clock,
  Shield,
  Building,
  User,
  FileText,
  BarChart3,
  ArrowLeft,
  Camera,
  UserCheck,
  Heart,
  Award,
  Briefcase,
  Home,
  CreditCard,
  CheckCircle,
  AlertTriangle,
  Filter
} from 'lucide-react';

const Employees = () => {
  const { isAdmin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [sites, setSites] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [detailedEmployee, setDetailedEmployee] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSite, setFilterSite] = useState('all');
  
  const [formData, setFormData] = useState({
    // Basic Information
    name: '',
    role: '',
    photo: '',
    
    // Contact Information  
    phone_number: '',
    email: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India'
    },
    
    // Personal Information
    date_of_birth: '',
    gender: '',
    marital_status: 'single',
    blood_group: '',
    
    // Government Documents
    aadhar_number: '',
    pan_number: '',
    
    // Family Details
    father_name: '',
    mother_name: '',
    spouse_name: '',
    children: [],
    emergency_contact: {
      name: '',
      relationship: '',
      phone: ''
    },
    
    // Employment Details
    join_date: '',
    years_of_experience: 0,
    previous_experience: '',
    salary_details: {
      basic_salary: 0,
      hra: 0,
      allowances: 0,
      total_salary: 0
    },
    
    // Government Benefits
    esi_number: '',
    esi_applicable: false,
    pf_number: '',
    pf_applicable: false,
    uan_number: '',
    
    // Work Details
    shift_timings: {
      start_time: '09:00',
      end_time: '18:00'
    },
    site_id: '',
    reporting_manager: '',
    
    // Status and Notes
    status: 'active',
    notes: ''
  });

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const relationships = ['Father', 'Mother', 'Spouse', 'Brother', 'Sister', 'Friend', 'Other'];

  useEffect(() => {
    fetchData();
  }, [filterStatus, filterSite]);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchEmployees(),
        fetchSites(),
        fetchStats()
      ]);
    } catch (error) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeesAPI.getAll();
      if (response.success) {
        setEmployees(response.employees);
      }
    } catch (error) {
      console.error('Fetch employees error:', error);
      setError('Failed to load employees.');
    }
  };

  const fetchSites = async () => {
    try {
      const response = await sitesAPI.getAll();
      if (response.success) {
        setSites(response.sites);
      }
    } catch (error) {
      console.error('Fetch sites error:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await employeesAPI.getStats();
      if (response.success) {
        setStats(response.stats);
      }
    } catch (error) {
      console.error('Fetch stats error:', error);
    }
  };

  const fetchEmployeeDetails = async (employeeId) => {
    try {
      const response = await employeesAPI.getById(employeeId);
      if (response.success) {
        setDetailedEmployee(response.employee);
      }
    } catch (error) {
      console.error('Fetch employee details error:', error);
      setError('Failed to load employee details.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let response;
      if (editingEmployee) {
        response = await employeesAPI.update(editingEmployee.id, formData);
      } else {
        response = await employeesAPI.create(formData);
      }
      
      if (response.success) {
        fetchData();
        closeModal();
        alert(editingEmployee ? 'Employee updated successfully!' : 'Employee created successfully!');
      } else {
        setError(response.message);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to archive ${name}? This will preserve all data but mark the employee as terminated.`)) {
      try {
        const response = await employeesAPI.delete(id);
        if (response.success) {
          fetchData();
          alert('Employee archived successfully!');
        } else {
          setError(response.message);
        }
      } catch (error) {
        setError(error.response?.data?.message || 'Archive failed.');
      }
    }
  };

  const openModal = (employee = null) => {
    setEditingEmployee(employee);
    if (employee) {
      setFormData({
        name: employee.name || '',
        role: employee.role || '',
        photo: employee.photo || '',
        phone_number: employee.phone_number || '',
        email: employee.email || '',
        address: employee.address || {
          street: '',
          city: '',
          state: '',
          pincode: '',
          country: 'India'
        },
        date_of_birth: employee.date_of_birth ? employee.date_of_birth.split('T')[0] : '',
        gender: employee.gender || '',
        marital_status: employee.marital_status || 'single',
        blood_group: employee.blood_group || '',
        aadhar_number: employee.aadhar_number || '',
        pan_number: employee.pan_number || '',
        father_name: employee.father_name || '',
        mother_name: employee.mother_name || '',
        spouse_name: employee.spouse_name || '',
        children: employee.children || [],
        emergency_contact: employee.emergency_contact || {
          name: '',
          relationship: '',
          phone: ''
        },
        join_date: employee.join_date ? employee.join_date.split('T')[0] : '',
        years_of_experience: employee.years_of_experience || 0,
        previous_experience: employee.previous_experience || '',
        salary_details: employee.salary_details || {
          basic_salary: 0,
          hra: 0,
          allowances: 0,
          total_salary: 0
        },
        esi_number: employee.esi_number || '',
        esi_applicable: employee.esi_applicable || false,
        pf_number: employee.pf_number || '',
        pf_applicable: employee.pf_applicable || false,
        uan_number: employee.uan_number || '',
        shift_timings: employee.shift_timings || {
          start_time: '09:00',
          end_time: '18:00'
        },
        site_id: employee.site_id || '',
        reporting_manager: employee.reporting_manager || '',
        status: employee.status || 'active',
        notes: employee.notes || ''
      });
    } else {
      setFormData({
        name: '',
        role: '',
        photo: '',
        phone_number: '',
        email: '',
        address: {
          street: '',
          city: '',
          state: '',
          pincode: '',
          country: 'India'
        },
        date_of_birth: '',
        gender: '',
        marital_status: 'single',
        blood_group: '',
        aadhar_number: '',
        pan_number: '',
        father_name: '',
        mother_name: '',
        spouse_name: '',
        children: [],
        emergency_contact: {
          name: '',
          relationship: '',
          phone: ''
        },
        join_date: new Date().toISOString().split('T')[0],
        years_of_experience: 0,
        previous_experience: '',
        salary_details: {
          basic_salary: 0,
          hra: 0,
          allowances: 0,
          total_salary: 0
        },
        esi_number: '',
        esi_applicable: false,
        pf_number: '',
        pf_applicable: false,
        uan_number: '',
        shift_timings: {
          start_time: '09:00',
          end_time: '18:00'
        },
        site_id: '',
        reporting_manager: '',
        status: 'active',
        notes: ''
      });
    }
    setShowModal(true);
    setError('');
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
    setError('');
  };

  const openDetailModal = async (employee) => {
    setSelectedEmployee(employee);
    setShowDetailModal(true);
    await fetchEmployeeDetails(employee.id);
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedEmployee(null);
    setDetailedEmployee(null);
  };

  const addChild = () => {
    setFormData({
      ...formData,
      children: [...formData.children, { name: '', age: '', gender: '' }]
    });
  };

  const removeChild = (index) => {
    const newChildren = formData.children.filter((_, i) => i !== index);
    setFormData({ ...formData, children: newChildren });
  };

  const updateChild = (index, field, value) => {
    const newChildren = formData.children.map((child, i) => 
      i === index ? { ...child, [field]: value } : child
    );
    setFormData({ ...formData, children: newChildren });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-yellow-600 bg-yellow-100';
      case 'terminated': return 'text-red-600 bg-red-100';
      case 'suspended': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.employee_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (employee.site_name && employee.site_name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = filterStatus === 'all' || employee.status === filterStatus;
    const matchesSite = filterSite === 'all' || employee.site_id === filterSite;
    
    return matchesSearch && matchesStatus && matchesSite;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employee Management</h1>
          <p className="text-gray-600 mt-1">Comprehensive employee profiles and records</p>
        </div>
        
        {isAdmin() && (
          <button 
            onClick={() => openModal()}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Employee</span>
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Employees</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_employees}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats.active_employees}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Inactive</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.inactive_employees}</p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Terminated</p>
                <p className="text-2xl font-bold text-red-600">{stats.terminated_employees}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <X className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
          <button 
            onClick={() => setError('')}
            className="text-red-600 hover:text-red-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filters and Search */}
      <div className="card p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 form-input"
            />
          </div>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="form-input"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="terminated">Terminated</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={filterSite}
            onChange={(e) => setFilterSite(e.target.value)}
            className="form-input"
          >
            <option value="all">All Sites</option>
            {sites.map(site => (
              <option key={site.id} value={site.id}>{site.site_name}</option>
            ))}
          </select>

          <button
            onClick={() => {
              setSearchTerm('');
              setFilterStatus('all');
              setFilterSite('all');
            }}
            className="btn-secondary flex items-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Clear Filters</span>
          </button>
        </div>
      </div>

      {/* Employees Grid */}
      {filteredEmployees.length === 0 ? (
        <div className="card p-8 text-center text-gray-500">
          <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No employees found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEmployees.map((employee) => (
            <div 
              key={employee.id} 
              className="card p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => openDetailModal(employee)}
            >
              {/* Employee Photo */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {employee.photo ? (
                    <img
                      src={employee.photo}
                      alt={employee.name}
                      className="w-12 h-12 rounded-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                  <div className="hidden w-12 h-12 rounded-full bg-gray-200 items-center justify-center">
                    <User className="h-6 w-6 text-gray-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {employee.name}
                    </h3>
                    <p className="text-sm text-gray-600">{employee.employee_id}</p>
                    <p className="text-sm text-gray-600">{employee.role}</p>
                  </div>
                </div>
                
                <div className="flex flex-col items-end space-y-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(employee.status)}`}>
                    {employee.status}
                  </span>
                  
                  {isAdmin() && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(employee);
                      }}
                      className="text-blue-600 hover:text-blue-900 p-1"
                      title="Edit Employee"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{employee.phone_number}</span>
                </div>
                
                {employee.email && (
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{employee.email}</span>
                  </div>
                )}
                
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    {employee.site_name || 'Unassigned'}
                  </span>
                </div>
                
                {employee.join_date && (
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      Joined: {new Date(employee.join_date).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                )}
                
                {employee.age && (
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-sm text-gray-500">Age: {employee.age}</span>
                    {employee.service_duration && (
                      <span className="text-sm text-gray-500">
                        Service: {employee.service_duration.years}y {employee.service_duration.months}m
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-8">
              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Basic Information</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="form-input"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Role *
                    </label>
                    <input
                      type="text"
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                      className="form-input"
                      placeholder="e.g., Security Guard, Supervisor"
                      required
                    />
                  </div>
                  
                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Photo URL
                    </label>
                    <input
                      type="url"
                      value={formData.photo}
                      onChange={(e) => setFormData({...formData, photo: e.target.value})}
                      className="form-input"
                      placeholder="https://example.com/photo.jpg"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Phone className="h-5 w-5" />
                  <span>Contact Information</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.phone_number}
                      onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                      className="form-input"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={formData.address.street}
                      onChange={(e) => setFormData({
                        ...formData, 
                        address: {...formData.address, street: e.target.value}
                      })}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={formData.address.city}
                      onChange={(e) => setFormData({
                        ...formData, 
                        address: {...formData.address, city: e.target.value}
                      })}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={formData.address.state}
                      onChange={(e) => setFormData({
                        ...formData, 
                        address: {...formData.address, state: e.target.value}
                      })}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pincode
                    </label>
                    <input
                      type="text"
                      value={formData.address.pincode}
                      onChange={(e) => setFormData({
                        ...formData, 
                        address: {...formData.address, pincode: e.target.value}
                      })}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Heart className="h-5 w-5" />
                  <span>Personal Information</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={formData.date_of_birth}
                      onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value})}
                      className="form-input"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Blood Group
                    </label>
                    <select
                      value={formData.blood_group}
                      onChange={(e) => setFormData({...formData, blood_group: e.target.value})}
                      className="form-input"
                    >
                      <option value="">Select Blood Group</option>
                      {bloodGroups.map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Marital Status
                    </label>
                    <select
                      value={formData.marital_status}
                      onChange={(e) => setFormData({...formData, marital_status: e.target.value})}
                      className="form-input"
                    >
                      <option value="single">Single</option>
                      <option value="married">Married</option>
                      <option value="divorced">Divorced</option>
                      <option value="widowed">Widowed</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Aadhar Number
                    </label>
                    <input
                      type="text"
                      value={formData.aadhar_number}
                      onChange={(e) => setFormData({...formData, aadhar_number: e.target.value})}
                      className="form-input"
                      maxLength="12"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      PAN Number
                    </label>
                    <input
                      type="text"
                      value={formData.pan_number}
                      onChange={(e) => setFormData({...formData, pan_number: e.target.value.toUpperCase()})}
                      className="form-input"
                      maxLength="10"
                    />
                  </div>
                </div>
              </div>

              {/* Family Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Home className="h-5 w-5" />
                  <span>Family Details</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Father's Name
                    </label>
                    <input
                      type="text"
                      value={formData.father_name}
                      onChange={(e) => setFormData({...formData, father_name: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mother's Name
                    </label>
                    <input
                      type="text"
                      value={formData.mother_name}
                      onChange={(e) => setFormData({...formData, mother_name: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  {formData.marital_status === 'married' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Spouse's Name
                      </label>
                      <input
                        type="text"
                        value={formData.spouse_name}
                        onChange={(e) => setFormData({...formData, spouse_name: e.target.value})}
                        className="form-input"
                      />
                    </div>
                  )}
                </div>
                
                {/* Emergency Contact */}
                <div className="mt-4">
                  <h4 className="text-md font-semibold text-gray-800 mb-2">Emergency Contact</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Contact Name
                      </label>
                      <input
                        type="text"
                        value={formData.emergency_contact.name}
                        onChange={(e) => setFormData({
                          ...formData,
                          emergency_contact: {...formData.emergency_contact, name: e.target.value}
                        })}
                        className="form-input"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Relationship
                      </label>
                      <select
                        value={formData.emergency_contact.relationship}
                        onChange={(e) => setFormData({
                          ...formData,
                          emergency_contact: {...formData.emergency_contact, relationship: e.target.value}
                        })}
                        className="form-input"
                      >
                        <option value="">Select Relationship</option>
                        {relationships.map(rel => (
                          <option key={rel} value={rel}>{rel}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={formData.emergency_contact.phone}
                        onChange={(e) => setFormData({
                          ...formData,
                          emergency_contact: {...formData.emergency_contact, phone: e.target.value}
                        })}
                        className="form-input"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Employment Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Briefcase className="h-5 w-5" />
                  <span>Employment Details</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Join Date
                    </label>
                    <input
                      type="date"
                      value={formData.join_date}
                      onChange={(e) => setFormData({...formData, join_date: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.years_of_experience}
                      onChange={(e) => setFormData({...formData, years_of_experience: parseInt(e.target.value) || 0})}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Site Assignment
                    </label>
                    <select
                      value={formData.site_id}
                      onChange={(e) => setFormData({...formData, site_id: e.target.value})}
                      className="form-input"
                    >
                      <option value="">Select a site</option>
                      {sites.map(site => (
                        <option key={site.id} value={site.id}>
                          {site.site_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Shift Start Time
                    </label>
                    <input
                      type="time"
                      value={formData.shift_timings.start_time}
                      onChange={(e) => setFormData({
                        ...formData,
                        shift_timings: {...formData.shift_timings, start_time: e.target.value}
                      })}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Shift End Time
                    </label>
                    <input
                      type="time"
                      value={formData.shift_timings.end_time}
                      onChange={(e) => setFormData({
                        ...formData,
                        shift_timings: {...formData.shift_timings, end_time: e.target.value}
                      })}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="form-input"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Previous Experience
                    </label>
                    <textarea
                      value={formData.previous_experience}
                      onChange={(e) => setFormData({...formData, previous_experience: e.target.value})}
                      className="form-input"
                      rows={3}
                      placeholder="Previous work experience details..."
                    />
                  </div>
                </div>
              </div>

              {/* Government Benefits */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <CreditCard className="h-5 w-5" />
                  <span>Government Benefits</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="checkbox"
                        checked={formData.pf_applicable}
                        onChange={(e) => setFormData({...formData, pf_applicable: e.target.checked})}
                        className="rounded border-gray-300 text-blue-600"
                      />
                      <label className="text-sm font-medium text-gray-700">
                        PF Applicable
                      </label>
                    </div>
                    <input
                      type="text"
                      value={formData.pf_number}
                      onChange={(e) => setFormData({...formData, pf_number: e.target.value})}
                      className="form-input"
                      placeholder="PF Number"
                      disabled={!formData.pf_applicable}
                    />
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="checkbox"
                        checked={formData.esi_applicable}
                        onChange={(e) => setFormData({...formData, esi_applicable: e.target.checked})}
                        className="rounded border-gray-300 text-blue-600"
                      />
                      <label className="text-sm font-medium text-gray-700">
                        ESI Applicable
                      </label>
                    </div>
                    <input
                      type="text"
                      value={formData.esi_number}
                      onChange={(e) => setFormData({...formData, esi_number: e.target.value})}
                      className="form-input"
                      placeholder="ESI Number"
                      disabled={!formData.esi_applicable}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      UAN Number
                    </label>
                    <input
                      type="text"
                      value={formData.uan_number}
                      onChange={(e) => setFormData({...formData, uan_number: e.target.value})}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Additional Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="form-input"
                  rows={4}
                  placeholder="Any additional notes about the employee..."
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 border-t">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingEmployee ? 'Update' : 'Add'} Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Detail Modal */}
      {showDetailModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <button
                  onClick={closeDetailModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="flex items-center space-x-3">
                  {selectedEmployee.photo ? (
                    <img
                      src={selectedEmployee.photo}
                      alt={selectedEmployee.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {selectedEmployee.name}
                    </h2>
                    <p className="text-sm text-gray-600">{selectedEmployee.employee_id}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(selectedEmployee.status)}`}>
                  {selectedEmployee.status}
                </span>
              </div>
              <button
                onClick={closeDetailModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {detailedEmployee ? (
              <div className="p-6 space-y-6">
                {/* Employee Photo */}
                {detailedEmployee.photo && (
                  <div className="text-center">
                    <img
                      src={detailedEmployee.photo}
                      alt={detailedEmployee.name}
                      className="w-32 h-32 rounded-full object-cover mx-auto"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="card p-4">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Age</p>
                        <p className="text-2xl font-bold text-gray-900">{detailedEmployee.age || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="card p-4">
                    <div className="flex items-center space-x-2">
                      <Award className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Service</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {detailedEmployee.service_duration ? 
                            `${detailedEmployee.service_duration.years}y ${detailedEmployee.service_duration.months}m` : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="card p-4">
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-5 w-5 text-yellow-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Site</p>
                        <p className="text-sm font-bold text-gray-900">
                          {detailedEmployee.site?.site_name || 'Unassigned'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="card p-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Shift</p>
                        <p className="text-sm font-bold text-gray-900">
                          {detailedEmployee.shift_timings?.start_time} - {detailedEmployee.shift_timings?.end_time}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Information Tabs */}
                <div className="space-y-6">
                  {/* Personal Information */}
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <User className="h-5 w-5" />
                      <span>Personal Information</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Date of Birth</p>
                          <p className="text-sm text-gray-600">
                            {detailedEmployee.date_of_birth ? 
                              new Date(detailedEmployee.date_of_birth).toLocaleDateString('en-IN') : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Gender</p>
                          <p className="text-sm text-gray-600 capitalize">{detailedEmployee.gender || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Blood Group</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.blood_group || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Marital Status</p>
                          <p className="text-sm text-gray-600 capitalize">{detailedEmployee.marital_status || 'N/A'}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Aadhar Number</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.aadhar_number || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">PAN Number</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.pan_number || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Phone Number</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.phone_number}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Email</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.email || 'N/A'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Address */}
                    {detailedEmployee.address && (
                      <div className="mt-6">
                        <p className="text-sm font-medium text-gray-700 mb-2">Address</p>
                        <p className="text-sm text-gray-600">
                          {[
                            detailedEmployee.address.street,
                            detailedEmployee.address.city,
                            detailedEmployee.address.state,
                            detailedEmployee.address.pincode
                          ].filter(Boolean).join(', ')}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Family Information */}
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <Home className="h-5 w-5" />
                      <span>Family Information</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Father's Name</p>
                        <p className="text-sm text-gray-600">{detailedEmployee.father_name || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Mother's Name</p>
                        <p className="text-sm text-gray-600">{detailedEmployee.mother_name || 'N/A'}</p>
                      </div>
                      {detailedEmployee.spouse_name && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">Spouse's Name</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.spouse_name}</p>
                        </div>
                      )}
                    </div>

                    {/* Emergency Contact */}
                    {detailedEmployee.emergency_contact && detailedEmployee.emergency_contact.name && (
                      <div className="mt-6">
                        <h4 className="text-md font-semibold text-gray-800 mb-3">Emergency Contact</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-700">Name</p>
                            <p className="text-sm text-gray-600">{detailedEmployee.emergency_contact.name}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">Relationship</p>
                            <p className="text-sm text-gray-600">{detailedEmployee.emergency_contact.relationship}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">Phone</p>
                            <p className="text-sm text-gray-600">{detailedEmployee.emergency_contact.phone}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Employment Information */}
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <Briefcase className="h-5 w-5" />
                      <span>Employment Information</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Employee ID</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.employee_id}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Role</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.role}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Join Date</p>
                          <p className="text-sm text-gray-600">
                            {detailedEmployee.join_date ? 
                              new Date(detailedEmployee.join_date).toLocaleDateString('en-IN') : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Years of Experience</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.years_of_experience} years</p>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Current Site</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.site?.site_name || 'Unassigned'}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Shift Timings</p>
                          <p className="text-sm text-gray-600">
                            {detailedEmployee.shift_timings?.start_time} - {detailedEmployee.shift_timings?.end_time}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">PF Number</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.pf_number || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">ESI Number</p>
                          <p className="text-sm text-gray-600">{detailedEmployee.esi_number || 'N/A'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Previous Experience */}
                    {detailedEmployee.previous_experience && (
                      <div className="mt-6">
                        <p className="text-sm font-medium text-gray-700 mb-2">Previous Experience</p>
                        <p className="text-sm text-gray-600 whitespace-pre-wrap">{detailedEmployee.previous_experience}</p>
                      </div>
                    )}
                  </div>

                  {/* Attendance Summary */}
                  {detailedEmployee.attendance_stats && detailedEmployee.attendance_stats.length > 0 && (
                    <div className="card p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5" />
                        <span>Attendance Summary (Last 30 Days)</span>
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {detailedEmployee.attendance_stats.map((stat, index) => (
                          <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                            <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                            <p className="text-sm text-gray-600 capitalize">{stat._id.replace('_', ' ')}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {detailedEmployee.notes && (
                    <div className="card p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                        <FileText className="h-5 w-5" />
                        <span>Notes</span>
                      </h3>
                      <p className="text-sm text-gray-600 whitespace-pre-wrap">{detailedEmployee.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading employee details...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
