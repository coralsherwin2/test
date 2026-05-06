import React, { createContext, useState, useContext, useEffect } from 'react';

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  // --- 1. INITIALIZE STATE (Syncing with Admin & User keys) ---
  const [user, setUser] = useState(() => {
    try {
      // Check for both keys to support both Admin and standard User sessions
      const storedUser = localStorage.getItem("user") || localStorage.getItem("admin_data");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error("Critical: Failed to parse user from storage:", error);
      return null;
    }
  });

  // --- 2. MULTI-BROWSER/TAB SYNCING ---
  // Ensures that if you update settings in one tab, all others stay in sync
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'admin_data') {
        setUser(e.newValue ? JSON.parse(e.newValue) : null);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // --- 3. LOGIN FUNCTION ---
  const login = (userData) => {
    setUser(userData);
    // We save to both keys to ensure AdminHeader and UserContext stay linked
    const stringifiedData = JSON.stringify(userData);
    localStorage.setItem("user", stringifiedData);
    
    // If logging in as admin, explicitly set admin_data
    if (userData.role_id === 1 || userData.role === 'admin') {
        localStorage.setItem("admin_data", stringifiedData);
    }
  };

  // --- 4. LOGOUT FUNCTION ---
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("admin_data");
    localStorage.removeItem("name"); // Clear the legacy name key if exists
  };

  // --- 5. UPDATE USER FUNCTION (Unified Sync) ---
  const updateUser = (newData) => {
    setUser((prevUser) => {
      const updatedUser = prevUser ? { ...prevUser, ...newData } : newData;
      
      const stringifiedData = JSON.stringify(updatedUser);
      
      // Update the main user key
      localStorage.setItem("user", stringifiedData);
      
      // ✅ CRITICAL: If the user is an admin, update admin_data so AdminHeader reflects changes
      if (updatedUser.role_id === 1 || localStorage.getItem("admin_data")) {
        localStorage.setItem("admin_data", stringifiedData);
      }
      
      // Also update a standalone name key for simple Navbar components
      if (updatedUser.username || updatedUser.first_name) {
          const fullName = updatedUser.first_name ? `${updatedUser.first_name} ${updatedUser.last_name}` : updatedUser.username;
          localStorage.setItem("name", fullName);
      }
      
      return updatedUser;
    });
  };

  return (
    <UserContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};