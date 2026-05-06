import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// Import Components
import ReportStats from '../../components/Reports/ReportStats';
import ReportFilters from '../../components/Reports/ReportFilters';
import ReportTable from '../../components/Reports/ReportTable';

// Import CSS
import '../../components/Reports/ReportsComponents.css'; 

const ReportsPage = () => {
    // 1. Initial State
    const [stats, setStats] = useState({
        attendance_rate: 0,
        late_frequency: 0,
        total_hours: 0
    });
    const [reportData, setReportData] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null); 

    // 2. Fetch Data (Memoized to prevent infinite loops)
    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            // Stats for the top cards
            const statsRes = await axios.get('http://localhost:8081/api/reports/stats');
            if(statsRes.data.Status === "Success") {
                setStats(statsRes.data.Result || {}); 
            }

            // Detailed data for the table
            const detailsRes = await axios.get('http://localhost:8081/api/reports/details');
            if(detailsRes.data.Status === "Success") {
                setReportData(detailsRes.data.Result || []);
            }
        } catch (err) {
            console.error("API Error:", err);
            setError("Failed to load data from server.");
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:8081/api/categories');
            if(res.data.status === "Success" || res.data.Status === "Success") {
                setCategories(res.data.data || res.data.Result || []);
            }
        } catch (err) { console.error("Category Error:", err); }
    }, []);

    useEffect(() => {
        fetchData();
        fetchCategories();
    }, [fetchData, fetchCategories]);

    // ✅ 3. UPDATED: Logic to handle Date Ranges and Excel Export
    const handleGenerateExcel = async (filters) => {
        const { startDate, endDate, category, type } = filters;
        
        try {
            // Using POST to send filter data securely
            const response = await axios.post('http://localhost:8081/api/reports/export-excel', {
                startDate,
                endDate,
                category,
                type
            }, {
                responseType: 'blob', // CRITICAL: Tells axios to handle binary data
            });

            // Create a download link for the Excel file
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Attendance_Report_${type}_${startDate}_to_${endDate}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error("Export Error:", err);
            alert("Failed to generate Excel report. Please ensure the backend server is running.");
        }
    };

    if (error) {
        return (
            <div className="reports-wrapper" style={{ textAlign: 'center', paddingTop: '50px' }}>
                <div style={{ padding: '20px', background: '#fff1f0', border: '1px solid #ffa39e', borderRadius: '8px', display: 'inline-block' }}>
                    <p style={{ color: '#cf1322', fontWeight: '700', margin: 0 }}>⚠️ {error}</p>
                    <button onClick={fetchData} style={{ marginTop: '10px', padding: '5px 15px', cursor: 'pointer' }}>Retry Connection</button>
                </div>
            </div>
        );
    }

    return (
        <div className="reports-wrapper">
            
            <div style={{ marginBottom: '30px' }}>
                <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#1e293b', fontWeight: '800' }}>Attendance Reports</h2>
                <p style={{ margin: '5px 0 0', color: '#64748b', fontWeight: '500' }}>
                    Generate summaries, monitor OJT hours, and export data to Excel.
                </p>
            </div>

            {/* 1. Statistics Cards */}
            <ReportStats stats={stats} />

            {/* 2. Enhanced Filters with Date Range support */}
            <div style={{ margin: '25px 0' }}>
                <ReportFilters 
                    categories={categories || []} 
                    onRefresh={fetchData} 
                    onGenerateReport={handleGenerateExcel} 
                />
            </div>

            {/* 3. Data Table showing Rendered vs Required Hours */}
            <div className="report-table-container" style={{ background: '#fff', borderRadius: '12px', padding: '10px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <ReportTable data={reportData} loading={loading} />
            </div>

            <div style={{ textAlign: 'center', marginTop: '40px', color: '#94a3b8', fontSize: '0.8rem', fontWeight: '600', letterSpacing: '0.5px' }}>
                &copy; 2026 TECHNOLOGICAL INSTITUTE OF THE PHILIPPINES &bull; ATTENDANCE MANAGEMENT SYSTEM
            </div>

        </div>
    );
};

export default ReportsPage;