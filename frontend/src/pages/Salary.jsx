import { useState, useEffect } from 'react';
import { salaryAPI, employeesAPI } from '../services/api';
import { 
  Plus, 
  Edit3, 
  CreditCard, 
  Download, 
  Filter,
  Search,
  Calculator,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  Trash2
} from 'lucide-react';

const Salary = () => {
  const [salaryRecords, setSalaryRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [filters, setFilters] = useState({
    month: '',
    year: new Date().getFullYear(),
    employee_id: '',
    status: ''
  });

  const [formData, setFormData] = useState({
    employee_id: '',
    basic_salary: '',
    overtime_hours: '0',
    overtime_rate: '0',
    dress_allowance: '0',
    travel_allowance: '0',
    special_allowance: '0',
    pf_deduction: '0',
    esi_deduction: '0',
    tax_deduction: '0',
    advance_deduction: '0',
    loan_deduction: '0',
    other_deductions: '0',
    working_days: '30',
    present_days: '30',
    payment_type: 'bank_transfer',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    remarks: ''
  });

  const [paymentData, setPaymentData] = useState({
    paid_amount: '',
    payment_type: 'bank_transfer',
    payment_reference: '',
    remarks: ''
  });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchSalaryRecords(),
        fetchEmployees(),
        fetchSalaryStats()
      ]);
    } catch (error) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchSalaryRecords = async () => {
    try {
      const response = await salaryAPI.getAll(filters);
      setSalaryRecords(response.data || []);
    } catch (error) {
      console.error('Error fetching salary records:', error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeesAPI.getAll();
      setEmployees(response.data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const fetchSalaryStats = async () => {
    try {
      const response = await salaryAPI.getStats(filters);
      setStats(response.stats);
    } catch (error) {
      console.error('Error fetching salary stats:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingRecord) {
        await salaryAPI.update(editingRecord.id, formData);
        setError('');
        alert('Salary record updated successfully!');
      } else {
        await salaryAPI.generate(formData);
        setError('');
        alert('Salary record generated successfully!');
      }
      
      closeModal();
      fetchData();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save salary record');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await salaryAPI.updatePaymentStatus(selectedRecord.id, paymentData);
      setError('');
      alert('Payment updated successfully!');
      closePaymentModal();
      fetchData();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update payment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, employeeName) => {
    if (window.confirm(`Are you sure you want to delete the salary record for ${employeeName}?`)) {
      try {
        await salaryAPI.delete(id);
        alert('Salary record deleted successfully!');
        fetchData();
      } catch (error) {
        setError(error.response?.data?.message || 'Failed to delete salary record');
      }
    }
  };

  const openModal = (record = null) => {
    if (record) {
      setEditingRecord(record);
      setFormData({
        employee_id: record.employee_id,
        basic_salary: record.basic_salary.toString(),
        overtime_hours: record.overtime_hours.toString(),
        overtime_rate: record.overtime_rate.toString(),
        dress_allowance: record.dress_allowance.toString(),
        travel_allowance: record.travel_allowance.toString(),
        special_allowance: record.special_allowance.toString(),
        pf_deduction: record.pf_deduction.toString(),
        esi_deduction: record.esi_deduction.toString(),
        tax_deduction: record.tax_deduction.toString(),
        advance_deduction: record.advance_deduction.toString(),
        loan_deduction: record.loan_deduction.toString(),
        other_deductions: record.other_deductions.toString(),
        working_days: record.working_days.toString(),
        present_days: record.present_days.toString(),
        payment_type: record.payment_type,
        month: record.month,
        year: record.year,
        remarks: record.remarks || ''
      });
    } else {
      setEditingRecord(null);
      setFormData({
        employee_id: '',
        basic_salary: '',
        overtime_hours: '0',
        overtime_rate: '0',
        dress_allowance: '0',
        travel_allowance: '0',
        special_allowance: '0',
        pf_deduction: '0',
        esi_deduction: '0',
        tax_deduction: '0',
        advance_deduction: '0',
        loan_deduction: '0',
        other_deductions: '0',
        working_days: '30',
        present_days: '30',
        payment_type: 'bank_transfer',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        remarks: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRecord(null);
    setError('');
  };

  const openPaymentModal = (record) => {
    setSelectedRecord(record);
    setPaymentData({
      paid_amount: record.balance_amount.toString(),
      payment_type: record.payment_type || 'bank_transfer',
      payment_reference: record.payment_reference || '',
      remarks: record.remarks || ''
    });
    setShowPaymentModal(true);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedRecord(null);
    setError('');
  };

  const calculateNetSalary = () => {
    const basic = parseFloat(formData.basic_salary) || 0;
    const overtimeAmount = (parseFloat(formData.overtime_hours) || 0) * (parseFloat(formData.overtime_rate) || 0);
    const dress = parseFloat(formData.dress_allowance) || 0;
    const travel = parseFloat(formData.travel_allowance) || 0;
    const special = parseFloat(formData.special_allowance) || 0;
    
    const grossSalary = basic + overtimeAmount + dress + travel + special;
    
    const pf = parseFloat(formData.pf_deduction) || 0;
    const esi = parseFloat(formData.esi_deduction) || 0;
    const tax = parseFloat(formData.tax_deduction) || 0;
    const advance = parseFloat(formData.advance_deduction) || 0;
    const loan = parseFloat(formData.loan_deduction) || 0;
    const other = parseFloat(formData.other_deductions) || 0;
    
    const totalDeductions = pf + esi + tax + advance + loan + other;
    const netSalary = grossSalary - totalDeductions;
    
    return { grossSalary, totalDeductions, netSalary };
  };

  const filteredRecords = salaryRecords.filter(record =>
    record.employee_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.employee_role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.site_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'text-green-600 bg-green-100';
      case 'partial': return 'text-yellow-600 bg-yellow-100';
      case 'pending': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'partial': return <Clock className="h-4 w-4" />;
      case 'pending': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const { grossSalary, totalDeductions, netSalary } = calculateNetSalary();

  if (loading && !showModal && !showPaymentModal) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Salary Management</h1>
          <p className="text-gray-600">Manage employee salaries and payments</p>
        </div>
        <button
          onClick={() => openModal()}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Generate Salary</span>
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Payroll</p>
                <p className="text-2xl font-bold text-gray-900">₹{stats.total_net_salary?.toLocaleString()}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Paid Amount</p>
                <p className="text-2xl font-bold text-green-600">₹{stats.total_paid?.toLocaleString()}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Balance</p>
                <p className="text-2xl font-bold text-red-600">₹{stats.total_balance?.toLocaleString()}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending_payments}</p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="card p-4">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10"
              />
            </div>
          </div>
          
          <select
            value={filters.month}
            onChange={(e) => setFilters({ ...filters, month: e.target.value })}
            className="form-input"
          >
            <option value="">All Months</option>
            {months.map(month => (
              <option key={month.value} value={month.value}>{month.label}</option>
            ))}
          </select>

          <select
            value={filters.year}
            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
            className="form-input"
          >
            {[2024, 2025, 2026, 2027].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>

          <select
            value={filters.employee_id}
            onChange={(e) => setFilters({ ...filters, employee_id: e.target.value })}
            className="form-input"
          >
            <option value="">All Employees</option>
            {employees.map(employee => (
              <option key={employee.id} value={employee.id}>{employee.name}</option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="form-input"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
          </select>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
          <span className="text-sm text-red-700">{error}</span>
        </div>
      )}

      {/* Salary Records Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gross Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Deductions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Net Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paid
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{record.employee_name}</div>
                      <div className="text-sm text-gray-500">{record.employee_role}</div>
                      <div className="text-xs text-gray-400">{record.site_name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {months.find(m => m.value === record.month)?.label} {record.year}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">₹{record.gross_salary?.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">₹{record.total_deductions?.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">₹{record.net_salary?.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-green-600">₹{record.paid_amount?.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-red-600">₹{record.balance_amount?.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(record.payment_status)}`}>
                      {getStatusIcon(record.payment_status)}
                      <span>{record.payment_status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => openModal(record)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Edit"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => openPaymentModal(record)}
                      className="text-green-600 hover:text-green-900"
                      title="Payment"
                    >
                      <CreditCard className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(record.id, record.employee_name)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRecords.length === 0 && (
          <div className="text-center py-8">
            <Calculator className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No salary records found</p>
          </div>
        )}
      </div>

      {/* Salary Generation/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingRecord ? 'Edit Salary Record' : 'Generate Salary Record'}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Employee *
                  </label>
                  <select
                    value={formData.employee_id}
                    onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                    className="form-input"
                    required
                    disabled={editingRecord}
                  >
                    <option value="">Select Employee</option>
                    {employees.map(employee => (
                      <option key={employee.id} value={employee.id}>{employee.name} - {employee.role}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Month *
                  </label>
                  <select
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })}
                    className="form-input"
                    required
                  >
                    {months.map(month => (
                      <option key={month.value} value={month.value}>{month.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Year *
                  </label>
                  <select
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    className="form-input"
                    required
                  >
                    {[2024, 2025, 2026, 2027].map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Salary Components */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Salary Components</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Basic Salary *
                    </label>
                    <input
                      type="number"
                      value={formData.basic_salary}
                      onChange={(e) => setFormData({ ...formData, basic_salary: e.target.value })}
                      className="form-input"
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Overtime Hours
                    </label>
                    <input
                      type="number"
                      value={formData.overtime_hours}
                      onChange={(e) => setFormData({ ...formData, overtime_hours: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.5"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Overtime Rate (per hour)
                    </label>
                    <input
                      type="number"
                      value={formData.overtime_rate}
                      onChange={(e) => setFormData({ ...formData, overtime_rate: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dress Allowance
                    </label>
                    <input
                      type="number"
                      value={formData.dress_allowance}
                      onChange={(e) => setFormData({ ...formData, dress_allowance: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Travel Allowance
                    </label>
                    <input
                      type="number"
                      value={formData.travel_allowance}
                      onChange={(e) => setFormData({ ...formData, travel_allowance: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Allowance
                    </label>
                    <input
                      type="number"
                      value={formData.special_allowance}
                      onChange={(e) => setFormData({ ...formData, special_allowance: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
              </div>

              {/* Deductions */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Deductions</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      PF Deduction
                    </label>
                    <input
                      type="number"
                      value={formData.pf_deduction}
                      onChange={(e) => setFormData({ ...formData, pf_deduction: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ESI Deduction
                    </label>
                    <input
                      type="number"
                      value={formData.esi_deduction}
                      onChange={(e) => setFormData({ ...formData, esi_deduction: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tax Deduction
                    </label>
                    <input
                      type="number"
                      value={formData.tax_deduction}
                      onChange={(e) => setFormData({ ...formData, tax_deduction: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Advance Deduction
                    </label>
                    <input
                      type="number"
                      value={formData.advance_deduction}
                      onChange={(e) => setFormData({ ...formData, advance_deduction: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Loan Deduction
                    </label>
                    <input
                      type="number"
                      value={formData.loan_deduction}
                      onChange={(e) => setFormData({ ...formData, loan_deduction: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Other Deductions
                    </label>
                    <input
                      type="number"
                      value={formData.other_deductions}
                      onChange={(e) => setFormData({ ...formData, other_deductions: e.target.value })}
                      className="form-input"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
              </div>

              {/* Working Days */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Attendance</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Working Days
                    </label>
                    <input
                      type="number"
                      value={formData.working_days}
                      onChange={(e) => setFormData({ ...formData, working_days: e.target.value })}
                      className="form-input"
                      min="1"
                      max="31"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Present Days
                    </label>
                    <input
                      type="number"
                      value={formData.present_days}
                      onChange={(e) => setFormData({ ...formData, present_days: e.target.value })}
                      className="form-input"
                      min="0"
                      max="31"
                    />
                  </div>
                </div>
              </div>

              {/* Calculation Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-md font-semibold text-gray-900 mb-3">Salary Calculation</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Gross Salary:</span>
                    <span className="font-semibold text-gray-900 ml-2">₹{grossSalary.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Deductions:</span>
                    <span className="font-semibold text-red-600 ml-2">₹{totalDeductions.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Net Salary:</span>
                    <span className="font-semibold text-green-600 ml-2">₹{netSalary.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarks
                </label>
                <textarea
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  className="form-input"
                  rows="3"
                  placeholder="Any additional remarks..."
                />
              </div>

              {/* Form Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? (editingRecord ? 'Updating...' : 'Generating...') : (editingRecord ? 'Update Salary' : 'Generate Salary')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                Update Payment - {selectedRecord.employee_name}
              </h3>
              <p className="text-sm text-gray-600">
                Net Salary: ₹{selectedRecord.net_salary?.toLocaleString()} | 
                Paid: ₹{selectedRecord.paid_amount?.toLocaleString()} | 
                Balance: ₹{selectedRecord.balance_amount?.toLocaleString()}
              </p>
            </div>

            <form onSubmit={handlePaymentUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Amount *
                </label>
                <input
                  type="number"
                  value={paymentData.paid_amount}
                  onChange={(e) => setPaymentData({ ...paymentData, paid_amount: e.target.value })}
                  className="form-input"
                  required
                  min="0"
                  step="0.01"
                  max={selectedRecord.balance_amount}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Type *
                </label>
                <select
                  value={paymentData.payment_type}
                  onChange={(e) => setPaymentData({ ...paymentData, payment_type: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                  <option value="upi">UPI</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Reference
                </label>
                <input
                  type="text"
                  value={paymentData.payment_reference}
                  onChange={(e) => setPaymentData({ ...paymentData, payment_reference: e.target.value })}
                  className="form-input"
                  placeholder="Transaction ID, Cheque number, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarks
                </label>
                <textarea
                  value={paymentData.remarks}
                  onChange={(e) => setPaymentData({ ...paymentData, remarks: e.target.value })}
                  className="form-input"
                  rows="2"
                  placeholder="Payment remarks..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={closePaymentModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Updating...' : 'Update Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Salary;
