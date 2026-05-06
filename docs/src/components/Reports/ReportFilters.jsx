import React, { useState } from 'react';
import { FaSyncAlt, FaFileExcel, FaCalendarAlt, FaFilter } from 'react-icons/fa';

const ReportFilters = ({ categories, onRefresh, onGenerateReport }) => {
    // 1. Enhanced state for better date range reporting
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [reportType, setReportType] = useState('Monthly Summary');

    // 2. Logic to handle the Excel generation with full context
    const handleExportClick = () => {
        if (reportType !== 'All Time' && (!startDate || !endDate)) {
            alert("Please select a valid Date Range (Start & End) for this report.");
            return;
        }

        onGenerateReport({
            startDate,
            endDate,
            category: selectedCategory,
            type: reportType
        });
    };

    return (
        <div className="filters-container" style={{
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '20px', 
            background: '#fff', 
            padding: '20px', 
            borderRadius: '12px', 
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            alignItems: 'flex-end'
        }}>
            
            {/* DATE RANGE: START */}
            <div className="filter-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#64748b' }}>
                    <FaCalendarAlt style={{marginRight: '5px'}}/> START DATE
                </label>
                <input 
                    type="date" 
                    className="filter-input" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
            </div>

            {/* DATE RANGE: END */}
            <div className="filter-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#64748b' }}>
                    <FaCalendarAlt style={{marginRight: '5px'}}/> END DATE
                </label>
                <input 
                    type="date" 
                    className="filter-input" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
            </div>

            {/* CATEGORY FILTER */}
            <div className="filter-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#64748b' }}>
                    <FaFilter style={{marginRight: '5px'}}/> CATEGORY
                </label>
                <select 
                    className="filter-select" 
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', minWidth: '180px' }}
                >
                    <option value="">All Categories</option>
                    {categories.map(c => (
                        <option key={c.category_id} value={c.name}>{c.name}</option>
                    ))}
                </select>
            </div>

            {/* REPORT TYPE */}
            <div className="filter-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#64748b' }}>REPORT TYPE</label>
                <select 
                    className="filter-select"
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', minWidth: '180px' }}
                >
                    <option value="Monthly Summary">Monthly Hours Summary</option>
                    <option value="Attendance Detail">Detailed Daily Logs</option>
                    <option value="Completion Status">Target Completion Status</option>
                    <option value="Late Report">Lates & Undertimes</option>
                </select>
            </div>

            {/* ACTIONS */}
            <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                    className="btn-refresh" 
                    onClick={onRefresh}
                    style={{ 
                        padding: '11px 20px', 
                        backgroundColor: '#f1f5f9', 
                        color: '#475569', 
                        border: 'none', 
                        borderRadius: '8px', 
                        cursor: 'pointer',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        transition: '0.2s'
                    }}
                >
                    <FaSyncAlt style={{ marginRight: '8px' }} />
                    Refresh
                </button>

                <button 
                    className="btn-generate-report" 
                    onClick={handleExportClick}
                    style={{ 
                        padding: '11px 20px', 
                        backgroundColor: '#10b981', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '8px', 
                        cursor: 'pointer',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)'
                    }}
                >
                    <FaFileExcel style={{ marginRight: '8px' }} />
                    Export to Excel
                </button>
            </div>
        </div>
    );
};

export default ReportFilters;