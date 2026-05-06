import React, { useState, useEffect } from 'react';

const SessionTimer = () => {
  // 1. Set up a state to hold the current date/time
  const [currentTime, setCurrentTime] = useState(new Date());

  // 2. Use an effect to update the time every second
  useEffect(() => {
    const timerId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Cleanup function: clears the timer if the user leaves the dashboard
    return () => clearInterval(timerId);
  }, []);

  // 3. Format the Time (e.g., "12:50:21 PM")
  const formattedTime = currentTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  // 4. Format the Date (e.g., "Thursday, January 28, 2026")
  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Styles specific to the yellow bar layout
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 0',
    borderLeft: '8px solid #FFC107', // The yellow bar on the left
    backgroundColor: '#ffffff', // Added a default background so it pops on the dashboard
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
  };

  return (
    <div className="dash-card" style={containerStyle}>
      <p style={{fontSize: '14px', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase', color: '#888'}}>
        Current Session Time
      </p>
      
      {/* Dynamic Time */}
      <h1 style={{fontSize: '64px', fontWeight: '700', margin: '10px 0', color: '#000'}}>
        {formattedTime}
      </h1>
      
      {/* Dynamic Date */}
      <p style={{fontSize: '18px', fontWeight: '600', color: '#333'}}>
        {formattedDate}
      </p>

      <div style={{marginTop: '20px', color: '#999', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px'}}>
        <span style={{ animation: 'spin 2s linear infinite' }}>↻</span> Auto-syncing with server time
      </div>
    </div>
  );
};

export default SessionTimer;