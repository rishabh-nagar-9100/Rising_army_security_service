import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { sitesAPI } from '../services/api';
import { 
  MapPin, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Users, 
  AlertCircle,
  X,
  Eye,
  Phone,
  Mail,
  Calendar,
  Clock,
  Shield,
  Building,
  DollarSign,
  Camera,
  UserCheck,
  BarChart3,
  ArrowLeft,
  Star,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

const Sites = () => {
  const { isAdmin } = useAuth();
  const [sites, setSites] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [detailedSite, setDetailedSite] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  
  const [formData, setFormData] = useState({
    site_name: '',
    location: '',
    description: '',
    photo: '',
    contact_person: '',
    contact_number: '',
    email: '',
    address: '',
    site_type: 'commercial',
    working_hours: {
      start_time: '09:00',
      end_time: '18:00'
    },
    shift_pattern: 'single',
    required_guards: 1,
    security_features: [],
    client_name: '',
    contract_start_date: '',
    contract_end_date: '',
    monthly_rate: 0,
    status: 'active',
    notes: ''
  });

  const siteTypes = [
    { value: 'residential', label: 'Residential', icon: '🏠' },
    { value: 'commercial', label: 'Commercial', icon: '🏢' },
    { value: 'industrial', label: 'Industrial', icon: '🏭' },
    { value: 'government', label: 'Government', icon: '🏛️' },
    { value: 'educational', label: 'Educational', icon: '🏫' },
    { value: 'healthcare', label: 'Healthcare', icon: '🏥' },
    { value: 'retail', label: 'Retail', icon: '🛍️' },
    { value: 'other', label: 'Other', icon: '📍' }
  ];

  const securityFeatures = [
    { value: 'cctv', label: 'CCTV Monitoring' },
    { value: 'access_control', label: 'Access Control' },
    { value: 'alarm_system', label: 'Alarm System' },
    { value: 'fire_safety', label: 'Fire Safety' },
    { value: 'patrol', label: 'Security Patrol' },
    { value: 'vehicle_check', label: 'Vehicle Checking' },
    { value: 'visitor_management', label: 'Visitor Management' },
    { value: 'other', label: 'Other' }
  ];

  const shiftPatterns = [
    { value: 'single', label: 'Single Shift (8 hours)' },
    { value: 'double', label: 'Double Shift (12 hours)' },
    { value: 'triple', label: 'Triple Shift (8 hours each)' },
    { value: '24x7', label: '24x7 Coverage' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchSites(),
        fetchStats()
      ]);
    } catch (error) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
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
      setError('Failed to load sites.');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await sitesAPI.getStats();
      if (response.success) {
        setStats(response.stats);
      }
    } catch (error) {
      console.error('Fetch stats error:', error);
    }
  };

  const fetchSiteDetails = async (siteId) => {
    try {
      const response = await sitesAPI.getById(siteId);
      if (response.success) {
        setDetailedSite(response.site);
      }
    } catch (error) {
      console.error('Fetch site details error:', error);
      setError('Failed to load site details.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let response;
      if (editingSite) {
        response = await sitesAPI.update(editingSite.id, formData);
      } else {
        response = await sitesAPI.create(formData);
      }
      
      if (response.success) {
        fetchData();
        closeModal();
        alert(editingSite ? 'Site updated successfully!' : 'Site created successfully!');
      } else {
        setError(response.message);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, siteName) => {
    if (window.confirm(`Are you sure you want to delete "${siteName}"?`)) {
      try {
        const response = await sitesAPI.delete(id);
        if (response.success) {
          fetchData();
          alert('Site deleted successfully!');
        } else {
          setError(response.message);
        }
      } catch (error) {
        setError(error.response?.data?.message || 'Delete failed.');
      }
    }
  };

  const openModal = (site = null) => {
    setEditingSite(site);
    setFormData(site ? {
      site_name: site.site_name,
      location: site.location,
      description: site.description || '',
      photo: site.photo || '',
      contact_person: site.contact_person || '',
      contact_number: site.contact_number || '',
      email: site.email || '',
      address: site.address || '',
      site_type: site.site_type || 'commercial',
      working_hours: site.working_hours || { start_time: '09:00', end_time: '18:00' },
      shift_pattern: site.shift_pattern || 'single',
      required_guards: site.required_guards || 1,
      security_features: site.security_features || [],
      client_name: site.client_name || '',
      contract_start_date: site.contract_start_date ? site.contract_start_date.split('T')[0] : '',
      contract_end_date: site.contract_end_date ? site.contract_end_date.split('T')[0] : '',
      monthly_rate: site.monthly_rate || 0,
      status: site.status || 'active',
      notes: site.notes || ''
    } : {
      site_name: '',
      location: '',
      description: '',
      photo: '',
      contact_person: '',
      contact_number: '',
      email: '',
      address: '',
      site_type: 'commercial',
      working_hours: { start_time: '09:00', end_time: '18:00' },
      shift_pattern: 'single',
      required_guards: 1,
      security_features: [],
      client_name: '',
      contract_start_date: '',
      contract_end_date: '',
      monthly_rate: 0,
      status: 'active',
      notes: ''
    });
    setShowModal(true);
    setError('');
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSite(null);
    setError('');
  };

  const openDetailModal = async (site) => {
    setSelectedSite(site);
    setShowDetailModal(true);
    await fetchSiteDetails(site.id);
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedSite(null);
    setDetailedSite(null);
  };

  const handleSecurityFeatureChange = (feature) => {
    const updatedFeatures = formData.security_features.includes(feature)
      ? formData.security_features.filter(f => f !== feature)
      : [...formData.security_features, feature];
    
    setFormData({ ...formData, security_features: updatedFeatures });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-gray-600 bg-gray-100';
      case 'suspended': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getGuardCoverageStatus = (current, required) => {
    const percentage = required > 0 ? (current / required) * 100 : 0;
    if (percentage >= 100) return { color: 'text-green-600', icon: CheckCircle };
    if (percentage >= 75) return { color: 'text-yellow-600', icon: AlertTriangle };
    return { color: 'text-red-600', icon: AlertTriangle };
  };

  const filteredSites = sites.filter(site => {
    const matchesSearch = site.site_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         site.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         site.client_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || site.status === filterStatus;
    const matchesType = filterType === 'all' || site.site_type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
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
          <h1 className="text-2xl font-bold text-gray-900">Security Sites</h1>
          <p className="text-gray-600 mt-1">Manage security deployment locations</p>
        </div>
        
        {isAdmin() && (
          <button 
            onClick={() => openModal()}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Site</span>
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sites</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_sites}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Building className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Sites</p>
                <p className="text-2xl font-bold text-green-600">{stats.active_sites}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Guards</p>
                <p className="text-2xl font-bold text-blue-600">{stats.total_guards}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                <p className="text-2xl font-bold text-green-600">₹{stats.total_monthly_revenue?.toLocaleString()}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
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
              placeholder="Search sites..."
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
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="form-input"
          >
            <option value="all">All Types</option>
            {siteTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>

          <button
            onClick={() => {
              setSearchTerm('');
              setFilterStatus('all');
              setFilterType('all');
            }}
            className="btn-secondary"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Sites Grid */}
      {filteredSites.length === 0 ? (
        <div className="card p-8 text-center text-gray-500">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No sites found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSites.map((site) => {
            const guardCoverage = getGuardCoverageStatus(site.guard_count || 0, site.required_guards || 1);
            const CoverageIcon = guardCoverage.icon;
            
            return (
              <div key={site.id} className="card p-6 hover:shadow-lg transition-shadow">
                {/* Site Photo */}
                {site.photo && (
                  <div className="mb-4 -mx-6 -mt-6">
                    <img
                      src={site.photo}
                      alt={site.site_name}
                      className="w-full h-40 object-cover rounded-t-lg"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="text-2xl">
                      {siteTypes.find(t => t.value === site.site_type)?.icon || '📍'}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {site.site_name}
                      </h3>
                      {site.client_name && (
                        <p className="text-sm text-gray-600">Client: {site.client_name}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(site.status)}`}>
                      {site.status}
                    </span>
                    
                    {isAdmin() && (
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => openDetailModal(site)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openModal(site)}
                          className="text-green-600 hover:text-green-900 p-1"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-600">{site.location}</span>
                  </div>
                  
                  {site.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {site.description}
                    </p>
                  )}
                  
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        {site.employee_count || 0} employees
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        {site.guard_count || 0}/{site.required_guards || 1} guards
                      </span>
                      <CoverageIcon className={`h-3 w-3 ${guardCoverage.color}`} />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 text-xs text-gray-400">
                    <span>{siteTypes.find(t => t.value === site.site_type)?.label || 'Other'}</span>
                    <span>{new Date(site.created_at).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Site Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingSite ? 'Edit Site' : 'Add New Site'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Site Name *
                    </label>
                    <input
                      type="text"
                      value={formData.site_name}
                      onChange={(e) => setFormData({...formData, site_name: e.target.value})}
                      className="form-input"
                      placeholder="e.g., Corporate Office Complex"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Site Type
                    </label>
                    <select
                      value={formData.site_type}
                      onChange={(e) => setFormData({...formData, site_type: e.target.value})}
                      className="form-input"
                    >
                      {siteTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.icon} {type.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="form-input"
                      placeholder="e.g., Sector 14, Gurgaon"
                      required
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
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Complete Address
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="form-input"
                      placeholder="Complete address with pincode"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Site Photo URL
                    </label>
                    <input
                      type="url"
                      value={formData.photo}
                      onChange={(e) => setFormData({...formData, photo: e.target.value})}
                      className="form-input"
                      placeholder="https://example.com/site-photo.jpg"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="form-input"
                      rows={3}
                      placeholder="Additional details about the site..."
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Person
                    </label>
                    <input
                      type="text"
                      value={formData.contact_person}
                      onChange={(e) => setFormData({...formData, contact_person: e.target.value})}
                      className="form-input"
                      placeholder="Site manager or contact person"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Number
                    </label>
                    <input
                      type="tel"
                      value={formData.contact_number}
                      onChange={(e) => setFormData({...formData, contact_number: e.target.value})}
                      className="form-input"
                      placeholder="+91 9876543210"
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
                      placeholder="site@example.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Client Name
                    </label>
                    <input
                      type="text"
                      value={formData.client_name}
                      onChange={(e) => setFormData({...formData, client_name: e.target.value})}
                      className="form-input"
                      placeholder="Client company name"
                    />
                  </div>
                </div>
              </div>

              {/* Security Setup */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Setup</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Required Guards
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.required_guards}
                      onChange={(e) => setFormData({...formData, required_guards: parseInt(e.target.value) || 1})}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Shift Pattern
                    </label>
                    <select
                      value={formData.shift_pattern}
                      onChange={(e) => setFormData({...formData, shift_pattern: e.target.value})}
                      className="form-input"
                    >
                      {shiftPatterns.map(pattern => (
                        <option key={pattern.value} value={pattern.value}>{pattern.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={formData.working_hours.start_time}
                      onChange={(e) => setFormData({
                        ...formData, 
                        working_hours: {...formData.working_hours, start_time: e.target.value}
                      })}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={formData.working_hours.end_time}
                      onChange={(e) => setFormData({
                        ...formData, 
                        working_hours: {...formData.working_hours, end_time: e.target.value}
                      })}
                      className="form-input"
                    />
                  </div>
                </div>
                
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Security Features
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {securityFeatures.map(feature => (
                      <label key={feature.value} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.security_features.includes(feature.value)}
                          onChange={() => handleSecurityFeatureChange(feature.value)}
                          className="rounded border-gray-300 text-blue-600"
                        />
                        <span className="text-sm text-gray-700">{feature.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Contract Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contract Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contract Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.contract_start_date}
                      onChange={(e) => setFormData({...formData, contract_start_date: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contract End Date
                    </label>
                    <input
                      type="date"
                      value={formData.contract_end_date}
                      onChange={(e) => setFormData({...formData, contract_end_date: e.target.value})}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Monthly Rate (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.monthly_rate}
                      onChange={(e) => setFormData({...formData, monthly_rate: parseInt(e.target.value) || 0})}
                      className="form-input"
                      placeholder="0"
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
                  rows={3}
                  placeholder="Any additional notes or special instructions..."
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingSite ? 'Update' : 'Add'} Site
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Site Detail Modal */}
      {showDetailModal && selectedSite && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <button
                  onClick={closeDetailModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 className="text-xl font-semibold text-gray-900">
                  {selectedSite.site_name}
                </h2>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(selectedSite.status)}`}>
                  {selectedSite.status}
                </span>
              </div>
              <button
                onClick={closeDetailModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {detailedSite ? (
              <div className="p-6 space-y-6">
                {/* Site Photo */}
                {detailedSite.photo && (
                  <div className="-mx-6 -mt-6 mb-6">
                    <img
                      src={detailedSite.photo}
                      alt={detailedSite.site_name}
                      className="w-full h-64 object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Key Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="card p-4">
                    <div className="flex items-center space-x-2">
                      <Users className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total Employees</p>
                        <p className="text-xl font-bold text-gray-900">{detailedSite.employee_count}</p>
                      </div>
                    </div>
                  </div>

                  <div className="card p-4">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Guards</p>
                        <p className="text-xl font-bold text-gray-900">
                          {detailedSite.guard_count}/{detailedSite.required_guards}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="card p-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-5 w-5 text-yellow-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Shift Pattern</p>
                        <p className="text-sm font-bold text-gray-900 capitalize">
                          {detailedSite.shift_pattern}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="card p-4">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Monthly Rate</p>
                        <p className="text-xl font-bold text-gray-900">₹{detailedSite.monthly_rate?.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Site Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="card p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Site Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">Location</p>
                          <p className="text-sm text-gray-600">{detailedSite.location}</p>
                        </div>
                      </div>

                      {detailedSite.address && (
                        <div className="flex items-start space-x-3">
                          <Building className="h-4 w-4 text-gray-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">Address</p>
                            <p className="text-sm text-gray-600">{detailedSite.address}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-start space-x-3">
                        <div className="text-sm mt-0.5">{siteTypes.find(t => t.value === detailedSite.site_type)?.icon}</div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Type</p>
                          <p className="text-sm text-gray-600 capitalize">{detailedSite.site_type}</p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <Clock className="h-4 w-4 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">Working Hours</p>
                          <p className="text-sm text-gray-600">
                            {detailedSite.working_hours?.start_time} - {detailedSite.working_hours?.end_time}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="card p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                    <div className="space-y-3">
                      {detailedSite.client_name && (
                        <div className="flex items-start space-x-3">
                          <Building className="h-4 w-4 text-gray-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">Client</p>
                            <p className="text-sm text-gray-600">{detailedSite.client_name}</p>
                          </div>
                        </div>
                      )}

                      {detailedSite.contact_person && (
                        <div className="flex items-start space-x-3">
                          <UserCheck className="h-4 w-4 text-gray-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">Contact Person</p>
                            <p className="text-sm text-gray-600">{detailedSite.contact_person}</p>
                          </div>
                        </div>
                      )}

                      {detailedSite.contact_number && (
                        <div className="flex items-start space-x-3">
                          <Phone className="h-4 w-4 text-gray-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">Phone</p>
                            <p className="text-sm text-gray-600">{detailedSite.contact_number}</p>
                          </div>
                        </div>
                      )}

                      {detailedSite.email && (
                        <div className="flex items-start space-x-3">
                          <Mail className="h-4 w-4 text-gray-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">Email</p>
                            <p className="text-sm text-gray-600">{detailedSite.email}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Security Features */}
                {detailedSite.security_features && detailedSite.security_features.length > 0 && (
                  <div className="card p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <Shield className="h-5 w-5" />
                      <span>Security Features</span>
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {detailedSite.security_features.map(feature => {
                        const featureLabel = securityFeatures.find(f => f.value === feature)?.label || feature;
                        return (
                          <div key={feature} className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-sm text-gray-700">{featureLabel}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Employees List */}
                {detailedSite.employees && detailedSite.employees.length > 0 && (
                  <div className="card p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <Users className="h-5 w-5" />
                      <span>Current Employees ({detailedSite.employees.length})</span>
                    </h3>
                    <div className="space-y-2">
                      {detailedSite.employees.map(employee => (
                        <div key={employee._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{employee.name}</p>
                            <p className="text-sm text-gray-600">{employee.role}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">{employee.phone_number}</p>
                            <p className="text-xs text-gray-500">
                              Joined: {new Date(employee.join_date).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Contract Details */}
                  <div className="card p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <Calendar className="h-5 w-5" />
                      <span>Contract Details</span>
                    </h3>
                    <div className="space-y-3">
                      {detailedSite.contract_start_date && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">Start Date</p>
                          <p className="text-sm text-gray-600">
                            {new Date(detailedSite.contract_start_date).toLocaleDateString('en-IN')}
                          </p>
                        </div>
                      )}
                      
                      {detailedSite.contract_end_date && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">End Date</p>
                          <p className="text-sm text-gray-600">
                            {new Date(detailedSite.contract_end_date).toLocaleDateString('en-IN')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="card p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5" />
                      <span>Site Timeline</span>
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Created</p>
                        <p className="text-sm text-gray-600">
                          {new Date(detailedSite.created_at).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700">Last Updated</p>
                        <p className="text-sm text-gray-600">
                          {new Date(detailedSite.updated_at).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {detailedSite.notes && (
                  <div className="card p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{detailedSite.notes}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading site details...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sites;
