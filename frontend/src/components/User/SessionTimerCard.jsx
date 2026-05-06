import React, { useState, useEffect } from 'react';
import { BiLoaderCircle } from "react-icons/bi";
import './UserComponents.css';

const SessionTimerCard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    // Cleanup interval on unmount
    return () => clearInterval(timer);
  }, []);

  // Formatters
  const timeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateString = currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Specific styles for the yellow accent border
  const cardStyle = {
    borderLeft: '8px solid #FFC107',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    minHeight: '250px' // Ensure height matches the image roughly
  };

  return (
    <div className="user-card" style={cardStyle}>
      <h5 className="section-title" style={{textAlign: 'center', color: '#888', marginBottom: '10px'}}>CURRENT SESSION TIME</h5>
      
      <h1 style={{ fontSize: '64px', fontWeight: '800', color: '#222', margin: '10px 0', lineHeight: 1 }}>
        {timeString}
      </h1>
      
      <p style={{ fontSize: '18px', fontWeight: '600', color: '#555', marginBottom: '20px' }}>
        {dateString}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#888', fontSize: '14px' }}>
        <BiLoaderCircle className="spin-icon" /> {/* You might need to add a simple spin animation css */}
        <span>Auto-syncing with server time</span>
      </div>
    </div>
  );
};

export default SessionTimerCard;