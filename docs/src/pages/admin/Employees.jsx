import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash, FaKey, FaPlus, FaSearch, FaBullseye } from 'react-icons/fa';
import AddEmployeeModal from '../../components/Employees/AddEmployeeModal';
import '../../components/Employees/EmployeeStyles.css';

const Employees = () => {
    // --- STATE MANAGEMENT ---
    const [employees, setEmployees] = useState([]);
    const [categories, setCategories] = useState([]); 
    const [schedules, setSchedules] = useState([]); 
    const [showModal, setShowModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    // Search & Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('');

    // --- 1. LOAD DATA ---
    const loadData = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:8081/api/employees');
            if (res.data.Status === "Success") {
                setEmployees(res.data.Result || res.data.data || []);
            }
        } catch (err) { console.error("Error loading employees:", err); }
    }, []);

    const loadCategories = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:8081/api/categories');
            if (res.data.status === "Success" || res.data.Status === "Success") {
                setCategories(res.data.data || res.data.Result || []);
            }
        } catch (err) { console.error("Error loading categories:", err); }
    }, []);

    const loadSchedules = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:8081/api/schedules');
            if (res.data.status === "Success") {
                setSchedules(res.data.data || []);
            }
        } catch (err) { console.error("Error loading schedules:", err); }
    }, []);

    useEffect(() => {
        loadData();
        loadCategories();
        loadSchedules();
    }, [loadData, loadCategories, loadSchedules]);

    // --- 2. HELPER: FORMAT TIME ---
    const formatTime = (timeString) => {
        if (!timeString || timeString === "00:00:00") return "Flexible";
        const [hour, minute] = timeString.split(':');
        let h = parseInt(hour, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        return `${h}:${minute} ${ampm}`;
    };

    const getRenderQuota = (emp) => {
        const isSA = emp.category_name === 'Student Assistance';
        const isStudent = ['On The Job Trainees', 'Senior High School Immersion'].includes(emp.category_name);
        const hours = emp.total_required_hours || 0;

        if (isSA) {
            return <span style={{color: '#0ea5e9', fontWeight: '700'}}>{hours > 0 ? `${hours}h / Week` : '20h / Week'}</span>;
        }
        if (isStudent || emp.category_name === 'CLA') {
            const dailyGoal = emp.category_name === 'CLA' ? '10h' : '8h';
            return (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{fontWeight: '700', color: '#1e293b'}}>{hours}h Total</span>
                    <small style={{color: '#64748b'}}>({dailyGoal} shift)</small>
                </div>
            );
        }
        return "--";
    };

    // --- 3. FILTER LOGIC ---
    const safeEmployees = Array.isArray(employees) ? employees : [];
    const filteredEmployees = safeEmployees.filter(emp => {
        const firstName = emp.first_name?.toLowerCase() || '';
        const lastName = emp.last_name?.toLowerCase() || '';
        const userName = emp.username?.toLowerCase() || '';
        const search = searchTerm.toLowerCase();

        const matchesSearch = firstName.includes(search) || lastName.includes(search) || userName.includes(search);
        const matchesCategory = filterCategory ? emp.category_name === filterCategory : true;
        return matchesSearch && matchesCategory;
    });

    // --- 4. ACTIONS (UPDATED FOR BCRYPT) ---
    const handleResetPassword = async (username) => {
        const newPass = window.prompt(`Enter new password for ${username}:`, "default123");
        
        if (newPass) {
            try {
                // ✅ TRIGGER: We now call the secured backend route
                const res = await axios.post('http://localhost:8081/api/reset-admin-password', { 
                    username: username, 
                    newPassword: newPass 
                });

                if (res.data.status === "Success") {
                    alert("Password updated and encrypted successfully!");
                    loadData(); // Refresh list to ensure state is clean
                } else {
                    alert("Error: " + res.data.message);
                }
            } catch (err) {
                console.error("Reset Error:", err);
                alert("Failed to update password. Check console for details.");
            }
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure? This will remove all attendance logs for this user too.")) {
            try {
                const res = await axios.delete(`http://localhost:8081/api/employees/${id}`);
                if (res.data.Status === "Success") {
                    alert("User removed.");
                    loadData(); 
                }
            } catch (err) { alert("Delete Failed."); }
        }
    };

    return (
        <div className="employee-content">
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'25px'}}>
                <div>
                    <h2 style={{fontSize: '24px', fontWeight: '700', color: '#1e293b'}}>User Management</h2>
                    <p style={{color:'#64748b', margin:'4px 0 0'}}>Manage institutional quotas, goals, and system access.</p>
                </div>
                <button className="btn-primary" style={{width:'auto', padding: '10px 20px'}} onClick={() => { setSelectedEmployee(null); setShowModal(true); }}>
                    <FaPlus style={{marginRight:'8px'}}/> Add New Account
                </button>
            </div>

            <div className="emp-container">
                <div className="emp-toolbar" style={{display: 'flex', gap: '15px', marginBottom: '20px'}}>
                    <div style={{position:'relative', flex:1}}>
                        <FaSearch style={{position:'absolute', left:'12px', top:'12px', color:'#94a3b8'}}/>
                        <input className="search-input" placeholder="Search by name or Employee ID..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    
                    <select className="filter-select" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat.category_id} value={cat.name}>{cat.name}</option>
                        ))}
                    </select>
                </div>

                <table className="emp-table">
                    <thead>
                        <tr>
                            <th>Full Name</th>
                            <th>ID / Username</th>
                            <th>Category</th>
                            <th><FaBullseye style={{marginRight: '5px'}}/> Target Render</th>
                            <th>Schedule</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEmployees.length > 0 ? (
                            filteredEmployees.map(emp => (
                                <tr key={emp.user_id}>
                                    <td>
                                        <div className="user-cell">
                                            <div className="user-avatar" style={{ backgroundColor: emp.profile_pic ? 'transparent' : (emp.role_id === 2 ? '#6366f1' : '#0ea5e9'), overflow: 'hidden' }}>
                                                {emp.profile_pic ? (
                                                    <img src={`http://localhost:8081/images/${emp.profile_pic}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <span>{emp.first_name?.charAt(0)}{emp.last_name?.charAt(0)}</span>
                                                )}
                                            </div>
                                            <div className="user-info">
                                                <h4>{emp.first_name} {emp.last_name}</h4>
                                                <p style={{fontSize: '12px', color: '#64748b'}}>{emp.email || `${emp.username}@tip.edu.ph`}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td><span style={{fontWeight:'600', color:'#1e293b'}}>{emp.username}</span></td>
                                    <td><span className="badge-cat">{emp.category_name || "Unassigned"}</span></td>
                                    <td>{getRenderQuota(emp)}</td>
                                    <td>
                                        {emp.category_name === 'Student Assistance' ? (
                                            <span style={{color: '#94a3b8', fontStyle: 'italic'}}>N/A (Flexible)</span>
                                        ) : emp.time_in ? (
                                            <span className="sched-badge">{formatTime(emp.time_in)} - {formatTime(emp.time_out)}</span>
                                        ) : (
                                            <span style={{color:'#cbd5e1', fontSize:'12px'}}>Not Set</span>
                                        )}
                                    </td>
                                    <td className="actions-cell">
                                        <button className="btn-action btn-edit" title="Edit User" onClick={() => { setSelectedEmployee(emp); setShowModal(true); }}>
                                            <FaEdit />
                                        </button>
                                        <button className="btn-action btn-reset" title="Change Password" onClick={() => handleResetPassword(emp.username)}>
                                            <FaKey />
                                        </button>
                                        <button className="btn-action btn-delete" title="Remove User" onClick={() => handleDelete(emp.user_id)}>
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="6" style={{textAlign:'center', padding:'40px', color:'#94a3b8'}}>No records found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <AddEmployeeModal 
                    onClose={() => { setShowModal(false); setSelectedEmployee(null); }} 
                    refreshData={loadData}
                    categories={categories}
                    employeeToEdit={selectedEmployee}
                />
            )}
        </div>
    );
};

export default Employees;