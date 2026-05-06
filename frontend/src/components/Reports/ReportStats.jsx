import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaChartBar, FaClock, FaHistory } from 'react-icons/fa';
import './ReportsComponents.css'; 

const ReportStats = () => {
  // State to hold the fetched statistics
  const [stats, setStats] = useState({
    attendance_rate: 0,
    late_frequency: 0,
    total_hours: 0
  });

  const [loading, setLoading] = useState(true);

  // Fetch data from the database on component load
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:8081/api/reports/stats');
        if (res.data.Status === "Success") {
          setStats(res.data.Result);
        } else {
          console.error("Failed to fetch stats:", res.data.Error);
        }
      } catch (err) {
        console.error("API Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Helper to format numbers nicely (e.g. 1200 -> 1,200)
  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  if (loading) {
    return <div className="stats-grid">Loading stats...</div>;
  }

  return (
    <div className="stats-grid">
      
      {/* Card 1: Attendance Rate */}
      <div className="stat-card">
        <div className="stat-icon-box blue-bg">
            <FaChartBar />
        </div>
        <div className="stat-info">
            <p className="stat-label">AVG. ATTENDANCE RATE</p>
            <h3>{Number(stats.attendance_rate).toFixed(1)}%</h3>
            {/* Logic: Green if high (> 90%), Red if low */}
            <span className={`stat-change ${stats.attendance_rate >= 90 ? 'positive' : 'negative'}`}>
              {stats.attendance_rate >= 90 ? 'Excellent Performance' : 'Needs Improvement'}
            </span>
        </div>
      </div>

      {/* Card 2: Late Frequency */}
      <div className="stat-card">
        <div className="stat-icon-box orange-bg">
            <FaClock />
        </div>
        <div className="stat-info">
            <p className="stat-label">LATE FREQUENCY</p>
            <h3>{Number(stats.late_frequency).toFixed(1)}%</h3>
            {/* Logic: Green if low (< 5%), Red if high */}
            <span className={`stat-change ${stats.late_frequency < 5 ? 'positive' : 'negative'}`}>
               {stats.late_frequency < 5 ? 'On-time Target Met' : 'Late arrivals high'}
            </span>
        </div>
      </div>

      {/* Card 3: Total Hours */}
      <div className="stat-card">
        <div className="stat-icon-box blue-light-bg">
            <FaHistory />
        </div>
        <div className="stat-info">
            <p className="stat-label">TOTAL HOURS LOGGED</p>
            <h3>{formatNumber(stats.total_hours)}h</h3>
            <span className="stat-change neutral">
                Accumulated total
            </span>
        </div>
      </div>

    </div>
  );
};

export default ReportStats;