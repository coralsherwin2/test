import React from 'react';
import { FaBell } from 'react-icons/fa';

const NotificationPreferences = () => {
  return (
    <div className="settings-card">
      <div className="card-title">
        <FaBell className="card-icon" />
        <h3>Notification Preferences</h3>
      </div>

      <div className="checkbox-group">
        <input type="checkbox" id="check1" defaultChecked />
        <div>
          <label htmlFor="check1">Email alerts for absent staff</label>
          <p>Notify department heads when staff fail to clock in.</p>
        </div>
      </div>

      <div className="checkbox-group">
        <input type="checkbox" id="check2" defaultChecked />
        <div>
          <label htmlFor="check2">Daily summary reports</label>
          <p>Send automated PDF summary of attendance at 6 PM.</p>
        </div>
      </div>

      <div className="checkbox-group">
        <input type="checkbox" id="check3" />
        <div>
          <label htmlFor="check3">Weekly system health alerts</label>
          <p>Receive technical status updates every Monday.</p>
        </div>
      </div>
    </div>
  );
};

export default NotificationPreferences;