import React, { useEffect, useState } from 'react';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import './UserComponents.css'; 

// ✅ FIX: Added both isClockedIn AND isTimedIn to the props so it catches the signal perfectly!
const UserProfileCard = ({ user, isClockedIn, isTimedIn }) => {
  
  // Evaluates to true if either prop says they are clocked in
  const currentlyIn = isClockedIn === true || isTimedIn === true;

  // Bulletproof Fallback: If 'user' prop is missing, grab it from LocalStorage
  const [safeUser, setSafeUser] = useState(user);

  useEffect(() => {
    if (!user || !user.first_name) {
      const stored = localStorage.getItem('user_data') || localStorage.getItem('employee_data');
      if (stored) {
        setSafeUser(JSON.parse(stored));
      }
    } else {
      setSafeUser(user);
    }
  }, [user]);

  // Safe Data Extraction
  const fullName = safeUser ? `${safeUser.first_name || ''} ${safeUser.last_name || ''}`.trim() || safeUser.username : "Loading...";
  const categoryName = safeUser?.category_name || "N/A";
  const employeeId = safeUser?.username || "N/A";
  
  let profilePic = "https://via.placeholder.com/80";
  if (safeUser?.profile_pic) {
      profilePic = `http://localhost:8081/images/${safeUser.profile_pic}`;
  }

  // Styles
  const styles = {
    card: {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      marginBottom: '25px', backgroundColor: '#fff', padding: '20px 30px',
      borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)'
    },
    leftSide: { display: 'flex', alignItems: 'center', gap: '20px' },
    avatar: {
      width: '80px', height: '80px', borderRadius: '50%',
      objectFit: 'cover', border: '3px solid #FFC107',
    },
    info: { display: 'flex', flexDirection: 'column', gap: '5px' },
    name: { fontSize: '24px', fontWeight: '700', color: '#333', margin: 0 },
    details: { display: 'flex', gap: '20px', fontSize: '16px', color: '#555', fontWeight: '600' },
    categorySpan: { color: '#FFC107' },
    badge: {
      display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
      borderRadius: '50px', fontWeight: '700', fontSize: '14px',
      // ✅ Now uses the `currentlyIn` variable
      border: currentlyIn ? '1px solid #4CAF50' : '1px solid #FF5252',
      backgroundColor: currentlyIn ? '#E8F5E9' : '#FFEBEE',
      color: currentlyIn ? '#2E7D32' : '#FF1744',
      transition: 'all 0.3s ease'
    }
  };

  return (
    <div className="dashboard-card user-profile-card" style={styles.card}>
      <div style={styles.leftSide}>
        <img 
            src={profilePic} 
            alt={fullName} 
            style={styles.avatar} 
            onError={(e) => { e.target.src = "https://via.placeholder.com/80"; }} 
        />
        <div style={styles.info}>
          <h2 style={styles.name}>{fullName}</h2>
          <div style={styles.details}>
             <span>Category: <span style={styles.categorySpan}>{categoryName}</span></span>
             <span>Employee ID: {employeeId}</span>
          </div>
        </div>
      </div>

      <div className="profile-right">
        <div style={styles.badge}>
            {currentlyIn ? (
                <>
                    <FaCheckCircle size={18} /> 
                    <span>CURRENTLY CLOCKED IN</span>
                </>
            ) : (
                <>
                    <FaTimesCircle size={18} /> 
                    <span>CURRENTLY CLOCKED OUT</span>
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default UserProfileCard;