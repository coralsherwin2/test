import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import tipLogo from '../../assets/images/tiplogo.png';
import '../../components/admin/AdminHeader.css'; 
import { FaUserCircle, FaCaretDown } from 'react-icons/fa';

const AdminHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const loadProfile = async () => {
    // ✅ ISOLATION: Explicitly read from this browser's local storage
    const storedAdmin = localStorage.getItem('admin_data');
    if (!storedAdmin) return;

    try {
      const adminInfo = JSON.parse(storedAdmin);
      const adminId = adminInfo.id || adminInfo.user_id;

      const res = await axios.get(`http://localhost:8081/api/admin/profile/${adminId}`);
      
      // ✅ CONSISTENCY: Match the backend 'data' wrapper
      if (res.data && res.data.Status === "Success") {
        setCurrentUser(res.data.data);
      } else {
        // Fallback to local storage data if API fails but session exists
        setCurrentUser(adminInfo);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      // Fallback to prevent the header from disappearing during network glitches
      const fallback = JSON.parse(storedAdmin);
      setCurrentUser(fallback); 
    }
  };

  useEffect(() => {
    loadProfile();

    // Listen for changes in this browser's storage (e.g., name updates in Settings)
    window.addEventListener('storage', loadProfile);
    
    // Refresh interval to keep data synced with DB changes
    const interval = setInterval(loadProfile, 30000); // 30s is enough for background sync

    return () => {
      window.removeEventListener('storage', loadProfile);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("admin_data");
    localStorage.removeItem("user"); // Clear all related keys
    navigate('/adminlogin');
  };

  const goToProfile = () => {
    setShowDropdown(false);
    navigate('/admin/settings');
  };

  const isLoginPage = location.pathname === '/' || location.pathname.toLowerCase().includes('login');
  const showProfile = !isLoginPage && currentUser;

  const profileImageUrl = useMemo(() => {
    const filename = currentUser?.profile_pic;
    if (filename) {
      // ✅ CACHE BUSTING: Ensures image updates reflect immediately
      return `http://localhost:8081/images/${filename}?t=${new Date().getTime()}`;
    }
    return null;
  }, [currentUser?.profile_pic]); // Only re-calc if the filename actually changes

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
        {showProfile && (
          <div className="user-profile-container" onClick={() => setShowDropdown(!showDropdown)}>
            <div className="user-info">
              <span className="user-name">
                {/* ✅ NAME LOGIC: Priority on First/Last Name for a professional look */}
                {currentUser?.first_name 
                  ? `${currentUser.first_name} ${currentUser.last_name}` 
                  : (currentUser?.username || "Admin")}
              </span>
              <span className="user-role">
                System Admin
              </span>
            </div>
            
            <div className="user-avatar">
               {profileImageUrl ? (
                 <img 
                   src={profileImageUrl} 
                   alt="Profile" 
                   className="header-avatar-img"
                 />
               ) : (
                 <FaUserCircle className="default-avatar-icon" />
               )}
            </div>
            
            <FaCaretDown className="dropdown-arrow" />

            {showDropdown && (
              <div className="profile-dropdown">
                <div className="dropdown-item" onClick={goToProfile}>
                  Profile Settings
                </div>
                <div className="dropdown-divider"></div>
                <div className="dropdown-item logout" onClick={handleLogout}>
                  Logout
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default AdminHeader;