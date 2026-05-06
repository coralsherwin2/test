import React from 'react';
import { FaUserTie } from 'react-icons/fa'; 

const AdminProfile = ({ name, profilePicPreview, onNameChange, onImageChange }) => {
  
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onImageChange(e.target.files[0]);
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: '400px' }}>
      
      {/* Header Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <FaUserTie size={22} color="#111827" />
        <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#111827', fontWeight: '700' }}>
          Admin Profile
        </h3>
      </div>

      {/* Name Input */}
      <div className="form-group" style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
          Change Name
        </label>
        <input 
          type="text" 
          value={name} 
          onChange={(e) => onNameChange(e.target.value)}
          style={{ 
            width: '100%', 
            padding: '10px 12px', 
            border: '1px solid #d1d5db', 
            borderRadius: '6px',
            boxSizing: 'border-box',
            fontFamily: 'inherit'
          }}
        />
      </div>

      {/* Image Preview & Styled Upload Button */}
      <div className="form-group" style={{ textAlign: 'center' }}>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#374151', marginBottom: '15px', textAlign: 'left' }}>
          Change Profile Picture
        </label>
        
        {/* The Image Preview */}
        {profilePicPreview ? (
          <img src={profilePicPreview} alt="Admin Preview" />
        ) : (
           <div style={{ width: '120px', height: '120px', borderRadius: '50%', backgroundColor: '#e5e7eb', margin: '0 auto 20px auto' }} />
        )}

        {/* HIDDEN FILE INPUT */}
        <input 
          type="file" 
          id="upload-photo-input" 
          accept="image/*" 
          style={{ display: 'none' }} 
          onChange={handleFileChange} 
        />
        
        {/* VISIBLE STYLED LABEL (Matches the Save Button) */}
        <label htmlFor="upload-photo-input" className="btn-upload">
          Upload New Photo
        </label>
      </div>
      
    </div>
  );
};

export default AdminProfile;