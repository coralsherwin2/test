import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; 
import { FaShieldAlt, FaTimes, FaExclamationTriangle } from 'react-icons/fa'; 
import './Login.css'; 

import tipLogo from '../../assets/images/tiplogo.png';
import AdminHeader from '../../components/admin/AdminHeader';

// Keep your old UserContext if other parts of your app still rely on it
import { useUser } from '../../context/UserContext'; 

const Login = () => {
  const navigate = useNavigate();
  const { login } = useUser(); 
  
  // Login Form States
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [showConfirmStep, setShowConfirmStep] = useState(false); 
  const [resetData, setResetData] = useState({ username: '', newPassword: '' });
  const [resetStatus, setResetStatus] = useState({ type: '', msg: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleResetChange = (e) => {
    setResetData({ ...resetData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => { 
    e.preventDefault();
    setError(''); 

    try {
        const res = await axios.post('http://localhost:8081/login', formData);
        
        if(res.data.status === "Success") {
            const user = res.data.user;
            if (user.role_id === 1) {
                // 1. Keep your old context function just in case
                login(user); 
                
                // 2. CRITICAL FIX: Explicitly save to admin_data so AuthContext finds it
                localStorage.setItem('admin_data', JSON.stringify(user));
                
                // 3. CRITICAL FIX: Use window.location to force AuthContext to initialize with fresh data
                window.location.href = '/admin/dashboard';
            } else {
                setError("Access Denied: This account is not an Admin.");
            }
        } else {
            setError(res.data.Error || "Invalid Credentials"); 
        }
    } catch (err) {
        setError('Server Error. Please check if the backend is running.');
    }
  };

  // Step 1: Open the confirmation sub-modal
  const handleConfirmClick = (e) => {
    e.preventDefault();
    if (!resetData.username || !resetData.newPassword) {
        setResetStatus({ type: 'error', msg: 'Please fill in all fields.' });
        return;
    }
    setShowConfirmStep(true);
  };

  // Step 2: Final API Call
  const submitResetPassword = async () => {
    setResetStatus({ type: '', msg: '' });
    setShowConfirmStep(false);

    try {
      const res = await axios.post('http://localhost:8081/api/reset-admin-password', resetData);
      if (res.data.status === "Success") {
        setResetStatus({ type: 'success', msg: 'Password updated successfully!' });
        setTimeout(() => {
          setShowModal(false);
          setResetData({ username: '', newPassword: '' });
          setResetStatus({ type: '', msg: '' });
        }, 2000);
      } else {
        setResetStatus({ type: 'error', msg: res.data.message });
      }
    } catch (err) {
      setResetStatus({ type: 'error', msg: "Error connecting to server." });
    }
  };

  return (
    <div className="login-page-wrapper">
      <AdminHeader /> 
      <div className="login-container">
        
        <div className="login-left">
           <div className="logo-card">
              <img src={tipLogo} alt="T.I.P. Logo" />
           </div>
        </div>

        <div className="login-right">
          <div className="admin-tag">ADMIN</div>

          <div className="login-header">
            <h2>Let’s Get Started</h2>
            <p>Secure login for Institutional attendance management</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Username</label>
              <input 
                type="text" 
                name="username"
                placeholder="Please Enter your username" 
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                name="password"
                placeholder="Please Enter your password" 
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            {error && <div className="login-error-msg">{error}</div>}

            <button type="submit" className="btn-login">Log In</button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '10px' }}>
            <span 
              onClick={() => setShowModal(true)} 
              style={{ color: '#007bff', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.9rem' }}
            >
              Reset Admin Password?
            </span>
          </div>
        </div>
      </div>

      {/* --- MAIN PASSWORD RESET MODAL --- */}
      {showModal && (
        <div className="modal-overlay">
          <div className="reset-modal">
            <div className="modal-header">
              <h3>Reset Admin Password</h3>
              <FaTimes className="close-icon" onClick={() => setShowModal(false)} />
            </div>
            <form onSubmit={handleConfirmClick}>
              <div className="form-group">
                <label>Admin Username</label>
                <input 
                  type="text" 
                  name="username" 
                  value={resetData.username} 
                  onChange={handleResetChange} 
                  required 
                  placeholder="Enter username"
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input 
                  type="password" 
                  name="newPassword" 
                  value={resetData.newPassword} 
                  onChange={handleResetChange} 
                  required 
                  placeholder="Enter new password"
                />
              </div>

              {resetStatus.msg && (
                <div className={`status-msg ${resetStatus.type}`}>
                  {resetStatus.msg}
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-confirm">Reset Password</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- SUB-MODAL: FINAL CONFIRMATION --- */}
      {showConfirmStep && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="reset-modal confirmation-submodal" style={{ maxWidth: '350px', textAlign: 'center' }}>
            <FaExclamationTriangle size={40} color="#FFCD00" style={{ marginBottom: '15px' }} />
            <h3>Are you sure?</h3>
            <p style={{ margin: '10px 0 20px', color: '#555' }}>
                You are about to change the password for <strong>{resetData.username}</strong>. This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn-cancel" onClick={() => setShowConfirmStep(false)}>No, Go Back</button>
              <button type="button" className="btn-confirm" onClick={submitResetPassword}>Yes, Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;