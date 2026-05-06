import React from 'react';
import { FaUniversity, FaImage } from 'react-icons/fa';

const GeneralSettings = () => {
  return (
    <div className="settings-card">
      <div className="card-title">
        <FaUniversity className="card-icon" />
        <h3>General Settings</h3>
      </div>
      
      {/* Institution Name */}
      <div className="form-group">
        <label>Institution Name</label>
        <input 
          type="text" 
          defaultValue="University of Excellence" 
          className="form-input"
        />
      </div>

      {/* Logo Upload */}
      <div className="form-group">
        <label>Institution Logo</label>
        <div className="logo-upload-group">
          <div className="logo-preview">
            <FaImage />
          </div>
          <button className="btn-outline-sm">Change Logo</button>
        </div>
      </div>

      {/* Timezone */}
      <div className="form-group">
        <label>Timezone</label>
        <select defaultValue="UTC+0" className="form-select">
          <option value="UTC+0">Universal Coordinated Time (UTC+0)</option>
          <option value="UTC+8">Philippine Standard Time (UTC+8)</option>
          <option value="UTC-5">Eastern Standard Time (EST)</option>
        </select>
      </div>
    </div>
  );
};

export default GeneralSettings;