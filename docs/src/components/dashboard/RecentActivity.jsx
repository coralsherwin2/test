import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FiExternalLink, FiX } from 'react-icons/fi';
import './RecentActivity.css'; 

const RecentActivity = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // ✅ UPDATE: Colors aligned with standard attendance UI
  const getStatusBadgeStyle = (status) => {
    const s = status ? status.toLowerCase() : '';
    if (s.includes('on-time')) return { backgroundColor: '#d1fae5', color: '#065f46', border: '1px solid #10b981' };
    if (s.includes('late')) return { backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #ef4444' };
    if (s.includes('half-day')) return { backgroundColor: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b' };
    if (s.includes('overtime')) return { backgroundColor: '#f3e5f5', color: '#7b1fa2', border: '1px solid #a855f7' };
    return { backgroundColor: '#f5f5f5', color: '#666', border: '1px solid #e5e7eb' };
  };

  const fetchActivity = async () => {
    try {
      // ✅ Use the route we confirmed: /api/recent-activity
      const res = await axios.get('http://localhost:8081/api/recent-activity');
      if (res.data.status === "Success") {
        setLogs(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching activity:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
    const interval = setInterval(fetchActivity, 30000); // Live update every 30s
    return () => clearInterval(interval);
  }, []);

  const totalPages = Math.ceil(logs.length / recordsPerPage);
  const currentRecords = logs.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  return (
    <div className="recent-activity-card">
      <div className="activity-header">
        <div className="header-left">
          <h3 className="main-title">
            Recent Log Activity <span className="live-badge">LIVE</span>
          </h3>
          <p className="sub-text">Real-time status tracking based on institutional quotas.</p>
        </div>
        <button className="btn-see-all" onClick={() => { setShowHistory(true); setCurrentPage(1); }}>
          View All History <FiExternalLink style={{ marginLeft: '5px' }} />
        </button>
      </div>
      
      <div className="table-responsive">
        <table className="activity-table">
          <thead>
            <tr>
              <th>USER</th>
              <th>CATEGORY</th>
              <th>LOGGED TIME</th>
              <th>SYSTEM STATUS</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>Loading...</td></tr>
            ) : logs.length > 0 ? (
              logs.slice(0, 5).map((log, index) => (
                <tr key={index}>
                  <td className="user-td">
                    {/* ✅ Uses 'name' and 'user_id' from your backend SQL */}
                    <div className="user-name">{log.name || 'Unknown User'}</div>
                    <div className="user-id">ID: #{log.user_id}</div>
                  </td>
                  <td className="category-td">
                    {/* ✅ Uses 'dept' from your backend SQL alias */}
                    <span className="category-badge">{log.dept || 'General'}</span>
                  </td>
                  <td className="time-td">
                    <div className="time-row">
                      {/* ✅ Uses 'time' from your backend SQL alias */}
                      <span className="time-badge">{log.time || '--:--'}</span>
                      <span className="check-label">CHECK-IN</span>
                    </div>
                  </td>
                  <td className="status-td">
                    <span className="status-pill" style={getStatusBadgeStyle(log.status)}>
                      {log.status || 'On-time'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>No logs today.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- HISTORY MODAL --- */}
      {showHistory && (
        <div className="activity-modal-overlay">
          <div className="activity-modal-content">
            <div className="activity-modal-header">
              <h2>Full Attendance History</h2>
              <button className="close-btn" onClick={() => setShowHistory(false)}>
                <FiX />
              </button>
            </div>
            
            <div className="activity-modal-body">
              <table className="activity-table full-history-table">
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>CATEGORY</th>
                    <th>TIME</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((log, i) => (
                    <tr key={i}>
                      <td><strong>{log.name}</strong><br/><small>ID: #{log.user_id}</small></td>
                      <td>{log.dept}</td>
                      <td>{log.time}</td>
                      <td>
                        <span className="status-pill" style={getStatusBadgeStyle(log.status)}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination-container">
              <div>Page {currentPage} of {totalPages}</div>
              <div className="page-numbers">
                <button 
                  className="page-btn nav-btn" 
                  disabled={currentPage === 1} 
                  onClick={() => setCurrentPage(prev => prev - 1)}
                >
                  Previous
                </button>
                <button 
                  className="page-btn nav-btn" 
                  disabled={currentPage === totalPages || totalPages === 0} 
                  onClick={() => setCurrentPage(prev => prev + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;