import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AttendanceTable = ({ user, refreshTrigger }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAttendanceHistory = useCallback(async () => {
        // ✅ BUG FIX: If user prop is missing on refresh, check localStorage directly
        const storedUser = JSON.parse(localStorage.getItem('employee_data'));
        const activeId = user?.user_id || storedUser?.user_id;

        if (!activeId) {
            setLoading(false);
            return;
        }
        
        try {
            const res = await axios.get(`http://localhost:8081/api/attendance/history/${activeId}`);
            if (res.data.Status === "Success") {
                setData(res.data.Result || []);
            }
        } catch (err) {
            console.error("Failed to fetch attendance history:", err);
        } finally {
            setLoading(false);
        }
    }, [user?.user_id]);

    useEffect(() => {
        fetchAttendanceHistory();
    }, [fetchAttendanceHistory, refreshTrigger]);

    // ✅ Helper: Format Time safely
    const formatT = (t) => {
        if (!t || t === "00:00:00") return "---";
        try {
            const [hours, minutes] = t.split(':');
            const date = new Date();
            date.setHours(parseInt(hours), parseInt(minutes));
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        } catch (e) {
            return "---";
        }
    };

    // ✅ Helper: Format Date safely
    const formatD = (d) => {
        if (!d) return "---";
        const date = new Date(d);
        // Returns "Apr 20, 2026"
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    };

    return (
        <div className="dash-card" style={{ marginTop: '20px', backgroundColor: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '20px', fontWeight: '700', color: '#333' }}>
                Recent Activity
            </h3>
            
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ color: '#888', fontSize: '12px', textAlign: 'left', borderBottom: '2px solid #f4f5f7' }}>
                            <th style={{ padding: '12px 10px' }}>DATE</th>
                            <th style={{ padding: '12px 10px', color: '#4CAF50' }}>TIME IN</th>
                            <th style={{ padding: '12px 10px', color: '#F44336' }}>TIME OUT</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                                    Syncing records...
                                </td>
                            </tr>
                        ) : data.length > 0 ? (
                            data.map((row, i) => (
                                <tr key={row.log_id || i} style={{ 
                                    borderBottom: '1px solid #f4f5f7', 
                                    animation: i === 0 ? 'fadeIn 0.6s ease-out' : 'none' 
                                }}>
                                    <td style={{ padding: '15px 10px', fontWeight: '600', color: '#444' }}>
                                        {formatD(row.log_date)}
                                    </td>
                                    <td style={{ padding: '15px 10px', fontWeight: '700', color: '#2E7D32' }}>
                                        {formatT(row.time_in)}
                                    </td>
                                    <td style={{ padding: '15px 10px', fontWeight: '700', color: '#C62828' }}>
                                        {formatT(row.time_out)}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3" style={{ padding: '40px', textAlign: 'center', color: '#999', fontStyle: 'italic' }}>
                                    No attendance records found for this account.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            
            <style>
                {`
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(-10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                `}
            </style>
        </div>
    );
};

export default AttendanceTable;