import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

// Icons 
// Added FaCalendarAlt for Schedules
import { FaThLarge, FaTh, FaUserTie, FaChartBar, FaCog, FaCalendarAlt } from 'react-icons/fa';

const Sidebar = () => {
    
  // Menu Configuration
  const menuItems = [
    {
        path: "/admin/dashboard",
        name: "Dashboard",
        icon: <FaThLarge />
    },
    {
        path: "/admin/categories", 
        name: "Categories",
        icon: <FaTh />
    },
    {
        path: "/admin/employees",
        name: "Users",
        icon: <FaUserTie />
    },
    {
        path: "/admin/reports", // Fixed: Matches App.js route
        name: "Reports",
        icon: <FaChartBar />
    },
    {
        path: "/admin/Settings", // Fixed: Pointed to Profile to avoid redirect loop
        name: "Settings",
        icon: <FaCog />
    }
  ];

  return (
    <div className="sidebar">
        
        {/* Navigation Menu */}
        <nav className="sidebar-nav">
            {menuItems.map((item, index) => (
                <NavLink 
                    to={item.path} 
                    key={index}
                    className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}
                >
                    {item.icon}
                    <span>{item.name}</span>
                </NavLink>
            ))}
        </nav>

        {/* Bottom Export Button (Commented out as per your previous code) */}
        {/* <div className="export-section">
            <button className="btn-export">
                <FaFileDownload />
                Export Report
            </button>
        </div> */}

    </div>
  );
};

export default Sidebar;