import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Sites from './pages/Sites';
import Salary from './pages/Salary';
import Reports from './pages/Reports';
import ImportExport from './pages/ImportExport';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public Route */}
            <Route path="/login" element={<Login />} />
            
            {/* Protected Routes */}
            <Route path="/*" element={
              <ProtectedRoute>
                <div className="flex flex-col h-screen">
                  <Navbar />
                  <div className="flex flex-1 overflow-hidden">
                    <Sidebar />
                    <main className="flex-1 overflow-auto">
                      <div className="p-6">
                        <Routes>
                          <Route path="/" element={<Navigate to="/dashboard" replace />} />
                          <Route path="/dashboard" element={<Dashboard />} />
                          <Route path="/employees" element={<Employees />} />
                          <Route path="/sites" element={<Sites />} />
                          <Route path="/salary" element={
                            <ProtectedRoute adminOnly={true}>
                              <Salary />
                            </ProtectedRoute>
                          } />
                          <Route path="/import" element={
                            <ProtectedRoute adminOnly={true}>
                              <ImportExport />
                            </ProtectedRoute>
                          } />
                          <Route path="/reports" element={<Reports />} />
                          <Route path="*" element={<Navigate to="/dashboard" replace />} />
                        </Routes>
                      </div>
                    </main>
                  </div>
                </div>
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
