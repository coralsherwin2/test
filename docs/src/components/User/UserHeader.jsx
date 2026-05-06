import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import tipLogo from '../../assets/images/tiplogo.png';
import '../admin/AdminHeader.css'; 
import { FaUserCircle, FaCaretDown } from 'react-icons/fa';

const UserHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState(null);

  // 1. STRICTLY listen to 'employee_data' only. No context!
  useEffect(() => {
    const fetchEmployee = () => {
        // Change this from 'employee_data' to 'user_data'
        const storedUser = localStorage.getItem('user_data'); 
        if (storedUser) {
            setCurrentEmployee(JSON.parse(storedUser));
        } else {
            setCurrentEmployee(null);
        }
    };

    fetchEmployee();
    // window.addEventListener('storage', fetchEmployee);
    // return () => window.removeEventListener('storage', fetchEmployee);
  }, []);

  const handleLogout = () => {
      if(window.confirm("Are you sure you want to logout?")) {
          localStorage.removeItem("user_data"); // <-- update here too
          window.location.href = '/'; 
      }
    };

  // --- FIXED: Updated to match the '/userdashboard' route in App.jsx ---
  const goToDashboard = () => {
    setShowDropdown(false);
    navigate('/userdashboard');
  };

  // --- FIXED: Updated to match the '/userprofile' route in App.jsx ---
const goToProfile = () => {
  setShowDropdown(false);
  navigate('/userprofile'); // This must match the path in App.jsx
};

  const isLoginPage = location.pathname === '/' || location.pathname.toLowerCase().includes('login');
  if (isLoginPage) return null;

  const profileImageUrl = useMemo(() => {
    const filename = currentEmployee?.image || currentEmployee?.profile_pic;
    if (filename) {
      return `http://localhost:8081/images/${filename}?t=${new Date().getTime()}`;
    }
    return null;
  }, [currentEmployee]); 

  const displayName = currentEmployee 
    ? `${currentEmployee.first_name || ''} ${currentEmployee.last_name || ''}`.trim() || currentEmployee.username || "Employee"
    : "Employee";
    
  const displayRole = currentEmployee?.category_name || "Employee";

  return (
    <header className="admin-header">
      <div className="header-left">
        <div className="header-logo-box">
           <img src={tipLogo} alt="TIP Logo" className="header-logo" />
        </div>
        <div className="header-title-box">
             <h1>TECHNOLOGICAL INSTITUTE</h1>
             <h2>OF THE PHILIPPINES</h2>
        </div>
      </div>

      <div className="header-right">
        {currentEmployee && (
          <div className="user-profile-container" onClick={() => setShowDropdown(!showDropdown)}>
            <div className="user-info">
              <span className="user-name">{displayName}</span>
              <span className="user-role">{displayRole}</span>
            </div>
            
            <div className="user-avatar">
               {profileImageUrl ? (
                 <img 
                   src={profileImageUrl} alt="Profile" className="header-avatar-img" 
                   style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                   onError={(e) => {e.target.style.display='none'}} 
                 />
               ) : (
                 <FaUserCircle className="default-avatar-icon" style={{fontSize: '40px', color: '#ccc'}} />
               )}
            </div>
            
            <FaCaretDown className="dropdown-arrow" />

            {showDropdown && (
              <div className="profile-dropdown">
                <div className="dropdown-item" onClick={goToDashboard}>Dashboard</div>
                <div className="dropdown-item" onClick={goToProfile}>My Profile</div>
                <div className="dropdown-item logout" onClick={handleLogout}>Logout</div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default UserHeader;