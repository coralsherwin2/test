import React, { useState } from 'react';
import Calendar from 'react-calendar';

// 1. Import standard styles
import 'react-calendar/dist/Calendar.css';
// 2. Import our custom yellow theme overrides
import './CalendarWidget.css'; 

const CalendarWidget = () => {
  const [date, setDate] = useState(new Date());

  return (
    <div className="dash-card" style={{backgroundColor: '#FFC107', border: 'none'}}>
      
      {/* Widget Header */}
      <h3 style={{fontSize: '18px', fontWeight: '800', marginBottom: '5px', color: '#000'}}>
        Academic Calendar
      </h3>
      <p style={{fontSize: '14px', fontWeight: '600', marginBottom: '15px', color: '#333'}}>
        Start of 2nd Semester, SY 2025-2026
      </p>
      
      {/* The Actual Functional Calendar */}
      <div className="calendar-wrapper">
        <Calendar 
          onChange={setDate} 
          value={date} 
          prev2Label={null} // Hides the "Previous Year" button for a cleaner look
          next2Label={null} // Hides the "Next Year" button
        />
      </div>

    </div>
  );
};

export default CalendarWidget;