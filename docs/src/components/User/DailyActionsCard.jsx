import React, { useState } from 'react';
import { FiLogIn, FiLogOut, FiSun, FiMoon, FiClock } from "react-icons/fi";
import './UserComponents.css';

const DailyActionsCard = ({ onTimeIn, onTimeOut, isClockedIn, userCategory }) => {
  const [halfDayMode, setHalfDayMode] = useState('none'); // 'none', 'AM', 'PM'

  // ✅ Logic: Student Assistants (S.A.) do not have Half-day options
  const isSA = userCategory === 'Student Assistance';
  const showSelector = !isClockedIn && !isSA;

  const handleTimeIn = () => {
    // Pass the halfDayMode to the parent function (which triggers the Axios call)
    onTimeIn(halfDayMode);
  };

  return (
    <div className="dashboard-card daily-actions-card" style={{ padding: '20px', borderRadius: '15px', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h5 className="section-title" style={{ margin: 0, fontSize: '12px', fontWeight: '800', color: '#64748b', letterSpacing: '1px' }}>
          DAILY ATTENDANCE
        </h5>
        <FiClock color="#64748b" />
      </div>
      
      {/* ✅ MODE SELECTOR: Only for OJT and SHS */}
      {showSelector && (
        <div className="half-day-selector" style={{ marginBottom: '15px', display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => setHalfDayMode(halfDayMode === 'AM' ? 'none' : 'AM')}
            className={`mode-btn ${halfDayMode === 'AM' ? 'active' : ''}`}
            style={{ 
              flex: 1, padding: '10px', borderRadius: '10px', cursor: 'pointer', 
              transition: 'all 0.2s', fontSize: '11px', fontWeight: '700',
              border: halfDayMode === 'AM' ? '2px solid #3b82f6' : '1px solid #e2e8f0', 
              background: halfDayMode === 'AM' ? '#eff6ff' : '#fff',
              color: halfDayMode === 'AM' ? '#1d4ed8' : '#64748b'
            }}
          >
            <FiSun style={{ marginBottom: '2px' }} /><br/>1st Half (AM)
          </button>
          <button 
            onClick={() => setHalfDayMode(halfDayMode === 'PM' ? 'none' : 'PM')}
            className={`mode-btn ${halfDayMode === 'PM' ? 'active' : ''}`}
            style={{ 
              flex: 1, padding: '10px', borderRadius: '10px', cursor: 'pointer', 
              transition: 'all 0.2s', fontSize: '11px', fontWeight: '700',
              border: halfDayMode === 'PM' ? '2px solid #6366f1' : '1px solid #e2e8f0', 
              background: halfDayMode === 'PM' ? '#eef2ff' : '#fff',
              color: halfDayMode === 'PM' ? '#4338ca' : '#64748b'
            }}
          >
            <FiMoon style={{ marginBottom: '2px' }} /><br/>2nd Half (PM)
          </button>
        </div>
      )}

      {/* TIME IN BUTTON */}
      <button 
        className={`action-btn ${isClockedIn ? 'btn-disabled' : 'btn-dark'}`} 
        onClick={handleTimeIn}
        disabled={isClockedIn} 
        style={{
          width: '100%', padding: '15px', borderRadius: '12px', border: 'none',
          backgroundColor: isClockedIn ? '#f1f5f9' : '#1e293b',
          color: isClockedIn ? '#94a3b8' : '#ffcd00',
          fontWeight: '800', fontSize: '16px', display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: '12px', cursor: isClockedIn ? 'not-allowed' : 'pointer',
          marginBottom: '10px', transition: 'transform 0.1s active'
        }}
      >
        <FiLogIn size={22} />
        <span>{isClockedIn ? 'ALREADY IN' : `TIME IN ${halfDayMode !== 'none' ? `(${halfDayMode})` : ''}`}</span>
      </button>

      {/* TIME OUT BUTTON */}
      <button 
        className={`action-btn ${!isClockedIn ? 'btn-disabled' : 'btn-light'}`} 
        onClick={onTimeOut}
        disabled={!isClockedIn}
        style={{
          width: '100%', padding: '15px', borderRadius: '12px', border: '2px solid #e2e8f0',
          backgroundColor: !isClockedIn ? '#fff' : '#fff',
          color: !isClockedIn ? '#cbd5e1' : '#1e293b',
          fontWeight: '800', fontSize: '16px', display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: '12px', cursor: !isClockedIn ? 'not-allowed' : 'pointer'
        }}
      >
        <FiLogOut size={22} />
        <span>TIME OUT</span>
      </button>

      <p className="note-text" style={{ textAlign: 'center', fontSize: '11px', marginTop: '15px', color: '#94a3b8', fontWeight: '500' }}>
        {isClockedIn 
          ? "✅ Log active. Total hours will be calculated at checkout." 
          : isSA 
            ? "✨ S.A. Flexible rendering active." 
            : "⚠️ Choose AM/PM if rendered time is only half-day."}
      </p>
    </div>
  );
};

export default DailyActionsCard;