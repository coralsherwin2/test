import React from 'react';
import { FaFolder, FaCheckCircle, FaMinusCircle } from 'react-icons/fa';
import './CategoryStyles.css'; // Ensure CSS is imported

const CategoryStats = ({ stats }) => {
    return (
        <div className="stats-grid">
            {/* Card 1: Total Categories (Yellow) */}
            <div className="cat-stat-card">
                <div className="cat-icon-box icon-yellow">
                    <FaFolder />
                </div>
                <div className="stat-info">
                    <p>Total Categories</p>
                    <h3>{stats.total || 0}</h3>
                </div>
            </div>

            {/* Card 2: Active Units (Green) */}
            <div className="cat-stat-card">
                <div className="cat-icon-box icon-green">
                    <FaCheckCircle />
                </div>
                <div className="stat-info">
                    <p>Active Units</p>
                    <h3>{stats.active || 0}</h3>
                </div>
            </div>

            {/* Card 3: Inactive (Grey) */}
            <div className="cat-stat-card">
                <div className="cat-icon-box icon-grey">
                    <FaMinusCircle />
                </div>
                <div className="stat-info">
                    <p>Draft/Inactive</p>
                    <h3>{stats.inactive || 0}</h3>
                </div>
            </div>
        </div>
    );
};

export default CategoryStats;