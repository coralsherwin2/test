import React from 'react';
import { FaPause, FaPlay } from "react-icons/fa";
import './UserComponents.css';

const BreakActionsCard = ({ 
  onBreakStart, 
  onBreakEnd, 
  isOnBreak, 
  hasStartedBreakToday, 
  hasEndedBreakToday, 
  isClockedIn 
}) => {

  // Disabled if NOT clocked in OR already used break OR currently on it
  const isStartDisabled = !isClockedIn || hasStartedBreakToday || isOnBreak;

  // Disabled if NOT currently on break OR already finished break for the day
  const isEndDisabled = !isOnBreak || hasEndedBreakToday;

  return (
    <div className="dashboard-card break-actions-card">
      <h5 className="section-title">BREAK TIME</h5>
      
      <button 
        className={`action-btn ${isStartDisabled ? 'btn-disabled' : 'btn-yellow'}`} 
        onClick={onBreakStart}
        disabled={isStartDisabled}
      >
        <FaPause size={20} />
        <span>Break Start</span>
      </button>

      <button 
        className={`action-btn ${isEndDisabled ? 'btn-disabled' : 'btn-light'}`} 
        onClick={onBreakEnd}
        disabled={isEndDisabled}
      >
        <FaPlay size={20} style={{marginLeft: '5px'}} />
        <span>Break End</span>
      </button>

      <p className="note-text">
        {hasEndedBreakToday 
          ? "You have completed your break for today." 
          : isOnBreak 
            ? "You are currently on break. Click 'Break End' to resume." 
            : !isClockedIn 
              ? "You must Time In before taking a break." 
              : "You can take a break whenever you are ready."}
      </p>
    </div>
  );
};

export default BreakActionsCard;