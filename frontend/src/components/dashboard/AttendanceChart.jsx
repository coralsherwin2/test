import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AttendanceChart = () => {
  const [view, setView] = useState('weekly');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- FETCH DATA FROM DB ---
  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      try {
        // Pass the 'view' (weekly/monthly) as a query parameter
        const response = await axios.get(`http://localhost:8081/api/attendance-chart?type=${view}`);
        
        if (response.data.status === "Success") {
          setChartData(response.data.data);
        } else {
          // Fallback if DB is empty or error occurs
          setChartData([]); 
        }
      } catch (error) {
        console.error("Error fetching chart data:", error);
        setChartData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [view]); // <--- Re-run this whenever 'view' changes

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>Attendance Analytics</h3>
        <div className="chart-toggles">
          <button 
            className={view === 'weekly' ? 'active' : ''} 
            onClick={() => setView('weekly')}
          >
            Weekly
          </button>
          <button 
            className={view === 'monthly' ? 'active' : ''} 
            onClick={() => setView('monthly')}
          >
            Monthly
          </button>
        </div>
      </div>

      <div style={{ width: '100%', height: 300 }}>
        {loading ? (
           <div style={{display:'flex', justifyContent:'center', alignItems:'center', height:'100%'}}>
             <p>Loading Chart...</p>
           </div>
        ) : (
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} /> {/* Ensures Y-axis shows whole numbers only */}
              <Tooltip 
                 cursor={{ fill: 'transparent' }}
                 contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar 
                dataKey="days" 
                fill="#d1d5db" 
                radius={[4, 4, 0, 0]} 
                barSize={40} 
                activeBar={{ fill: '#8884d8' }} // Highlight on hover
              />
            </BarChart>
          </ResponsiveContainer>
        )}
        
        {/* Show message if no data exists */}
        {!loading && chartData.length === 0 && (
            <p style={{textAlign: 'center', color: '#999', marginTop: '-150px'}}>No attendance records found for this period.</p>
        )}
      </div>
    </div>
  );
};

export default AttendanceChart;