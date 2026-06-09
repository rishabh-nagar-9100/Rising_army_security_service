import { useState, useEffect } from 'react';
import { dashboardAPI, salaryAPI } from '../services/api';
import { FileText, Download, TrendingUp, Users, MapPin, DollarSign, Calendar } from 'lucide-react';

const Reports = () => {
  const [dashStats, setDashStats] = useState(null);
  const [salaryStats, setSalaryStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [dashResponse, salaryResponse] = await Promise.all([
        dashboardAPI.getStats(),
        salaryAPI.getStats()
      ]);
      
      if (dashResponse.success) setDashStats(dashResponse.stats);
      if (salaryResponse.success) setSalaryStats(salaryResponse.stats);
    } catch (error) {
      console.error('Fetch reports error:', error);
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">Security operations insights and summaries</p>
        </div>
        
        <button className="btn-primary flex items-center space-x-2">
          <Download className="h-5 w-5" />
          <span>Export Report</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Employees</p>
              <p className="text-3xl font-bold text-blue-600">{dashStats?.total_employees || 0}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Sites</p>
              <p className="text-3xl font-bold text-green-600">{dashStats?.total_sites || 0}</p>
            </div>
            <MapPin className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Payments</p>
              <p className="text-3xl font-bold text-orange-600">{salaryStats?.pending.count || 0}</p>
            </div>
            <DollarSign className="h-8 w-8 text-orange-500" />
          </div>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Month Paid</p>
              <p className="text-3xl font-bold text-purple-600">{salaryStats?.paid_this_month.count || 0}</p>
            </div>
            <Calendar className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Financial Summary</h2>
            <TrendingUp className="h-5 w-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Total Pending Amount</span>
              <span className="font-semibold text-orange-600">
                ₹{Number(salaryStats?.pending.total || 0).toLocaleString('en-IN')}
              </span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Paid This Month</span>
              <span className="font-semibold text-green-600">
                ₹{Number(salaryStats?.paid_this_month.total || 0).toLocaleString('en-IN')}
              </span>
            </div>
            
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Average per Employee</span>
              <span className="font-semibold text-blue-600">
                ₹{dashStats?.total_employees > 0 
                  ? Math.round((salaryStats?.paid_this_month.total || 0) / dashStats.total_employees).toLocaleString('en-IN')
                  : '0'
                }
              </span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Employees</h2>
            <Users className="h-5 w-5 text-gray-400" />
          </div>
          
          {dashStats?.recent_employees?.length > 0 ? (
            <div className="space-y-3">
              {dashStats.recent_employees.map((employee, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div>
                    <p className="font-medium text-gray-900">{employee.name}</p>
                    <p className="text-sm text-gray-600">{employee.role}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {new Date(employee.created_at).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No recent activity</p>
          )}
        </div>
      </div>

      {/* Monthly Breakdown */}
      {salaryStats?.monthly_breakdown?.length > 0 && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Monthly Salary Breakdown</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Month</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Records</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {salaryStats.monthly_breakdown.map((month) => (
                  <tr key={month.month} className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(2026, month.month - 1).toLocaleString('default', { month: 'long' })}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{month.count}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      ₹{Number(month.total).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Report Actions */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Reports</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <FileText className="h-6 w-6 text-blue-600" />
            <div className="text-left">
              <p className="font-medium text-gray-900">Employee Report</p>
              <p className="text-sm text-gray-600">Complete employee listing</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <FileText className="h-6 w-6 text-green-600" />
            <div className="text-left">
              <p className="font-medium text-gray-900">Payroll Report</p>
              <p className="text-sm text-gray-600">Monthly salary summary</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <FileText className="h-6 w-6 text-purple-600" />
            <div className="text-left">
              <p className="font-medium text-gray-900">Site Report</p>
              <p className="text-sm text-gray-600">Site-wise deployment</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;
