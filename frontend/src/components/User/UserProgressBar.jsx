import React from 'react';
import { FiAward, FiCheckCircle } from 'react-icons/fi';

// ✅ Accept 'rendered' and 'required' as props instead of 'userId'
const UserProgressBar = ({ rendered, required }) => {
    
    // Convert to numbers to ensure math works
    const renderedNum = parseFloat(rendered) || 0;
    const requiredNum = parseFloat(required) || 0;

    // Calculate percentage
    const percentage = requiredNum > 0 
        ? Math.min(100, (renderedNum / requiredNum) * 100).toFixed(1) 
        : 0;

    const isCompleted = parseFloat(percentage) >= 100;

    return (
        <div className="dashboard-card progress-card" style={{ 
            padding: '20px', 
            background: '#fff', 
            borderRadius: '12px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            marginBottom: '20px', // Added margin for layout
            border: isCompleted ? '1px solid #d1fae5' : '1px solid #f1f5f9'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', fontWeight: '900', color: '#64748b', letterSpacing: '0.5px' }}>
                    PROGRAM COMPLETION
                </span>
                {isCompleted ? (
                    <FiCheckCircle color="#10b981" size={18} />
                ) : (
                    <FiAward color="#3b82f6" size={18} />
                )}
            </div>
            
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <div style={{ fontSize: '28px', fontWeight: '900', color: '#1e293b' }}>{percentage}%</div>
                <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>DONE</span>
            </div>

            <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 12px', fontWeight: '500' }}>
                {renderedNum.toFixed(2)} rendered out of {requiredNum} required hours
            </p>

            <div style={{ 
                width: '100%', 
                height: '10px', 
                background: '#f1f5f9', 
                borderRadius: '10px', 
                overflow: 'hidden' 
            }}>
                <div style={{ 
                    width: `${percentage}%`, 
                    height: '100%', 
                    background: isCompleted ? '#10b981' : 'linear-gradient(90deg, #3b82f6 0%, #6366f1 100%)', 
                    transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
                    borderRadius: '10px'
                }}></div>
            </div>
        </div>
    );
};

export default UserProgressBar;