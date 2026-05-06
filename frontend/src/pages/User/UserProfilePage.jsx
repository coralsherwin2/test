import React from 'react';
import UserHeader from '../../components/User/UserHeader'; // Adjust path if needed
import UserProfilePageCard from '../../components/UsersProfile/UserProfilePageCard'; 
import backgroundImage from '../../assets/images/UserProfileBg.png'; 

const UserProfilePage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <UserHeader />
      
      {/* Main Background Area */}
      <main
        style={{
          flex: 1, 
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',       
          justifyContent: 'center',   
          padding: '40px 20px',
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Page Titles - Increased marginBottom to 130px to make room for the avatar */}
        <div style={{ textAlign: 'center', color: 'white', marginBottom: '130px' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0' }}>
                User Profile Settings
            </h1>
            <p style={{ color: '#d1d5db', marginTop: '10px', fontSize: '1.1rem' }}>
                Manage your personal information and account sereneness.
            </p>
        </div>

        {/* The Card */}
        <UserProfilePageCard />
      </main>
    </div>
  );
};

export default UserProfilePage;