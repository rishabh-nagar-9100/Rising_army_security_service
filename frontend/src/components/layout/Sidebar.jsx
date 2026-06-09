import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  MapPin,
  DollarSign,
  FileText,
  ChevronLeft,
  ChevronRight,
  Settings,
  Home,
  Upload
} from 'lucide-react';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
      adminOnly: false,
      description: 'Overview & Statistics'
    },
    {
      title: 'Employees',
      icon: Users,
      path: '/employees',
      adminOnly: false,
      description: 'Manage Security Staff'
    },
    {
      title: 'Sites',
      icon: MapPin,
      path: '/sites',
      adminOnly: false,
      description: 'Security Locations'
    },
    {
      title: 'Salary',
      icon: DollarSign,
      path: '/salary',
      adminOnly: true,
      description: 'Payroll Management'
    },
    {
      title: 'Import/Export',
      icon: Upload,
      path: '/import',
      adminOnly: true,
      description: 'Bulk Data Operations'
    },
    {
      title: 'Reports',
      icon: FileText,
      path: '/reports',
      adminOnly: false,
      description: 'Analytics & Reports'
    }
  ];

  // Filter menu items based on user role
  const filteredMenuItems = menuItems.filter(item => 
    !item.adminOnly || (item.adminOnly && user?.role === 'admin')
  );

  return (
    <div className={`bg-white shadow-lg transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    } min-h-screen border-r border-gray-200`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <Home className="h-5 w-5 text-blue-600" />
            <span className="font-medium text-gray-900">Navigation</span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4 text-gray-600" />
          ) : (
            <ChevronLeft className="h-4 w-4 text-gray-600" />
          )}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="mt-4">
        <ul className="space-y-2 px-3">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 shadow-sm border-l-4 border-blue-700 ml-2'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm'
                  }`}
                  title={isCollapsed ? item.title : ''}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-blue-700' : 'text-gray-500'} 
                    group-hover:text-gray-700 transition-colors flex-shrink-0`} />
                  
                  {!isCollapsed && (
                    <div className="ml-3">
                      <span className="font-medium text-sm block">
                        {item.title}
                      </span>
                      <span className="text-xs text-gray-500 block">
                        {item.description}
                      </span>
                    </div>
                  )}
                  
                  {isActive && !isCollapsed && (
                    <div className="ml-auto">
                      <div className="w-2 h-2 bg-blue-700 rounded-full"></div>
                    </div>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Settings className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.username}
              </p>
              <p className="text-xs text-gray-500 capitalize">
                {user?.role}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
