import React from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';

const CategoryTable = ({ categories, onEdit, onDelete }) => {
    return (
        <div className="table-container">
            <table className="custom-table">
                <thead>
                    <tr>
                        <th style={{width: '30%'}}>Categories</th>
                        <th>Short Code</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {categories.length > 0 ? (
                        categories.map((cat) => (
                            <tr key={cat.category_id}>
                                <td style={{fontWeight: 'bold'}}>{cat.name}</td>
                                <td><span className="badge">{cat.short_code}</span></td>
                                <td style={{color: '#666', fontSize: '0.9rem'}}>{cat.description}</td>
                                <td>
                                    <span className={`status-badge ${cat.status === 'Inactive' ? 'inactive' : 'active'}`}>
                                        {cat.status || 'Active'}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button className="btn-icon edit" onClick={() => onEdit(cat)}>
                                            <FaEdit />
                                        </button>
                                        <button className="btn-icon delete" onClick={() => onDelete(cat.category_id)}>
                                            <FaTrash />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5" className="no-data">No categories found. Click "Add Category" to create one.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default CategoryTable;