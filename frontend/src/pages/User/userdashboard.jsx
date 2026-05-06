import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom'; 
import axios from 'axios'; 
import { useAuth } from '../../context/AuthContext'; 

// Components
import UserHeader from '../../components/User/UserHeader';
import UserProfileCard from '../../components/User/UserProfileCard';
import SessionTimerCard from '../../components/User/SessionTimerCard';
import AttendanceHistoryCard from '../../components/User/AttendanceHistoryCard';
import DailyActionsCard from '../../components/User/DailyActionsCard';
import BreakActionsCard from '../../components/User/BreakActionsCard';
import UserProgressBar from '../../components/User/UserProgressBar'; 
import UserFooter from '../../components/User/UserFooter';

// Styles
import '../../components/user/UserComponents.css';
import './UserDashboard.css';

const UserDashboard = () => {
    const navigate = useNavigate();
    const { user, loading } = useAuth(); 
    
    // State Management
    const [historyData, setHistoryData] = useState([]);
    const [isClockedIn, setIsClockedIn] = useState(false); 
    const [isOnBreak, setIsOnBreak] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false); 

    // ✅ Progress Data: Fetched here and passed down
    const [progressData, setProgressData] = useState({ rendered: 0, required: 0 });

    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: null }); 
    const [hasTimedInToday, setHasTimedInToday] = useState(false);
    const [hasTimedOutToday, setHasTimedOutToday] = useState(false);
    const [hasStartedBreakToday, setHasStartedBreakToday] = useState(false);
    const [hasEndedBreakToday, setHasEndedBreakToday] = useState(false);

    // Redirect if session is lost
    useEffect(() => {
        if (!loading && !user) navigate('/'); 
    }, [user, loading, navigate]);

    /**
     * ✅ Main Fetch Function
     * Fetches History, Status, and Progress in one go.
     */
    const fetchDashboardData = useCallback(async () => {
        if (!user?.user_id) return;

        try {
            // 1. Fetch Attendance History & Daily Status
            const histRes = await axios.get(`http://localhost:8081/api/attendance/history/${user.user_id}`);
            if (histRes.data.Status === "Success") {
                const rawData = histRes.data.Result;
                const formattedData = rawData.map(record => ({
                    date: record.log_date, 
                    timeIn: record.time_in,
                    timeOut: record.time_out || '--', 
                    breakIn: record.break_start || '--',
                    breakEnd: record.break_end || '--'
                }));
                setHistoryData(formattedData);

                if (rawData.length > 0) {
                    const latest = rawData[0];
                    const latestDate = new Date(latest.log_date);
                    const today = new Date();
                    const isToday = latestDate.toDateString() === today.toDateString();

                    if (isToday) {
                        setHasTimedInToday(true); 
                        setHasTimedOutToday(!!latest.time_out);
                        setHasStartedBreakToday(!!latest.break_start);
                        setHasEndedBreakToday(!!latest.break_end);
                        setIsOnBreak(!!(latest.break_start && !latest.break_end && !latest.time_out));
                    } else {
                        setHasTimedInToday(false);
                        setHasTimedOutToday(false);
                        setHasStartedBreakToday(false);
                        setHasEndedBreakToday(false);
                        setIsOnBreak(false);
                    }
                }
            }

            // 2. Fetch Clock-in Toggle Status
            const statRes = await axios.get(`http://localhost:8081/api/attendance/status/${user.user_id}`);
            if (statRes.data.Status === "Success") {
                setIsClockedIn(statRes.data.isTimedIn);
            }

            // 3. ✅ Fetch Progress Data (Live Rendering from DB)
            const progRes = await axios.get(`http://localhost:8081/api/user/progress/${user.user_id}`);
            if (progRes.data.Status === "Success") {
                setProgressData({
                    rendered: progRes.data.rendered || 0,
                    required: progRes.data.required || 0
                });
            }

        } catch (err) {
            console.error("Dashboard Fetch Error:", err);
        }
    }, [user]);

    // Refresh data on trigger or user change
    useEffect(() => { 
        fetchDashboardData(); 
    }, [fetchDashboardData, refreshTrigger]);

    // Handle button clicks
    const triggerAction = (type) => {
        if (type === 'TIME_IN' && hasTimedInToday) return alert("You have already recorded a Time In for today.");
        setModalConfig({ isOpen: true, type });
    };

    // Confirm Modal Action
    const handleConfirmAction = async () => {
        if (isProcessing) return; 
        setIsProcessing(true);

        let endpoint = '';
        switch (modalConfig.type) {
            case 'TIME_IN': endpoint = 'clock-in'; break;
            case 'TIME_OUT': endpoint = 'clock-out'; break;
            case 'BREAK_START': endpoint = 'break-start'; break;
            case 'BREAK_END': endpoint = 'break-end'; break;
            default: setIsProcessing(false); return;
        }

        try {
            const res = await axios.post(`http://localhost:8081/api/attendance/${endpoint}`, { 
                user_id: user.user_id 
            });

            if (res.data.Status === "Success") {
                setRefreshTrigger(prev => prev + 1); // Triggers re-fetch
                setModalConfig({ isOpen: false, type: null }); 
            } else {
                alert(res.data.Error || "Action failed");
            }
        } catch (err) {
            console.error("Action Error:", err);
            alert("Connection Error. Check backend server.");
        } finally {
            setIsProcessing(false);
        }
    };

    const getModalActionText = () => {
        const map = { TIME_IN: "Time In", TIME_OUT: "Time Out", BREAK_START: "Break Start", BREAK_END: "Break End" };
        return map[modalConfig.type] || "";
    };

    if (loading || !user) return <div className="loading-screen">Authenticating Session...</div>;

    // Determine if Progress Bar should show (OJT, SA, SHS have IDs 2, 3, 4)
    const showProgress = [2, 3, 4].includes(user.role_id) || user.category_name !== 'System Administrator';

    return (
        <div className="user-dashboard-container">
            <UserHeader />
            <main className="dashboard-content-wrapper">
                <UserProfileCard user={user} isClockedIn={isClockedIn} />
                
                <div className="dashboard-grid">
                    <div className="grid-column-left">
                        {/* ✅ PROGRESS BAR: Receives data from the Dashboard state */}
                        {showProgress && (
                           <UserProgressBar 
                             rendered={progressData.rendered} 
                             required={progressData.required} 
                           />
                        )}
                        <SessionTimerCard />
                        <AttendanceHistoryCard historyData={historyData} />
                    </div>
                    
                    <div className="grid-column-right">
                        <DailyActionsCard 
                          onTimeIn={() => triggerAction('TIME_IN')} 
                          onTimeOut={() => triggerAction('TIME_OUT')} 
                          isClockedIn={isClockedIn}
                          hasTimedInToday={hasTimedInToday} 
                          hasTimedOutToday={hasTimedOutToday}
                          userCategory={user.category_name}
                        />
                        <hr className="right-column-divider" />
                        <BreakActionsCard 
                          onBreakStart={() => triggerAction('BREAK_START')}
                          onBreakEnd={() => triggerAction('BREAK_END')}
                          isOnBreak={isOnBreak}
                          hasStartedBreakToday={hasStartedBreakToday}
                          hasEndedBreakToday={hasEndedBreakToday}
                          isClockedIn={isClockedIn}
                        />
                    </div>
                </div>
                <UserFooter />
            </main>

            {/* Confirmation Modal */}
            {modalConfig.isOpen && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal">
                        <div className="modal-icon-wrapper"><span className="warning-icon">!</span></div>
                        <h2 className="modal-title">Confirm Attendance</h2>
                        <p className="modal-text">Record <strong>{getModalActionText()}</strong> for today?</p>
                        <div className="modal-actions">
                            <button className="modal-btn cancel-btn" disabled={isProcessing} onClick={() => setModalConfig({ isOpen: false, type: null })}>
                                Cancel
                            </button>
                            <button className="modal-btn confirm-btn" onClick={handleConfirmAction} disabled={isProcessing}>
                                {isProcessing ? "Saving..." : "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;