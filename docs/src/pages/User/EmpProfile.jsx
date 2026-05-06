import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaCamera } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext'; 
// --- HEADER IMPORT ---
import EmpHeader from '../../pages/User/EmpHeader'; 
import userBackground from '../../assets/images/userlogo1.png'; 
import './EmpProfile.css'; 

const EmpProfile = () => {
    const navigate = useNavigate();
    const { employee, loading } = useAuth();
    
    const [formData, setFormData] = useState({
        first_name: '',
        middle_name: '',
        last_name: '',
        email: '',
        image: null
    });
    
    const [preview, setPreview] = useState(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    // ✅ ADDED: State for the Save Confirmation Modal
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        if (employee) {
            setFormData({
                first_name: employee.first_name || '',
                middle_name: employee.middle_name || '',
                last_name: employee.last_name || '',
                email: employee.email || '',
            });
            if (employee.profile_pic) {
                setPreview(`http://localhost:8081/images/${employee.profile_pic}`);
            }
        }
    }, [employee]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, image: file });
            setPreview(URL.createObjectURL(file));
        }
    };

    // ✅ MODIFIED: Removed 'e.preventDefault()' because the modal handles it now
    const handleUpdate = async () => {
        setShowSaveModal(false); // Close the modal as soon as they click Yes
        
        const data = new FormData();
        data.append('id', employee.user_id);
        data.append('first_name', formData.first_name);
        data.append('middle_name', formData.middle_name || '');
        data.append('last_name', formData.last_name);
        if (formData.image) data.append('image', formData.image);

        try {
            const res = await axios.put('http://localhost:8081/api/update-user-profile', data);
            if (res.data.status === "Success") {
                const updatedEmployee = { 
                    ...employee, 
                    first_name: formData.first_name,
                    middle_name: formData.middle_name,
                    last_name: formData.last_name,
                    profile_pic: res.data.image || employee.profile_pic
                };
                
                // Update LocalStorage for whichever role is currently logged in
                if (localStorage.getItem('employee_data')) {
                    localStorage.setItem('employee_data', JSON.stringify(updatedEmployee));
                }
                if (localStorage.getItem('user_data')) {
                    localStorage.setItem('user_data', JSON.stringify(updatedEmployee));
                }

                setMessage({ text: 'Updated Successfully!', type: 'success' });
                // Reloads the page to instantly update the Top Header and Navbar
                setTimeout(() => window.location.reload(), 1000);
            }
        } catch (err) { 
            console.error(err); 
            setMessage({ text: 'Failed to update profile.', type: 'error' });
        }
    };

    // ✅ ADDED: Intercept the form submission to show the modal instead of saving immediately
    const handleFormSubmit = (e) => {
        e.preventDefault(); 
        setShowSaveModal(true);
    };

    if (loading) return null;
    if (!employee) return null;

    return (
        <>
            <EmpHeader />

            <div className="profile-main-container" style={{ backgroundImage: `url(${userBackground})` }}>
                
                <div className="page-header-text">
                    <h1>User Profile Settings</h1>
                    <p>Manage your personal information and account preferences.</p>
                </div>

                <div className="profile-card">
                    <div className="profile-avatar-section">
                        <div className="avatar-wrapper">
                            {preview ? (
                                <img src={preview} alt="Profile" className="avatar-img" />
                            ) : (
                                <div className="avatar-img" style={{display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:'2rem', backgroundColor: '#333'}}>
                                    {employee.first_name?.charAt(0)}
                                </div>
                            )}
                            <label htmlFor="avatar-upload" className="camera-btn">
                                <FaCamera />
                            </label>
                            <input id="avatar-upload" type="file" onChange={handleFileChange} hidden />
                        </div>
                        <h3 className="profile-name">{formData.first_name} {formData.last_name}</h3>
                        <span className="profile-role">{employee.category_name}</span>
                    </div>

                    {/* ✅ UPDATED: Form triggers handleFormSubmit to open the modal */}
                    <form className="profile-form" onSubmit={handleFormSubmit}>
                        {message.text && (
                            <div className={`status-alert ${message.type}`} style={{textAlign:'center', marginBottom:'15px', color: message.type === 'success' ? 'green' : 'red'}}>
                                {message.text}
                            </div>
                        )}

                        <div className="form-row">
                            <div className="form-group">
                                <label>First Name</label>
                                <input 
                                    type="text" 
                                    className="custom-input" 
                                    value={formData.first_name} 
                                    onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                <input 
                                    type="text" 
                                    className="custom-input" 
                                    value={formData.last_name} 
                                    onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Middle Name</label>
                                <input 
                                    type="text" 
                                    className="custom-input" 
                                    value={formData.middle_name} 
                                    onChange={(e) => setFormData({...formData, middle_name: e.target.value})}
                                />
                            </div>
                            <div className="form-group">
                                <label>Staff ID / Username</label>
                                <input type="text" className="custom-input" value={employee.username} readOnly disabled style={{backgroundColor: '#f4f5f7'}} />
                            </div>
                        </div>

                        <div className="form-group full-width">
                            <label>Email Address</label>
                            <input type="email" className="custom-input" value={formData.email} readOnly disabled style={{backgroundColor: '#f4f5f7'}} />
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn-cancel" onClick={() => setShowCancelModal(true)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn-save">
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>

                <footer className="profile-footer">
                    <p>© 2026 ITSO@attendancemanagementsys. All rights reserved.</p>
                </footer>

                {/* --- CANCEL CONFIRMATION MODAL --- */}
                {showCancelModal && (
                    <div className="custom-modal-overlay">
                        <div className="custom-modal-content">
                            <h3>Confirm Cancel</h3>
                            <p>Are you sure you want to cancel? Any unsaved changes will be lost.</p>
                            <div className="modal-buttons">
                                <button className="modal-btn-yes" onClick={() => navigate('/EmpDashboard')}>Yes</button>
                                <button className="modal-btn-no" onClick={() => setShowCancelModal(false)}>No</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- ✅ SAVE CONFIRMATION MODAL --- */}
                {showSaveModal && (
                    <div className="custom-modal-overlay">
                        <div className="custom-modal-content">
                            <h3>Confirm Save</h3>
                            <p>Are you sure you want to save these changes to your profile?</p>
                            <div className="modal-buttons">
                                <button type="button" className="modal-btn-yes" onClick={handleUpdate}>Yes</button>
                                <button type="button" className="modal-btn-no" onClick={() => setShowSaveModal(false)}>No</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default EmpProfile;