import React from 'react';

const ProfileHeader = ({ isTimedIn, user }) => {
  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#fff',
      padding: '20px 30px',
      borderRadius: '12px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
      marginBottom: '20px'
    },
    userSection: { display: 'flex', alignItems: 'center', gap: '20px' },
    avatarWrapper: {
      width: '65px', 
      height: '65px', 
      borderRadius: '50%', 
      border: '3px solid #FFC107', 
      overflow: 'hidden',
      backgroundColor: '#f0f0f0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    avatar: {
      width: '100%', 
      height: '100%', 
      objectFit: 'cover'
    },
    name: { fontSize: '22px', fontWeight: '700', color: '#333', margin: 0 },
    details: { fontSize: '14px', color: '#666', marginTop: '4px', fontWeight: '500' },
    category: { color: '#FBC02D', fontWeight: 'bold' },
    
    // Base badge styles
    statusBadge: {
      padding: '10px 25px',
      borderRadius: '50px',
      fontWeight: '700',
      fontSize: '14px',
      textTransform: 'uppercase',
      transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', // Added pop animation
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }
  };

  // Dynamic styles that update instantly when isTimedIn changes
  const dynamicBadgeStyle = {
    ...styles.statusBadge,
    border: isTimedIn ? '1px solid #4CAF50' : '1px solid #FF5252',
    backgroundColor: isTimedIn ? '#E8F5E9' : '#FFEBEE',
    color: isTimedIn ? '#2E7D32' : '#FF1744',
    boxShadow: isTimedIn ? '0 2px 10px rgba(76, 175, 80, 0.2)' : 'none'
  };

  return (
    <div style={styles.container}>
      <div style={styles.userSection}>
        <div style={styles.avatarWrapper}>
          <img 
            src={user?.profile_pic ? `http://localhost:8081/images/${user.profile_pic}` : "https://via.placeholder.com/150"} 
            alt="Profile" 
            style={styles.avatar}
            // Simple fallback if image fails to load
            onError={(e) => { e.target.src = "https://via.placeholder.com/150"; }} 
          />
        </div>
        <div>
          <h2 style={styles.name}>
            {user ? `${user.first_name} ${user.last_name}` : "Loading User..."}
          </h2>
          <div style={styles.details}>
            Category: <span style={styles.category}>{user?.category_name || "Employee"}</span> 
            &nbsp;&nbsp;|&nbsp;&nbsp; ID: {user?.username || "N/A"}
          </div>
        </div>
      </div>

      {/* This section now correctly watches the isTimedIn prop */}
      <div style={dynamicBadgeStyle}>
        <span style={{ fontSize: '18px' }}>{isTimedIn ? '✓' : 'ⓧ'}</span>
        {isTimedIn ? 'Currently Clocked In' : 'Currently Clocked Out'}
      </div>
    </div>
  );
};

export default ProfileHeader;