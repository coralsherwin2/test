import React, { useState } from 'react';
import { FaTools } from 'react-icons/fa';

const AttendanceRules = () => {
  // State for Working Days interaction
  const [days, setDays] = useState({
    Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, 
    Sat: false, Sun: false
  });

  const toggleDay = (day) => {
    setDays(prev => ({ ...prev, [day]: !prev[day] }));
  };

  return (
    <div className="settings-card">
      <div className="card-title">
        <FaTools className="card-icon" />
        <h3>Attendance Rules</h3>
      </div>

      {/* Grace Period */}
      <div className="form-group">
        <label>Grace Period (Minutes)</label>
        <input 
          type="number" 
          defaultValue="15" 
          className="form-input"
        />
        <span className="help-text">Time allowed after session start before marking as late.</span>
      </div>

      {/* Auto Checkout */}
      <div className="form-group">
        <label>Auto-checkout Time</label>
        <input 
          type="time" 
          defaultValue="18:00" 
          className="form-input"
        />
      </div>

      {/* Working Days Chips */}
      <div className="form-group">
        <label>Working Days</label>
        <div className="days-container">
          {Object.keys(days).map((day) => (
            <div 
              key={day} 
              className={`day-chip ${days[day] ? 'active' : ''}`}
              onClick={() => toggleDay(day)}
            >
              <input 
                type="checkbox" 
                checked={days[day]} 
                readOnly 
                style={{ pointerEvents: 'none' }} // Let the div handle the click
              />
              <span>{day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AttendanceRules;