import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { importAPI } from '../services/api';
import {
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Users,
  Calendar,
  X,
  Info
} from 'lucide-react';

const ImportExport = () => {
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [importResults, setImportResults] = useState(null);
  const [showResults, setShowResults] = useState(false);

  // Employee import
  const handleEmployeeImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];

    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Please upload Excel (.xls, .xlsx) or CSV file.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      setImportResults(null);

      const response = await importAPI.importEmployees(file);

      if (response.success) {
        setSuccess(response.message);
        setImportResults(response.results);
        setShowResults(true);
      } else {
        setError(response.message || 'Import failed');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to import employees');
    } finally {
      setLoading(false);
      e.target.value = ''; // Reset file input
    }
  };

  // Attendance import
  const handleAttendanceImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];

    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Please upload Excel (.xls, .xlsx) or CSV file.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      setImportResults(null);

      const response = await importAPI.importAttendance(file);

      if (response.success) {
        setSuccess(response.message);
        setImportResults(response.results);
        setShowResults(true);
      } else {
        setError(response.message || 'Import failed');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to import attendance');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  // Template downloads
  const handleDownloadEmployeeTemplate = async () => {
    try {
      setLoading(true);
      setError('');
      await importAPI.downloadEmployeeTemplate();
      setSuccess('Employee template downloaded successfully!');
    } catch (error) {
      setError('Failed to download template');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAttendanceTemplate = async () => {
    try {
      setLoading(true);
      setError('');
      await importAPI.downloadAttendanceTemplate();
      setSuccess('Attendance template downloaded successfully!');
    } catch (error) {
      setError('Failed to download template');
    } finally {
      setLoading(false);
    }
  };

  // Export employees
  const handleExportEmployees = async () => {
    try {
      setLoading(true);
      setError('');
      await importAPI.exportEmployees();
      setSuccess('Employees exported successfully!');
    } catch (error) {
      setError('Failed to export employees');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin()) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Import & Export</h1>
        <p className="text-gray-600 mt-1">Bulk import/export employee and attendance data</p>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-red-600 hover:text-red-800">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
            <span className="text-sm text-green-700">{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="text-green-600 hover:text-green-800">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Instructions Card */}
      <div className="card p-6 bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <Info className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">How to Import Data</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
              <li>Download the template file for the data you want to import</li>
              <li>Fill in your data following the column headers in the template</li>
              <li>Save the file as Excel (.xlsx) or CSV format</li>
              <li>Upload the file using the import button below</li>
              <li>Review the import results and fix any errors</li>
            </ol>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Employee Import/Export */}
        <div className="card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Employee Data</h2>
              <p className="text-sm text-gray-600">Import or export employee information</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Download Template */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Step 1: Download Template</h3>
              <button
                onClick={handleDownloadEmployeeTemplate}
                disabled={loading}
                className="w-full btn-secondary flex items-center justify-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download Employee Template</span>
              </button>
            </div>

            {/* Import */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Step 2: Import Data</h3>
              <label className="w-full btn-primary flex items-center justify-center space-x-2 cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>{loading ? 'Uploading...' : 'Import Employees'}</span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleEmployeeImport}
                  disabled={loading}
                  className="hidden"
                />
              </label>
            </div>

            {/* Export */}
            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Export Current Data</h3>
              <button
                onClick={handleExportEmployees}
                disabled={loading}
                className="w-full btn-secondary flex items-center justify-center space-x-2"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Export All Employees</span>
              </button>
            </div>
          </div>

          {/* Employee Template Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Template Includes:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• Personal Info (Name, DOB, Gender, Blood Group)</li>
              <li>• Contact Details (Phone, Email, Address)</li>
              <li>• Documents (Aadhar, PAN)</li>
              <li>• Family Details (Parents, Spouse, Emergency Contact)</li>
              <li>• Employment (Join Date, Experience, Site, Shift)</li>
              <li>• Salary (Basic, HRA, Allowances)</li>
              <li>• Benefits (PF, ESI, UAN)</li>
            </ul>
          </div>
        </div>

        {/* Attendance Import */}
        <div className="card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Attendance Data</h2>
              <p className="text-sm text-gray-600">Import attendance records</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Download Template */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Step 1: Download Template</h3>
              <button
                onClick={handleDownloadAttendanceTemplate}
                disabled={loading}
                className="w-full btn-secondary flex items-center justify-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download Attendance Template</span>
              </button>
            </div>

            {/* Import */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Step 2: Import Data</h3>
              <label className="w-full btn-primary flex items-center justify-center space-x-2 cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>{loading ? 'Uploading...' : 'Import Attendance'}</span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleAttendanceImport}
                  disabled={loading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Attendance Template Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Template Includes:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• Employee ID or Phone Number</li>
              <li>• Date</li>
              <li>• Check-in Time</li>
              <li>• Check-out Time</li>
              <li>• Status (Present, Absent, Half Day, Leave)</li>
              <li>• Site Name</li>
              <li>• Notes</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Import Results Modal */}
      {showResults && importResults && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Import Results</h2>
              <button
                onClick={() => {
                  setShowResults(false);
                  setImportResults(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="card p-4 bg-blue-50">
                  <p className="text-sm text-gray-600">Total Records</p>
                  <p className="text-2xl font-bold text-blue-600">{importResults.total}</p>
                </div>
                <div className="card p-4 bg-green-50">
                  <p className="text-sm text-gray-600">Successful</p>
                  <p className="text-2xl font-bold text-green-600">{importResults.success.length}</p>
                </div>
                <div className="card p-4 bg-red-50">
                  <p className="text-sm text-gray-600">Errors</p>
                  <p className="text-2xl font-bold text-red-600">{importResults.errors.length}</p>
                </div>
              </div>

              {/* Success List */}
              {importResults.success.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-green-600 mb-3 flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5" />
                    <span>Successfully Imported ({importResults.success.length})</span>
                  </h3>
                  <div className="max-h-48 overflow-y-auto bg-green-50 rounded-lg p-4">
                    <ul className="space-y-1">
                      {importResults.success.map((item, index) => (
                        <li key={index} className="text-sm text-green-800">
                          Row {item.row}: {item.name || item.employee} {item.employee_id && `(${item.employee_id})`} {item.date && `- ${item.date}`}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Error List */}
              {importResults.errors.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-red-600 mb-3 flex items-center space-x-2">
                    <XCircle className="h-5 w-5" />
                    <span>Errors ({importResults.errors.length})</span>
                  </h3>
                  <div className="max-h-48 overflow-y-auto bg-red-50 rounded-lg p-4">
                    <ul className="space-y-2">
                      {importResults.errors.map((item, index) => (
                        <li key={index} className="text-sm text-red-800">
                          <span className="font-medium">Row {item.row}:</span> {item.data} - {item.error}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowResults(false);
                  setImportResults(null);
                }}
                className="btn-primary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportExport;
