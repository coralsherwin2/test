import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../../components/UsersProfile/UserProfilePageCard.css'; // Ensure path is correct

const UserProfilePageCard = () => {
  // --- 1. STATE ---
  const [userData, setUserData] = useState({
    id: '',
    firstName: '',
    middleName: '',
    lastName: '',
    userId: '',
    role: '',
  });

  // Default fallback image if they don't have one
  const [avatarPreview, setAvatarPreview] = useState('https://via.placeholder.com/150?text=Upload');
  const [avatarFile, setAvatarFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- 2. LOAD USER DATA ON MOUNT ---
  useEffect(() => {
    const storedUser = localStorage.getItem('employee_data');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      
      setUserData({
        id: parsedUser.user_id || parsedUser.id,
        firstName: parsedUser.first_name || '',
        middleName: parsedUser.middle_name || '',
        lastName: parsedUser.last_name || '',
        userId: parsedUser.username || '',
        role: parsedUser.category_name || 'Employee',
      });

      const picFilename = parsedUser.image || parsedUser.profile_pic;
      if (picFilename) {
        setAvatarPreview(`http://localhost:8081/images/${picFilename}?t=${new Date().getTime()}`);
      }
    }
  }, []);

  // --- 3. HANDLERS ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file)); 
    }
  };

  // --- 4. SAVE TO DATABASE ---
  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('id', userData.id);
      formData.append('first_name', userData.firstName);
      formData.append('middle_name', userData.middleName);
      formData.append('last_name', userData.lastName);
      
      if (avatarFile) {
        formData.append('image', avatarFile); 
      }

      const res = await axios.put('http://localhost:8081/api/update-user-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.status === "Success") {
        const currentData = JSON.parse(localStorage.getItem('employee_data'));
        const newProfilePic = res.data.image || currentData.image || currentData.profile_pic;

        const updatedData = {
            ...currentData,
            first_name: userData.firstName,
            middle_name: userData.middleName,
            last_name: userData.lastName,
            image: newProfilePic,
            profile_pic: newProfilePic
        };
        localStorage.setItem('employee_data', JSON.stringify(updatedData));
        window.dispatchEvent(new Event('storage'));

        alert("Profile saved successfully!");
        setAvatarFile(null); 
      } else {
        alert("Failed to save: " + res.data.message);
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Server Error: Could not save profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    window.location.reload(); 
  };

  const displayName = `${userData.firstName} ${userData.lastName}`.trim() || 'User';

  return (
    <div className="profile-card-wrapper">

      {/* 1. OVERLAPPING AVATAR (Now separated from text!) */}
      <div className="profile-avatar-container">
        <div className="profile-avatar-bg">
          <label htmlFor="profilePicUpload" className="clickable-avatar-label" title="Change Profile Picture">
            <img
              src={avatarPreview}
              alt="Profile"
              className="profile-avatar-img"
              // Fallback if the image link is broken
              onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Image'; }} 
            />
          </label>
          <input
            type="file"
            id="profilePicUpload"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImageChange}
          />
        </div>
      </div>

      {/* 2. TEXT HEADER */}
      <div className="profile-text-header">
        <h2>{displayName}</h2>
        <p>{userData.role}</p>
      </div>

      {/* 3. FORM BODY */}
      <div className="profile-form-body">
        
        {/* ROW 1: 3-Part Name */}
        <div className="profile-form-row">
          <div className="profile-form-group">
            <label>First Name</label>
            <input type="text" name="firstName" value={userData.firstName} onChange={handleInputChange} />
          </div>
          <div className="profile-form-group">
            <label>Middle Name</label>
            <input type="text" name="middleName" value={userData.middleName} onChange={handleInputChange} placeholder="Optional" />
          </div>
          <div className="profile-form-group">
            <label>Last Name</label>
            <input type="text" name="lastName" value={userData.lastName} onChange={handleInputChange} />
          </div>
        </div>

        {/* ROW 2: User ID */}
        <div className="profile-form-row">
          <div className="profile-form-group">
            <label>User ID</label>
            <input type="text" name="userId" value={userData.userId} disabled />
            <span className="profile-help-text">
              ID is locked and managed by administration.
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="profile-actions">
          <button type="button" className="btn-profile-cancel" onClick={handleCancel} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="btn-profile-save" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default UserProfilePageCard;