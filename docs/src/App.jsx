import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// --- 1. Context Providers ---
import { UserProvider } from './context/UserContext';
import { AuthProvider } from './context/AuthContext'; // <-- NEW: Imported AuthProvider

// --- 2. Layouts ---
import AdminLayout from './components/admin/AdminLayout';

// --- 3. Auth Pages ---
import Login from './pages/auth/Login';
// FIXED: Cleaned up this file path so it doesn't cause errors
import UserLogin from './pages/User/userlogin'; 

// --- 4. Admin Pages ---
import Dashboard from './pages/admin/Dashboard';
import Employees from './pages/admin/Employees';
import Schedules from './pages/admin/Schedules';
import Settings from './pages/admin/Settings'; 
import CategoryPage from './pages/admin/CategoryPage';
import ReportsPage from './pages/admin/ReportsPage'; 

// --- 5. User Pages ---
import UserDashboard from './pages/User/userdashboard';
import ProfileUser from './pages/User/ProfileUser';
// --- 6. Employee (Emp) Pages ---
import EmpDashboard from './pages/User/EmpDashboard'; 
import EmpProfile from './pages/User/EmpProfile'; 

function App() {
  return (
    // NEW: Wrapped the entire app in the AuthProvider
    <AuthProvider>
      <UserProvider>
        <BrowserRouter>
          <Routes>

            {/* =========================================
                   PUBLIC / AUTH ROUTES 
            ========================================= */}
            <Route path="/" element={<UserLogin />} />
            <Route path="/login" element={<Login />} />


            {/* =========================================
                   EMPLOYEE (EMP) ROUTES 
            ========================================= */}
            <Route path="/EmpDashboard" element={<EmpDashboard />} />
            {/* Created a specific route just for the EmpProfile */}
            <Route path="/empprofile" element={<EmpProfile />} />


            {/* =========================================
                   USER ROUTES 
            ========================================= */}
            <Route path="/userdashboard" element={<UserDashboard />} />
            <Route path="/userprofile" element={<ProfileUser />} />


            {/* =========================================
                   ADMIN ROUTES 
            ========================================= */}
            <Route path="/admin" element={<AdminLayout />}>
              {/* Default redirect to Dashboard */}
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="categories" element={<CategoryPage />} />
              <Route path="employees" element={<Employees />} />
              <Route path="schedules" element={<Schedules />} />
              <Route path="settings" element={<Settings />} />
              <Route path="reports" element={<ReportsPage />} />
            </Route>


            {/* =========================================
                   CATCH-ALL REDIRECT
            ========================================= */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </BrowserRouter>
      </UserProvider>
    </AuthProvider>
  );
}

export default App;