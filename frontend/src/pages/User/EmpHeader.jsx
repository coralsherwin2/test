import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import tipLogo from '../../assets/images/tiplogo.png';
import '../../components/admin/AdminHeader.css'; 
import { FaUserCircle, FaCaretDown } from 'react-icons/fa';

const EmpHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  
  // 1. Get the EMPLOYEE data directly from Context instead of local storage!
  const { employee } = useAuth(); 

  const handleLogout = () => {
    if(window.confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("employee_data");
        window.location.href = '/'; // Forces a hard reload, clearing context memory securely
    }
  };

  const goToDashboard = () => {
    setShowDropdown(false);
    navigate('/EmpDashboard');
  };

  const goToProfile = () => {
    setShowDropdown(false);
    navigate('/empprofile'); 
  };

  const isLoginPage = location.pathname === '/' || location.pathname.toLowerCase().includes('login');
  if (isLoginPage) return null;

  const profileImageUrl = useMemo(() => {
    const filename = employee?.image || employee?.profile_pic;
    if (filename) {
      return `http://localhost:8081/images/${filename}?t=${new Date().getTime()}`;
    }
    return null;
  }, [employee]); 

  const displayName = employee 
    ? `${employee.first_name || ''} ${employee.last_name || ''}`.trim() || employee.username || "Employee"
    : "Employee";
    
  const displayRole = employee?.category_name || "Employee";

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
        {employee && (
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

export default EmpHeader;