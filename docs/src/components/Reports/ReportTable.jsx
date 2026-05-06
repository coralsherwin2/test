import React, { useState } from 'react';

const ReportTable = ({ data, loading }) => {
  const [basis, setBasis] = useState('monthly');

  const getInitials = (name) => {
    if (!name) return "??";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getProgressColor = (percent) => {
    const p = parseFloat(percent);
    if (p >= 90) return '#2ecc71';
    if (p >= 75) return '#f1c40f';
    return '#e74c3c';
  };

  const getAvatarColor = (name) => {
    const colors = [
      { bg: "#e3f2fd", text: "#1976d2" },
      { bg: "#e8f5e9", text: "#2e7d32" },
      { bg: "#fff3e0", text: "#f57c00" },
      { bg: "#f3e5f5", text: "#7b1fa2" },
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  if (loading) {
    return (
      <div className="report-table-card" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
        <p>Loading report data...</p>
      </div>
    );
  }

  return (
    <div className="report-table-card">
      <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Detailed Report Data</h3>
        
        <div className="basis-toggle" style={{ background: '#f8f9fa', padding: '5px', borderRadius: '8px', border: '1px solid #ddd' }}>
          <button 
            onClick={() => setBasis('weekly')}
            style={{ 
              padding: '6px 12px', border: 'none', borderRadius: '5px', cursor: 'pointer',
              background: basis === 'weekly' ? '#222' : 'transparent',
              color: basis === 'weekly' ? '#fff' : '#666'
            }}
          >Weekly (5d)</button>
          <button 
            onClick={() => setBasis('monthly')}
            style={{ 
              padding: '6px 12px', border: 'none', borderRadius: '5px', cursor: 'pointer',
              background: basis === 'monthly' ? '#222' : 'transparent',
              color: basis === 'monthly' ? '#fff' : '#666'
            }}
          >Monthly (22d)</button>
        </div>
      </div>

      <table className="styled-table">
        <thead>
          <tr>
            <th>EMPLOYEE NAME</th>
            <th>CATEGORY</th>
            <th>TOTAL PRESENT</th>
            <th>ABSENT DAYS</th>
            <th>LATE COUNTS</th>
            <th>ATTENDANCE %</th>
          </tr>
        </thead>
        <tbody>
          {data && data.length > 0 ? (
            data.map((emp) => {
              const style = getAvatarColor(emp.name || "");
              
              // ✅ REALISTIC ALGORITHM:
              const hireDate = new Date(emp.created_at || new Date());
              const today = new Date();
              
              // 1. Calculate Calendar Days since hire
              const diffTime = Math.abs(today - hireDate);
              const calendarDaysElapsed = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

              // 2. Adjust for 5-day work week (Approximate: multiply by 5/7)
              const workDaysElapsed = Math.ceil(calendarDaysElapsed * (5 / 7));

              // 3. Determine the Realistic Target
              // Target is the Basis (5 or 22) UNLESS the user is too new
              const realisticTarget = basis === 'weekly' 
                ? Math.min(workDaysElapsed, 5) 
                : Math.min(workDaysElapsed, 22);

              const currentPresent = emp.total_present || 0;
              
              // 4. Calculate Stats
              const calculatedPercent = realisticTarget > 0 
                ? Math.min(((currentPresent / realisticTarget) * 100), 100) 
                : 100;
              
              const calculatedAbsent = Math.max(realisticTarget - currentPresent, 0);

              return (
                <tr key={emp.id}>
                  <td>
                    <div className="user-cell">
                      <div className="avatar-circle" style={{ backgroundColor: emp.image ? 'transparent' : style.bg, color: style.text, overflow: 'hidden', padding: 0 }}>
                        {emp.image ? (
                          <img 
                            src={`http://localhost:8081/images/${emp.image}`} 
                            alt={emp.name} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              const parent = e.target.parentElement;
                              parent.style.backgroundColor = style.bg;
                              parent.innerText = getInitials(emp.name);
                            }}
                          />
                        ) : getInitials(emp.name)}
                      </div>
                      <span className="user-name">{emp.name}</span>
                    </div>
                  </td>
                  <td><span className="badge-category">{emp.category || 'N/A'}</span></td>
                  <td><strong>{currentPresent} Days</strong></td>
                  <td style={{ color: '#e74c3c', fontWeight: '500' }}>{calculatedAbsent} Days</td>
                  <td style={{ color: '#f1c40f', fontWeight: '500' }}>{emp.total_late}</td>
                  <td style={{ width: '200px' }}>
                    <div className="progress-wrapper">
                      <div className="progress-bar-bg">
                        <div 
                          className="progress-bar-fill" 
                          style={{ 
                            width: `${calculatedPercent}%`,
                            backgroundColor: getProgressColor(calculatedPercent)
                          }}
                        ></div>
                      </div>
                      <span className="progress-text">{calculatedPercent.toFixed(1)}%</span>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                No attendance records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ReportTable;