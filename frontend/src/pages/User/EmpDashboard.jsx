import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; 
import './EmpDashboard.css';

// Component Imports
import EmpHeader from '../../pages/User/EmpHeader';
import ProfileHeader from '../../components/Employees/ProfileHeader';
import SessionTimer from '../../components/Employees/SessionTimer';
import DailyActions from '../../components/Employees/DailyActions';
import AttendanceTable from '../../components/Employees/AttendanceTable';
import CalendarWidget from '../../components/Employees/CalendarWidget';
import DashboardFooter from '../../components/Employees/DashboardFooter';

const EmpDashboard = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null); 
  const [isTimedIn, setIsTimedIn] = useState(false); 
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [loading, setLoading] = useState(true);

  // 1. Initial Load: Get user data from LocalStorage (Supports ALL Roles)
  useEffect(() => {
    // ✅ FIX: Now looks for both employee_data AND user_data
    const storedData = localStorage.getItem('employee_data') || localStorage.getItem('user_data');
    
    if (!storedData) {
      navigate('/'); 
    } else {
      const parsedUser = JSON.parse(storedData);
      setUserData(parsedUser);
    }
  }, [navigate]);

  // 2. Persistent Status Check: Runs on Mount and Refresh
  const checkAttendanceStatus = useCallback(async () => {
    // ✅ FIX: Ensures the refresh logic also checks both keys to prevent "forgetting" OJTs
    const storedString = localStorage.getItem('employee_data') || localStorage.getItem('user_data');
    const storedUser = storedString ? JSON.parse(storedString) : null;
    const userId = userData?.user_id || storedUser?.user_id;

    if (!userId) {
        setLoading(false);
        return;
    }

    try {
      const res = await axios.get(`http://localhost:8081/api/attendance/status/${userId}`);
      if (res.data.Status === "Success") {
        // This ensures headers and buttons stay in the correct state after F5
        setIsTimedIn(res.data.isTimedIn);
      }
    } catch (err) {
      console.error("Critical: Could not sync attendance status", err);
    } finally {
      setLoading(false);
    }
  }, [userData]);

  useEffect(() => {
    checkAttendanceStatus();
  }, [checkAttendanceStatus, refreshTrigger]);

  if (!userData && loading) {
    return (
      <div className="loading-screen" style={{ textAlign: 'center', marginTop: '100px' }}>
        <div className="loader"></div>
        <p style={{ marginTop: '20px', fontWeight: 'bold', color: '#666' }}>Syncing with server...</p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#f4f5f7', minHeight: '100vh' }}>
      {/* Sticky Global Header */}
      <EmpHeader />

      <div className="dashboard-container">
        <div className="dashboard-content">
          
          {/* 1. Profile Info (Status Badge stays green on refresh now) */}
          <ProfileHeader user={userData} isTimedIn={isTimedIn} />

          <div className="dashboard-grid">
            
            {/* Left Column: Stats & Logs */}
            <div className="grid-left">
              <SessionTimer user={userData} refreshTrigger={refreshTrigger} />
              {/* Table will now re-fetch on refresh because it listens to userData */}
              <AttendanceTable user={userData} refreshTrigger={refreshTrigger} />
            </div>

            {/* Right Column: Interaction & Info */}
            <div className="grid-right">
              <DailyActions 
                user={userData} 
                isTimedIn={isTimedIn} 
                setIsTimedIn={setIsTimedIn} 
                onActionSuccess={() => setRefreshTrigger(prev => prev + 1)} 
              />
              <CalendarWidget />
            </div>
            
          </div>

          <DashboardFooter />
        </div>
      </div>
    </div>
  );
};

export default EmpDashboard;