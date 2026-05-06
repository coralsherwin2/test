import React, { useState } from 'react';
import axios from 'axios';
import { FiLogIn, FiLogOut, FiAlertCircle, FiSun, FiMoon } from "react-icons/fi";

const DailyActions = ({ 
    user, 
    isTimedIn, 
    setIsTimedIn, 
    onActionSuccess,
    hasTimedInToday,  
    hasTimedOutToday, 
    todayTimeIn,      
    todayTimeOut,
    userCategory // New Prop: To identify S.A. vs CLA/OJT
}) => {
    
    const [showModal, setShowModal] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);
    const [loading, setLoading] = useState(false);
    
    // ✅ Updated: Removed 'Holiday'
    const [attendanceMode, setAttendanceMode] = useState('none'); 

    // ✅ Logic: Determine if user can take a half-day
    const isSA = userCategory === 'Student Assistance';

    const handleConfirmAction = async () => {
        setLoading(true);
        setShowModal(false);

        const now = new Date();
        const currentTime = now.toTimeString().split(' ')[0]; 
        const currentDate = now.toISOString().slice(0, 10);
        
        const endpoint = pendingAction === 'time_in' ? 'clock-in' : 'clock-out';

        try {
            const res = await axios.post(`http://localhost:8081/api/attendance/${endpoint}`, {
                user_id: user.user_id,
                half_day_mode: attendanceMode 
            });

            if (res.data.Status === "Success" || res.data.status === "Success") {
                setIsTimedIn(pendingAction === 'time_in');
                if (onActionSuccess) onActionSuccess();
            } else {
                alert(res.data.Error || res.data.message || "Action failed");
            }
        } catch (err) {
            console.error(err);
            alert("Server Connection Error");
        } finally {
            setLoading(false);
        }
    };

    const btnStyle = (isDisabled, isDark) => ({
        width: '100%',
        padding: '18px',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '800',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        marginBottom: '15px',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        backgroundColor: isDisabled ? '#f1f5f9' : (isDark ? '#1e293b' : '#fff'),
        color: isDisabled ? '#94a3b8' : (isDark ? '#fcd34d' : '#1e293b'),
        border: isDark ? 'none' : '2px solid #e2e8f0',
        opacity: isDisabled ? 0.7 : 1,
        transition: 'all 0.2s ease',
        boxShadow: isDisabled ? 'none' : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
    });

    const modeBtnStyle = (active, color) => ({
        flex: 1,
        padding: '12px',
        borderRadius: '10px',
        fontSize: '11px',
        fontWeight: '800',
        cursor: 'pointer',
        border: active ? `2px solid ${color}` : '1px solid #e2e8f0',
        backgroundColor: active ? `${color}15` : '#fff',
        color: active ? color : '#64748b',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '5px',
        textTransform: 'uppercase'
    });

    if (loading && !showModal) return <div className="dash-card">🔄 Processing Log...</div>;

    return (
        <div className="dash-card">
            <h5 style={{fontSize: '11px', fontWeight: '900', marginBottom: '20px', color: '#64748b', letterSpacing: '1.5px'}}>ATTENDANCE ACTIONS</h5>

            {/* ✅ MODE SELECTOR: Hidden for Student Assistants and after Time In */}
            {!hasTimedInToday && !isTimedIn && !isSA && (
                <div style={{display: 'flex', gap: '10px', marginBottom: '20px'}}>
                    <button 
                        style={modeBtnStyle(attendanceMode === 'AM', '#3b82f6')} 
                        onClick={() => setAttendanceMode(attendanceMode === 'AM' ? 'none' : 'AM')}
                    >
                        <FiSun size={18} /> Half-day AM
                    </button>
                    <button 
                        style={modeBtnStyle(attendanceMode === 'PM', '#6366f1')} 
                        onClick={() => setAttendanceMode(attendanceMode === 'PM' ? 'none' : 'PM')}
                    >
                        <FiMoon size={18} /> Half-day PM
                    </button>
                </div>
            )}
            
            {/* TIME IN */}
            <button 
                disabled={isTimedIn || hasTimedInToday} 
                onClick={() => {setPendingAction('time_in'); setShowModal(true);}} 
                style={btnStyle(isTimedIn || hasTimedInToday, true)}
            >
                <FiLogIn size={20} /> 
                {hasTimedInToday ? `LOGGED IN: ${todayTimeIn}` : "CLOCK IN"}
            </button>

            {/* TIME OUT */}
            <button 
                disabled={!isTimedIn || hasTimedOutToday} 
                onClick={() => {setPendingAction('time_out'); setShowModal(true);}} 
                style={btnStyle(!isTimedIn || hasTimedOutToday, false)}
            >
                <FiLogOut size={20} /> 
                {hasTimedOutToday ? `LOGGED OUT: ${todayTimeOut}` : "CLOCK OUT"}
            </button>

            <p style={{fontSize: '11px', color: '#94a3b8', textAlign: 'center', marginTop: '10px', fontWeight: '500'}}>
                {hasTimedOutToday 
                    ? "🎉 Daily shift completed." 
                    : isSA 
                        ? "✨ Flexible rendering mode active."
                        : `Standard ${userCategory === 'CLA' ? '10' : '8'}-hour shift target applies.`}
            </p>

            {/* CONFIRMATION MODAL */}
            {showModal && (
                <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(4px)'}}>
                    <div style={{backgroundColor: 'white', padding: '40px', borderRadius: '24px', width: '400px', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'}}>
                        <div style={{background: '#fef3c7', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px'}}>
                            <FiAlertCircle size={40} color="#f59e0b" />
                        </div>
                        <h2 style={{fontSize: '24px', fontWeight: '800', color: '#1e293b', marginBottom: '10px'}}>Confirm Action</h2>
                        <p style={{color: '#64748b', marginBottom: '30px', lineHeight: '1.6'}}>
                            Are you sure you want to <strong>{pendingAction === 'time_in' ? 'Clock In' : 'Clock Out'}</strong>?
                            {attendanceMode !== 'none' && pendingAction === 'time_in' && (
                                <span style={{display: 'block', color: '#3b82f6', fontWeight: '700', marginTop: '5px'}}>
                                    Mode: {attendanceMode === 'AM' ? 'First Half (AM)' : 'Second Half (PM)'}
                                </span>
                            )}
                        </p>
                        <div style={{display: 'flex', gap: '12px'}}>
                            <button onClick={() => setShowModal(false)} style={{flex: 1, padding: '14px', borderRadius: '12px', border: '2px solid #e2e8f0', backgroundColor: '#fff', color: '#64748b', cursor: 'pointer', fontWeight: '700'}}>Cancel</button>
                            <button onClick={handleConfirmAction} style={{flex: 1, padding: '14px', borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fcd34d', cursor: 'pointer', fontWeight: '700'}}>Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DailyActions;