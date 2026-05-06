import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTimes, FaEye, FaEyeSlash, FaClock, FaBullseye } from 'react-icons/fa';
import './EmployeeStyles.css'; 

const AddEmployeeModal = ({ onClose, refreshData, categories = [], employeeToEdit }) => {
    
    // --- STATE ---
    const [formData, setFormData] = useState({
        first_name: '',
        middle_name: '', 
        last_name: '',
        username: '',
        email: '',
        password: '',
        category_id: '',
        role_id: '3', 
        deployment: '',
        time_in: '08:00',
        time_out: '17:00',
        total_required_hours: 0 
    });

    const [selectedFile, setSelectedFile] = useState(null);
    const [showPassword, setShowPassword] = useState(false);

    // --- LOGIC: Identify Category Types using IDs from Database ---
    // According to your screenshot: 2 = OJT, 3 = S.A., 4 = SHS Immersion
    const isSA = String(formData.category_id) === '3';
    const isStudent = ['2', '3', '4'].includes(String(formData.category_id));

    useEffect(() => {
        if (employeeToEdit) {
            setFormData({
                first_name: employeeToEdit.first_name || '',
                middle_name: employeeToEdit.middle_name || '',
                last_name: employeeToEdit.last_name || '',
                username: employeeToEdit.username || '',
                email: employeeToEdit.email || '',
                password: '', 
                category_id: employeeToEdit.category_id || '',
                role_id: employeeToEdit.role_id ? String(employeeToEdit.role_id) : '3', 
                deployment: employeeToEdit.deployment || '',
                time_in: employeeToEdit.time_in || '08:00',
                time_out: employeeToEdit.time_out || '17:00',
                total_required_hours: employeeToEdit.total_required_hours || 0
            });
        }
    }, [employeeToEdit]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const generatePassword = () => {
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let pass = "";
        for (let i = 0; i < 10; i++) {
            pass += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setFormData(prev => ({ ...prev, password: pass }));
    };

   const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.category_id) {
        alert("Please select a valid Category.");
        return;
    }

    const submitData = new FormData();
    
    // ✅ Sanitized Field Mapping
    Object.keys(formData).forEach(key => {
        // Skip password on edit
        if (key === 'password' && employeeToEdit) return; 

        // Ensure numerical fields don't send empty strings
        if (key === 'total_required_hours') {
            const val = parseInt(formData[key], 10);
            submitData.append(key, isNaN(val) ? 0 : val);
        } else {
            submitData.append(key, formData[key]);
        }
    });

    // Handle auto-email
    if (!formData.email) {
        submitData.set('email', `${formData.username}@tip.edu.ph`);
    }

    if (selectedFile) {
        submitData.append('profile_pic', selectedFile);
    }

    try {
        const url = employeeToEdit 
            ? `http://localhost:8081/api/employees/${employeeToEdit.user_id}`
            : 'http://localhost:8081/api/employees';
        
        const method = employeeToEdit ? 'put' : 'post';
        
        const res = await axios[method](url, submitData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        if (res.data.Status === "Success" || res.data.status === "Success") {
            alert(employeeToEdit ? "Account Updated!" : "Account Created!");
            refreshData(); 
            onClose();     
        } else {
            alert("Failed: " + (res.data.message || res.data.Error));
        }
    } catch (err) {
        console.error("Request Error:", err);
        alert("Server Error. Check your connection.");
    }   
};

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{width: '600px', borderRadius: '12px', maxHeight: '90vh', overflowY: 'auto'}}> 
                <div className="modal-header">
                    <h3>{employeeToEdit ? 'Update Settings' : 'Create New Account'}</h3>
                    <button className="close-btn" onClick={onClose}><FaTimes /></button>
                </div>
                
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group" style={{marginBottom: '15px'}}>
                        <label style={{fontSize: '0.85rem', fontWeight: '600'}}>Profile Picture</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} className="form-control" />
                    </div>

                    <div className="form-grid" style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px'}}>
                        <div className="form-group">
                            <label>First Name</label>
                            <input name="first_name" value={formData.first_name} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Middle Name</label>
                            <input name="middle_name" value={formData.middle_name} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                            <label>Last Name</label>
                            <input name="last_name" value={formData.last_name} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-grid" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px'}}>
                        <div className="form-group">
                            <label>ID / Username</label>
                            <input name="username" value={formData.username} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Access Role</label>
                            <select name="role_id" value={formData.role_id} onChange={handleChange} required>
                                <option value="3">User (OJT / S.A / SHS)</option>
                                <option value="2">Employee (CLA / Staff)</option>
                                <option value="1">Administrator</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-grid" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px'}}>
                        {/* <div className="form-group">
                            <label>Category</label>
                            <select name="category_id" value={formData.category_id} onChange={handleChange} required>
                                <option value="">Select Category</option>
                                {categories.map((cat) => (
                                    <option key={cat.category_id} value={cat.category_id}>{cat.name}</option>
                                ))}
                            </select>
                        </div> */}

                        <div className="form-group">
                            <label>Category</label>
                            <select name="category_id" value={formData.category_id} onChange={handleChange} required>
                                <option value="">Select Category</option>
                                {/* ✅ FIX: Only show Active categories in the dropdown */}
                                {categories
                                    .filter(cat => cat.status === 'Active' || cat.status === 1)
                                    .map((cat) => (
                                        <option key={cat.category_id} value={cat.category_id}>
                                            {cat.name}
                                        </option>
                                    ))
                                }
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Deployment</label>
                            <select name="deployment" value={formData.deployment} onChange={handleChange} required>
                                <option value="">Select Location</option>
                                <option value="BLDG 3 ITSO">BLDG 3 ITSO</option>
                                <option value="BLDG 5 ITSO">BLDG 5 ITSO</option>
                                <option value="BLDG 6 ITSO">BLDG 6 ITSO</option>
                            </select>
                        </div>
                    </div>

                    {/* ✅ TARGET HOURS INPUT: Tied to IDs 2, 3, and 4 */}
                    {isStudent && (
                        <div style={{background: '#eff6ff', padding: '15px', borderRadius: '8px', marginTop: '15px', border: '1px solid #bfdbfe'}}>
                            <label style={{fontWeight: '700', color: '#1e40af', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px'}}>
                                <FaBullseye /> {isSA ? 'Weekly Target Hours' : 'Program Target Hours'}
                            </label>
                            <div className="form-group">
                                <input 
                                    type="number" 
                                    name="total_required_hours" 
                                    value={formData.total_required_hours} 
                                    onChange={handleChange} 
                                    placeholder="e.g. 500"
                                    style={{border: '1px solid #3b82f6'}}
                                />
                                <small style={{color: '#60a5fa'}}>
                                    {isSA ? 'Set target hours per week.' : 'Total hours required to complete program.'}
                                </small>
                            </div>
                        </div>
                    )}

                    {!isSA && (
                        <div style={{background: '#fcfcfc', padding: '15px', borderRadius: '8px', border: '1px solid #f0f0f0', marginTop: '15px'}}>
                            <label style={{fontWeight: '700', fontSize: '0.9rem', color: '#555', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px'}}>
                                <FaClock /> Shift Schedule
                            </label>
                            <div className="form-grid" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px'}}>
                                <div className="form-group">
                                    <label style={{fontSize: '0.8rem'}}>Duty Starts</label>
                                    <input type="time" name="time_in" value={formData.time_in} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label style={{fontSize: '0.8rem'}}>Duty Ends</label>
                                    <input type="time" name="time_out" value={formData.time_out} onChange={handleChange} />
                                </div>
                            </div>
                        </div>
                    )}

                    {!employeeToEdit && (
                        <div className="form-group" style={{marginTop: '15px'}}>
                            <label>Account Password</label>
                            <div style={{display: 'flex', gap: '8px'}}>
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    name="password" 
                                    value={formData.password} 
                                    onChange={handleChange} 
                                    required 
                                    style={{flex: 1}}
                                />
                                <button type="button" onClick={generatePassword} className="btn-secondary">Auto</button>
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="btn-secondary">
                                    {showPassword ? <FaEyeSlash/> : <FaEye/>}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="modal-actions" style={{marginTop: '25px'}}>
                        <button type="submit" className="btn-primary" style={{width: '100%', height: '45px'}}>
                            {employeeToEdit ? 'Save Changes' : 'Confirm & Create Account'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddEmployeeModal;