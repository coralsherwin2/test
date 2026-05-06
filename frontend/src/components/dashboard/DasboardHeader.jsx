import React, { useState, useEffect } from 'react';
import { FaUserCircle } from 'react-icons/fa'; // Import a fallback icon

const DashboardHeader = ({ user }) => {
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 0 && hour < 12) setGreeting('Good morning');
    else if (hour >= 12 && hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const todayDate = new Date().toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', weekday: 'long'
  });

  // Safe checks for user data
  const displayName = user?.username || 'Admin';
  const roleName = user?.role_id === 1 ? 'Administrator' : 'Employee';
  
  // Image URL logic (assuming your backend is on localhost:8081)
  const profileImgUrl = user?.profile_pic 
    ? `http://localhost:8081/images/${user.profile_pic}` 
    : null;

  return (
    <div style={styles.headerContainer}>
      
      {/* --- LEFT SIDE: Greeting --- */}
      <div>
        <h1 style={styles.greetingText}>
          {greeting}, {displayName}
        </h1>
        <p style={styles.dateText}>
          Here’s what’s happening with attendance today, {todayDate}.
        </p>
      </div>

      {/* --- RIGHT SIDE: Profile Section --- */}
      <div style={styles.profileSection}>
        
        {/* Name & Role Text */}
        <div style={styles.profileTextContainer}>
          <span style={styles.profileName}>{displayName}</span>
          <span style={styles.profileRole}>{roleName}</span>
        </div>

        {/* Profile Image or Icon */}
        <div style={styles.imageWrapper}>
          {profileImgUrl ? (
            <img 
              src={profileImgUrl} 
              alt="Profile" 
              style={styles.profileImage}
              onError={(e) => {e.target.style.display='none'}} // Hide if broken link
            />
          ) : (
            <FaUserCircle size={45} color="#bdc3c7" />
          )}
        </div>

      </div>
    </div>
  );
};

// --- CSS STYLES (Inline for easy copy-paste) ---
const styles = {
  headerContainer: {
    display: 'flex',            // This makes them sit side-by-side
    justifyContent: 'space-between', // Pushes left to left, right to right
    alignItems: 'center',
    marginBottom: '25px',
    backgroundColor: '#fff',    // Optional: Add background to make it pop
    padding: '15px 20px',       // Optional: Add padding
    borderRadius: '10px',       // Optional: Rounded corners
    boxShadow: '0 2px 5px rgba(0,0,0,0.05)' // Optional: Subtle shadow
  },
  greetingText: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2c3e50',
    margin: 0
  },
  dateText: {
    color: '#7f8c8d',
    marginTop: '5px',
    margin: 0,
    fontSize: '14px'
  },
  profileSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px' // Space between text and image
  },
  profileTextContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end', // Right align text
    marginRight: '5px'
  },
  profileName: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: '16px'
  },
  profileRole: {
    fontSize: '12px',
    color: '#888'
  },
  imageWrapper: {
    width: '45px',
    height: '45px',
    borderRadius: '50%',
    overflow: 'hidden',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    border: '2px solid #ecf0f1'
  },
  profileImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  }
};

export default DashboardHeader;