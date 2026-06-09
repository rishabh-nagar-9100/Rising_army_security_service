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
  X
} from 'lucide-react';

const Sites = () => {
  const { isAdmin } = useAuth();
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [formData, setFormData] = useState({
    site_name: '',
    location: '',
    description: ''
  });

  useEffect(() => {
    fetchSites();
  }, []);

  const fetchSites = async () => {
    try {
      setLoading(true);
      const response = await sitesAPI.getAll();
      
      if (response.success) {
        setSites(response.sites);
      } else {
        setError('Failed to load sites.');
      }
    } catch (error) {
      console.error('Fetch sites error:', error);
      setError('Failed to load sites.');
    } finally {
      setLoading(false);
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
        fetchSites();
        closeModal();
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
          fetchSites();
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
      description: site.description || ''
    } : {
      site_name: '',
      location: '',
      description: ''
    });
    setShowModal(true);
    setError('');
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSite(null);
    setFormData({
      site_name: '',
      location: '',
      description: ''
    });
    setError('');
  };

  const filteredSites = sites.filter(site =>
    site.site_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    site.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search sites..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 form-input"
        />
      </div>

      {/* Sites Grid */}
      {filteredSites.length === 0 ? (
        <div className="card p-8 text-center text-gray-500">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No sites found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSites.map((site) => (
            <div key={site.id} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-6 w-6 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    {site.site_name}
                  </h3>
                </div>
                
                {isAdmin() && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => openModal(site)}
                      className="text-blue-600 hover:text-blue-900 p-1"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(site.id, site.site_name)}
                      className="text-red-600 hover:text-red-900 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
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
                
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <Users className="h-4 w-4" />
                    <span>{site.employee_count || 0} employees</span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(site.created_at).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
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
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
              
              <div className="flex justify-end space-x-3 pt-4">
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
    </div>
  );
};

export default Sites;
