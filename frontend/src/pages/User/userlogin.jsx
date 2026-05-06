import React, { useState } from 'react';
import axios from 'axios';
import { FaUserAlt, FaLock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import AdminHeader from '../../components/admin/AdminHeader';
import tipLogo from '../../assets/images/tiplogo.png';
import userBackground from '../../assets/images/USER.jpg'; 
import './userlogin.css'; 

function UserLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(''); 

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if(!username || !password) {
        setError("Please fill in all fields.");
        return;
    }

    try {
        // Updated to use the unified login endpoint
        const res = await axios.post('http://localhost:8081/login', {
            username: username, 
            password: password
        });

        if (res.data.loginStatus) {
            const userData = res.data.user;
            const roleId = parseInt(userData.role_id, 10);

            if (roleId === 2) {
                // EMPLOYEE (Role 2) - Includes CLA
                localStorage.setItem('employee_data', JSON.stringify(userData));
                // Clear other potential data to prevent bleeding
                localStorage.removeItem('user_data');
                localStorage.removeItem('admin_data');
                
                window.location.href = '/EmpDashboard';
            } 
            else if (roleId === 3) {
                // USER (Role 3) - Includes OJT, S.A, SHS Immersion
                localStorage.setItem('user_data', JSON.stringify(userData));
                // Clear other potential data to prevent bleeding
                localStorage.removeItem('employee_data');
                localStorage.removeItem('admin_data');
                
                window.location.href = '/userdashboard';
            }
            else if (roleId === 1) {
                // Just in case an Admin logs in here, send them to Admin Dashboard
                localStorage.setItem('admin_data', JSON.stringify(userData));
                window.location.href = '/admin/dashboard';
            }
            else {
                setError("Unauthorized access. Invalid role.");
            }

        } else {
            setError(res.data.Error || "Invalid Credentials");
        }
    } catch (err) {
        console.error(err);
        setError("Login failed. Server error.");
    }
  };

  return (
    <>
      <AdminHeader />
      <div className="main-container" style={{ backgroundImage: `url(${userBackground})` }}> 
        <div className="login-card">
          <div className="logo-wrapper">
            <img src={tipLogo} alt="TIP Logo" className="card-logo" />
          </div>

          <form onSubmit={handleLogin}>
            {error && <div className="error-text" style={{color: 'red', textAlign:'center', marginBottom:'10px'}}>{error}</div>}

            <div className="input-group1">
              <label htmlFor="employeeId">Student / Employee ID:</label>
              <div className="input-field-wrapper">
                <FaUserAlt className="input-icon" />
                <input 
                  type="text" 
                  id="employeeId" 
                  placeholder="Enter your ID" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group1">
              <label htmlFor="password">Password</label>
              <div className="input-field-wrapper">
                <FaLock className="input-icon" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  id="password" 
                  placeholder=".........."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="checkbox-group">
              <input 
                type="checkbox" 
                id="showPasswordChk"
                checked={showPassword}
                onChange={() => setShowPassword(!showPassword)}
              />
              <label htmlFor="showPasswordChk">Show the password</label>
            </div>

            <button type="submit" className="signin-button">Sign in to Dashboard</button>
          </form>
        </div>

        <footer className="footer-section">
          <p>© 2026 ITSO@attendancemanagementsys. All rights reserved.</p>
        </footer>
      </div>
    </>
  );
}

export default UserLogin;