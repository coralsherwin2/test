import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminHeader from './AdminHeader';
// FIXED: Changed 'sidebar' to 'Sidebar' and used relative path './' since they are in the same folder
import Sidebar from './Sidebar'; 
import './AdminLayout.css';

const AdminLayout = () => {
  return (
    // "admin-layout-wrapper" holds the entire screen vertically
    <div className="admin-layout-wrapper">
      
      {/* Header stays at the top */}
      <AdminHeader />
      
      {/* "admin-container" splits the screen: Sidebar (left) | Content (right) */}
      <div className="admin-container">
        
        {/* The Sidebar Component */}
        <Sidebar />

        {/* The Main Content Area (Dashboard, Employees, etc. will load here) */}
        <main className="admin-content">
           <Outlet />
        </main>
        
      </div>
    </div>
  );
};

export default AdminLayout;