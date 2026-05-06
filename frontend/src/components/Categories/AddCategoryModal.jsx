import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTimes } from 'react-icons/fa';

const AddCategoryModal = ({ onClose, refreshData, categoryToEdit }) => {
    // Initialize state
    const [formData, setFormData] = useState({
        name: '',
        short_code: '',
        description: '',
        status: 'Active' // Default status
    });

    // Load data if editing
    useEffect(() => {
        if (categoryToEdit) {
            setFormData({
                name: categoryToEdit.name || '',
                short_code: categoryToEdit.short_code || '',
                description: categoryToEdit.description || '',
                status: categoryToEdit.status || 'Active'
            });
        }
    }, [categoryToEdit]);

    // Handle Input Change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle Submit (Add or Update)
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            let res;
            if (categoryToEdit) {
                // ✅ FIX: Added `status` to the payload so backend doesn't hit "undefined"
                res = await axios.put('http://localhost:8081/api/update-category', {
                    id: categoryToEdit.category_id, 
                    name: formData.name,
                    short_code: formData.short_code,
                    description: formData.description,
                    status: formData.status // <-- This was missing!
                });
            } else {
                // ADD LOGIC
                res = await axios.post('http://localhost:8081/api/add-category', formData);
            }

            if (res.data.status === "Success") {
                alert(categoryToEdit ? "Category Updated!" : "Category Added!");
                refreshData(); // Reload table
                onClose();     // Close modal
            } else {
                alert("Error: " + res.data.message);
            }
        } catch (err) {
            console.error("Save Error:", err);
            alert("Server Error: Could not save category.");
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3>{categoryToEdit ? 'Edit Category' : 'Add New Category'}</h3>
                    <button className="close-btn" onClick={onClose}><FaTimes /></button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Category Name</label>
                        <input 
                            type="text" 
                            name="name" 
                            value={formData.name} 
                            onChange={handleChange} 
                            required 
                            placeholder="e.g. College of Computer Studies"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group half">
                            <label>Short Code</label>
                            <input 
                                type="text" 
                                name="short_code" 
                                value={formData.short_code} 
                                onChange={handleChange} 
                                required 
                                placeholder="e.g. CCS"
                            />
                        </div>
                        <div className="form-group half">
                            <label>Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} disabled={!categoryToEdit}>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea 
                            name="description" 
                            value={formData.description} 
                            onChange={handleChange} 
                            rows="3"
                            placeholder="Brief description of the department..."
                        ></textarea>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-save">
                            {categoryToEdit ? 'Save Changes' : 'Create Department'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCategoryModal;