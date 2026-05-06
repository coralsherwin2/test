import React from 'react';
import { FaUserFriends, FaUserCheck, FaUserTimes, FaBuilding } from 'react-icons/fa';
import './StatsCards.css'; 

const StatsCards = ({ stats, loading }) => {
  
  const getValue = (value) => {
    return loading ? "..." : (value || 0);
  };

  const cards = [
    { 
      title: 'Total Users', 
      value: getValue(stats?.totalEmployees), 
      icon: <FaUserFriends />, 
      color: '#F4F6F9', 
      iconColor: '#3b82f6' // Blue
    },
    { 
      title: 'Present Today', 
      value: getValue(stats?.present), 
      icon: <FaUserCheck />, 
      color: '#F4F6F9', 
      iconColor: '#10b981' // Green
    },
    { 
      title: 'Absent Today', 
      value: getValue(stats?.absent), 
      icon: <FaUserTimes />, 
      color: '#F4F6F9', 
      iconColor: '#ef4444' // Red
    },
    { 
      title: 'Categories', 
      value: getValue(stats?.activeDepartments), 
      icon: <FaBuilding />, 
      color: '#F4F6F9', 
      iconColor: '#f59e0b', // Yellow/Orange
      sub: 'Operational' 
    },
  ];

  return (
    // ✅ FOOLPROOF FIX: We are forcing the 2-column grid directly in the HTML
    <div 
      className="stats-grid" 
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)', 
        gap: '20px',
        marginBottom: '25px',
        width: '100%'
      }}
    >
      {cards.map((card, index) => (
        <div key={index} className="stat-card">
          <div className="stat-info">
            <span className="stat-title">{card.title}</span>
            <h3 className="stat-value">{card.value}</h3>
            {card.sub && <span className="stat-sub">{card.sub}</span>}
          </div>
          
          <div className="stat-icon" style={{ color: card.iconColor }}>
            {card.icon}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;