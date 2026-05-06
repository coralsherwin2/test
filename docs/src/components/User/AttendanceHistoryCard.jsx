import React, { useState } from 'react';
import './UserComponents.css';

const AttendanceHistoryCard = ({ historyData = [] }) => {
  // --- STATE ---
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // --- PAGINATION MATH ---
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = historyData.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(historyData.length / recordsPerPage);

  const styles = {
    headerContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px'
    },
    viewAllBtn: {
        backgroundColor: '#fff8e1',
        color: '#f57f17',
        border: '1px solid #ffe082',
        padding: '6px 14px',
        borderRadius: '6px',
        fontWeight: '700',
        cursor: 'pointer',
        fontSize: '13px',
        transition: 'all 0.2s',
    },
    table: {
      width: '100%',
      borderCollapse: 'separate',
      borderSpacing: '0 16px', 
    },
    th: {
      textAlign: 'left',
      color: '#888',
      fontWeight: '700',
      fontSize: '13px',
      textTransform: 'uppercase',
      paddingBottom: '10px',
    },
    td: {
      fontWeight: '700',
      fontSize: '15px',
      color: '#333',
      padding: '15px 5px',
      borderTop: '1px solid #eee',
      borderBottom: '1px solid #eee',
    },
    thGreen: { color: '#28a745' },
    thRed: { color: '#dc3545' },
    thOrange: { color: '#fd7e14' },
    emptyState: {
        textAlign: 'center',
        padding: '20px',
        color: '#888',
        fontStyle: 'italic',
        fontSize: '14px'
    }
  };

  const formatTime = (t) => {
      if (!t || t === "00:00:00" || t === "--") return "--";
      try {
          if (t.includes('T')) {
              const date = new Date(t);
              return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
          }
          const [hours, minutes] = t.split(':');
          const date = new Date();
          date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
          return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      } catch (e) { return "--"; }
  };

  const formatDate = (d) => {
      if (!d || d === "--") return "--";
      try {
          const date = new Date(d);
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      } catch (e) { return d; }
  };

  // Only show the 5 most recent records on the main card view
  const recentPreview = historyData.slice(0, 5);

  return (
    <div className="user-card" style={{marginTop: '25px'}}>
      
      {/* MAIN DASHBOARD CARD */}
      <div style={styles.headerContainer}>
         <h3 style={{fontSize: '20px', fontWeight: '800', color: '#333'}}>Recent Attendance Activity</h3>
         <button 
            style={styles.viewAllBtn} 
            onClick={() => {
                setShowModal(true);
                setCurrentPage(1); // Reset to page 1 on open
            }}
            onMouseEnter={(e) => { e.target.style.backgroundColor = '#ffcd00'; e.target.style.color = '#212529'; }}
            onMouseLeave={(e) => { e.target.style.backgroundColor = '#fff8e1'; e.target.style.color = '#f57f17'; }}
         >
            See All History &gt;
         </button>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>DATE</th>
            <th style={{...styles.th, ...styles.thGreen}}>TIME IN</th>
            <th style={{...styles.th, ...styles.thRed}}>TIME OUT</th>
            <th style={{...styles.th, ...styles.thOrange}}>BREAK IN</th>
            <th style={styles.th}>BREAK END</th>
          </tr>
        </thead>
        <tbody>
          {recentPreview.length > 0 ? (
            recentPreview.map((row, index) => (
              <tr key={index}>
                <td style={styles.td}>{formatDate(row.date)}</td>
                <td style={styles.td}>{formatTime(row.timeIn)}</td>
                <td style={styles.td}>{formatTime(row.timeOut)}</td>
                <td style={styles.td}>{formatTime(row.breakIn)}</td>
                <td style={styles.td}>{formatTime(row.breakEnd)}</td>
              </tr>
            ))
          ) : (
            <tr>
                <td colSpan="5" style={styles.emptyState}>No recent attendance records found.</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* --- MODAL FOR COMPLETE HISTORY --- */}
      {showModal && (
        <div className="hist-modal-overlay">
          <div className="hist-modal-content">
            
            <div className="hist-modal-header">
              <h2>Complete Attendance Log</h2>
              <button className="hist-close-btn" onClick={() => setShowModal(false)}>✖</button>
            </div>
            
            <div className="hist-modal-body">
              <table className="hist-table">
                <thead>
                  <tr>
                    <th>DATE</th>
                    <th style={{color: '#28a745'}}>TIME IN</th>
                    <th style={{color: '#dc3545'}}>TIME OUT</th>
                    <th style={{color: '#fd7e14'}}>BREAK IN</th>
                    <th>BREAK END</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.length > 0 ? (
                    currentRecords.map((row, index) => (
                      <tr key={index}>
                        <td style={{fontWeight: '600', color: '#555'}}>{formatDate(row.date)}</td>
                        <td><span className="hist-badge">{formatTime(row.timeIn)}</span></td>
                        <td><span className="hist-badge">{formatTime(row.timeOut)}</span></td>
                        <td><span className="hist-badge">{formatTime(row.breakIn)}</span></td>
                        <td><span className="hist-badge">{formatTime(row.breakEnd)}</span></td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{textAlign: 'center', padding: '30px', color: '#999'}}>
                        No historical data found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* PAGINATION UI */}
              {totalPages > 1 && (
                <div className="hist-pagination">
                  <button 
                    className="hist-page-btn" 
                    disabled={currentPage === 1} 
                    onClick={() => setCurrentPage(prev => prev - 1)}
                  >
                    &laquo; Prev
                  </button>

                  <div className="hist-page-numbers">
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i + 1}
                        className={`hist-page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                        onClick={() => setCurrentPage(i + 1)}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>

                  <button 
                    className="hist-page-btn" 
                    disabled={currentPage === totalPages} 
                    onClick={() => setCurrentPage(prev => prev + 1)}
                  >
                    Next &raquo;
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AttendanceHistoryCard;