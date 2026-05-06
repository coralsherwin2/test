import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '../../context/UserContext'; 

// --- Component Imports ---
import AdminProfile from '../../components/Settings/AdminProfile'; 

// --- Icons & Styles ---
import { FaSave } from 'react-icons/fa';
import './Settings.css';

const Settings = () => {
  // --- NEW: We imported 'logout' from your context so we can use it to clear the ghost ID ---
  const { user, updateUser, logout } = useUser(); 
  const [loading, setLoading] = useState(false);

  // --- STATE: Admin Profile ---
  const [adminName, setAdminName] = useState('');
  const [adminAvatarFile, setAdminAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  // --- STATE: Confirmation Modal ---
  const [showModal, setShowModal] = useState(false);

  // --- NEW: Added a quick debug log so you can always see who is logged in ---
  console.log("Current User Object:", user);

  // --- 1. INITIALIZE DATA ---
  useEffect(() => {
    if (user) {
      setAdminName(user.username || user.name || '');
      
      const picFilename = user.profile_pic || user.avatar;
      if (picFilename) {
        // Add timestamp to prevent browser caching of old images
        setAvatarPreview(`http://localhost:8081/images/${picFilename}?t=${new Date().getTime()}`);
      }
    }
  }, [user]);

  // --- 2. HANDLERS ---
  const handleNameChange = (val) => setAdminName(val);
  
  const handleImageChange = (file) => {
    if (file) {
      setAdminAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file)); // Create local preview URL
    }
  };

  const initiateSave = () => setShowModal(true);

  // --- 3. EXECUTE ACTIONS ---
  const performSave = async () => {
    setShowModal(false);
    setLoading(true);

    try {
      const formData = new FormData();
      const userId = user?.user_id || user?.id; // Added optional chaining (?) just to be safe
      formData.append('id', userId); 
      formData.append('name', adminName); 
      
      if (adminAvatarFile) {
        formData.append('image', adminAvatarFile); 
      }

      const res = await axios.put('http://localhost:8081/api/update-settings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.status === "Success") {
        
        // 1. Get new filename from server or keep existing
        const newProfilePic = res.data.image || user.profile_pic || user.avatar;

        // 2. Construct updated user object
        const updatedUser = {
            ...user,
            username: adminName,      
            name: adminName,          
            profile_pic: newProfilePic, 
            avatar: newProfilePic     
        };

        // 3. Update Global Context
        updateUser(updatedUser); 
        
        // 4. Update local preview with new server URL (if image changed)
        if (res.data.image) {
            setAvatarPreview(`http://localhost:8081/images/${res.data.image}?t=${new Date().getTime()}`);
        }

        alert("Profile saved successfully!");
        setAdminAvatarFile(null); // Reset file input
      } else {
        
        // --- NEW: THE GHOST ID ASSASSIN ---
        // If the server says the ID mismatches, we clear the local storage and force a logout
        if (res.data.message && (res.data.message.includes("mismatch") || res.data.message.includes("No user found"))) {
            alert("System detected outdated user data. Logging you out to refresh your session.");
            
            logout(); // Triggers your context function to delete the ghost user from localStorage
            
            // Redirect to your login screen (Change '/' to '/login' if your login page is on a different route)
            window.location.href = '/'; 
        } else {
            // Normal error alert
            alert("Failed to save: " + res.data.message);
        }
      }
      
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Server Error: Could not save profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="main-content">
        
        <div className="settings-wrapper">
          
          <div className="settings-page-header">
            <h1>Profile Settings</h1>
            <p>Update your personal administrator details.</p>
          </div>

          <div className="settings-body">
             <AdminProfile 
                name={adminName}
                profilePicPreview={avatarPreview}
                onNameChange={handleNameChange}
                onImageChange={handleImageChange}
             />
          </div>

          <div className="settings-footer-bar">
            <button className="btn-save-primary" onClick={initiateSave} disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>

          <div className="copyright-text">
            © 2026 Attendance Management System. All sessions are logged for security.
          </div>

        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <FaSave className="modal-icon success" />
              <h3>Confirm Save</h3>
            </div>
            <div className="modal-body">
              <p>Save these profile changes?</p>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>No, Cancel</button>
              <button className="btn-confirm btn-primary" onClick={performSave}>
                Yes, Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;