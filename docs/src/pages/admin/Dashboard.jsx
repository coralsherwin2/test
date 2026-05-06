import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useUser } from '../../context/UserContext'; 

// --- Import Child Components ---
// NOTE: DashboardHeader import has been completely removed to prevent duplicates!
import StatsCards from '../../components/dashboard/StatsCards';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import RecentActivity from '../../components/dashboard/RecentActivity';
import '../../components/dashboard/Dashboard.css';

const Dashboard = () => {
    // 1. Get User for Greeting
    const { user } = useUser();

    // 2. State for Real Data
    const [stats, setStats] = useState({
        totalEmployees: 0,
        activeDepartments: 0,
        present: 0, 
        absent: 0  
    });
    const [loading, setLoading] = useState(true);

    // 3. FETCH DATA (Now connects to the specific Dashboard Stats endpoint)
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const res = await axios.get('http://localhost:8081/api/dashboard-stats');
                
                if(res.data.status === "Success") {
                    // Backend returns snake_case, we map to camelCase for React
                    setStats({
                        totalEmployees: res.data.total_employees,
                        activeDepartments: res.data.total_depts,
                        present: res.data.present_today, 
                        absent: res.data.absent_today
                    });
                }
            } catch (err) {
                console.error("Error fetching dashboard stats:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <div className="dashboard-wrapper">
            {/* DUPLICATE HEADER REMOVED FROM HERE */}

            {/* 2. Top Stats Cards - PASSING THE DATA DOWN */}
            <StatsCards stats={stats} loading={loading} />

            {/* 3. Middle Section */}
            <div className="dashboard-middle">
                <AttendanceChart />
            </div>

            {/* 4. Bottom Section */}
            <RecentActivity />
        </div>
    );
};

export default Dashboard;