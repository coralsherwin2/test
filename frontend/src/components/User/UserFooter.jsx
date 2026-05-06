import React from 'react';

const UserFooter = () => {
  const style = {
    textAlign: 'center',
    padding: '30px 0',
    color: '#888',
    fontSize: '14px',
    fontWeight: '600',
    borderTop: '1px solid #e0e0e0',
    marginTop: '40px'
  };

  return (
    <footer style={style}>
      <p>© 2026 Attendance Management System. All session are logged for security.</p>
    </footer>
  );
};

export default UserFooter;