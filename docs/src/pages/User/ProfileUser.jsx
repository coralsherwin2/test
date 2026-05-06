import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext'; 
import UserHeader from '../../components/User/UserHeader'; 
import './ProfileUser.css'; 

const ProfileUser = () => {
  const { user, setUser, loading } = useAuth(); // Ensure setUser is extracted from context
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  // Local states for editing
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize form with user data
 useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        middle_name: user.middle_name || '',
        last_name: user.last_name || ''
      });
      // Show existing profile pic or placeholder
      if (user.profile_pic) {
        setPreviewUrl(`http://localhost:8081/images/${user.profile_pic}`);
      }
    }
  }, [user]);

  const handleImageClick = () => fileInputRef.current.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user?.user_id) return;
    setIsSaving(true);

    const data = new FormData();
    data.append('id', user.user_id);
    data.append('first_name', formData.first_name);
    data.append('middle_name', formData.middle_name);
    data.append('last_name', formData.last_name);
    if (selectedFile) data.append('image', selectedFile);

    try {
      const res = await axios.put('http://localhost:8081/api/update-user-profile', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.status === "Success") {
        // Update local storage and context so Header and Dashboard update immediately
        const updatedUser = { 
          ...user, 
          ...formData, 
          profile_pic: res.data.image || user.profile_pic 
        };
        localStorage.setItem('user_data', JSON.stringify(updatedUser));
        if (setUser) setUser(updatedUser); // Update context if available
        
        alert("Profile updated successfully!");
        navigate('/userdashboard');
      }
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || !user) return <div className="loading-screen">Loading Profile...</div>;

  const displayName = `${formData.first_name} ${formData.last_name}`.trim() || "User";

  return (
    <div className="profile-page-wrapper1">
      <UserHeader /> 
      <div className="profile-container2">
        <div className="header-text">
          <h1>User Profile Settings</h1>
          <p>Manage your personal information and account security.</p>
        </div>

        <div className="profile-card">
          <div className="avatar-section">
            <div className="avatar-circle" onClick={handleImageClick}>
              {previewUrl ? (
                <img src={previewUrl} alt="Profile" className="avatar-img" />
              ) : (
                <div className="avatar-placeholder"></div>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept="image/*" />
            <h2 className="username">{displayName}</h2>
          </div>

          <form className="profile-form">
            <div className="form-row">
              <div className="input-group">
                <label>First Name</label>
                <input type="text" name="first_name" value={formData.first_name} onChange={handleInputChange} />
              </div>
              <div className="input-group">
                <label>Middle Name</label>
                <input type="text" name="middle_name" value={formData.middle_name} onChange={handleInputChange} placeholder="Optional" />
              </div>
              <div className="input-group">
                <label>Last Name</label>
                <input type="text" name="last_name" value={formData.last_name} onChange={handleInputChange} />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group full-width">
                <label>Employee ID</label> {/* Changed label from User ID to Employee ID */}
                <input 
                  type="text" 
                  value={user.employee_id || user.user_id || ''} 
                  className="locked-input" 
                />
                <small>ID is locked and managed by administration.</small>
              </div>
            </div>

            <div className="button-group">
              <button type="button" className="btn-cancel" onClick={() => navigate('/userdashboard')}>Cancel</button>
              <button type="button" className="btn-save" onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileUser;