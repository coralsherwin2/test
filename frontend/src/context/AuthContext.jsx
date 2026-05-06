import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [admin, setAdmin] = useState(null);
    const [employee, setEmployee] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadAllProfiles = async () => {
            const storedAdmin = localStorage.getItem('admin_data');
            const storedEmp = localStorage.getItem('employee_data');
            const storedUser = localStorage.getItem('user_data');

            // ==========================================
            // 1. Load Admin
            // ==========================================
            if (storedAdmin) {
                try {
                    const info = JSON.parse(storedAdmin);
                    setAdmin(info); 
                    const id = info.id || info.user_id || info.admin_id;
                    if (id) {
                        const res = await axios.get(`http://localhost:8081/api/admin/profile/${id}`);
                        // ✅ Fix: Access res.data.data to get the actual user record
                        if (res.data.status === "Success" && res.data.data) {
                            setAdmin(res.data.data);
                        }
                    }
                } catch (err) {
                    console.warn("Admin DB fetch failed, kept local storage data.");
                }
            }

            // ==========================================
            // 2. Load Employee
            // ==========================================
            if (storedEmp) {
                try {
                    const info = JSON.parse(storedEmp);
                    setEmployee(info);
                    const id = info.id || info.user_id || info.employee_id;
                    if (id) {
                        // Using the general profile route since server.js uses update-user-profile logic
                        const res = await axios.get(`http://localhost:8081/api/user/profile/${id}`);
                        if (res.data.status === "Success" && res.data.data) {
                            setEmployee(res.data.data);
                        }
                    }
                } catch (err) {
                    console.warn("Employee DB fetch failed, kept local storage data.");
                }
            }

            // ==========================================
            // 3. Load User (OJT / S.A.)
            // ==========================================
            if (storedUser) {
                try {
                    const info = JSON.parse(storedUser);
                    setUser(info); 
                    const id = info.id || info.user_id;
                    if (id) {
                        const res = await axios.get(`http://localhost:8081/api/user/profile/${id}`);
                        // ✅ Fix: Access res.data.data to get the actual user record
                        if (res.data.status === "Success" && res.data.data) {
                            setUser(res.data.data);
                        }
                    }
                } catch (err) {
                    console.warn("User DB fetch failed, kept local storage data.");
                }
            }

            setLoading(false);
        };

        loadAllProfiles();
    }, []);

    return (
        <AuthContext.Provider value={{ admin, employee, user, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);