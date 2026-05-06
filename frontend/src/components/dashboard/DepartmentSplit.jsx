import React from 'react';

const DepartmentSplit = () => {
  const depts = [
    { name: 'Engineering', count: 340, color: '#FFCD00', width: '80%' },
    { name: 'HR & Admin', count: 120, color: 'green', width: '40%' },
    { name: 'Sales & Marketing', count: 480, color: 'navy', width: '90%' },
    { name: 'Support', count: 300, color: 'purple', width: '60%' },
  ];

  return (
    <div className="dept-split-card">
      <h3>Departmental Split</h3>
      <p style={{color:'#888', fontSize:'0.9rem'}}>Active workforce distribution</p>
      
      <div className="dept-list">
        {depts.map((dept, index) => (
          <div key={index} className="dept-item">
            <div className="dept-header">
              <span>{dept.name}</span>
              <span>{dept.count}</span>
            </div>
            <div className="progress-bar-bg">
              <div 
                className="progress-bar-fill" 
                style={{ width: dept.width, backgroundColor: dept.color }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DepartmentSplit;