import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaPlus, FaSearch } from 'react-icons/fa'; 

// --- COMPONENTS ---
import CategoryTable from '../../components/Categories/CategoryTable';
import AddCategoryModal from '../../components/Categories/AddCategoryModal'; 
import '../../components/Categories/CategoryStyles.css';

const CategoryPage = () => {
    const [categories, setCategories] = useState([]);
    const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
    const [searchTerm, setSearchTerm] = useState('');
    
    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null); 

    // ✅ Wrapped in useCallback to prevent unnecessary re-renders
    const fetchCategories = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:8081/api/categories');
            
            // ✅ Fix: Handling multiple possible response status keys
            const responseStatus = res.data.Status || res.data.status;

            if (responseStatus === "Success") {
                // ✅ Fix: Handling multiple possible data keys
                const data = res.data.data || res.data.Result || res.data.categories || [];
                
                setCategories(data); 
                
                // --- Calculate Stats Manually ---
                const total = data.length;
                const active = data.filter(c => c.status === 'Active' || c.status === 1).length;
                const inactive = total - active; 

                setStats({ total, active, inactive });

            } else {
                console.error("Server refused category fetch:", res.data.message);
                setCategories([]);
            }
        } catch (err) { 
            console.error("Network Error fetching categories:", err);
            setCategories([]); // Prevent 'map' errors on undefined
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleEdit = (category) => {
        setSelectedCategory(category); 
        setShowModal(true);                
    };

    const handleDelete = async (id) => {
        if(window.confirm("Are you sure you want to delete this category? This might affect users assigned to it.")) {
            try {
                const res = await axios.delete(`http://localhost:8081/api/delete-category/${id}`);
                if(res.data.Status === "Success" || res.data.status === "Success") {
                    alert("Category Deleted Successfully");
                    fetchCategories(); 
                } else {
                    alert("Error: " + (res.data.message || "Delete failed"));
                }
            } catch(err) {
                console.error(err);
                alert("Failed to delete category. Check if users are still assigned to this category.");
            }
        }
    };

    const handleAdd = () => {
        setSelectedCategory(null); 
        setShowModal(true);
    };

    // --- FILTER LOGIC ---
    const filteredCategories = (categories || []).filter(cat => {
        if (!cat) return false;
        const name = (cat.name || '').toLowerCase();
        const code = (cat.short_code || '').toLowerCase();
        const search = searchTerm.toLowerCase();
        return name.includes(search) || code.includes(search);
    });

    return (
        <div className="category-wrapper">
            <div className="category-content">
                
                {/* Header Section */}
                <div className="page-header" style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'25px'}}>
                    <div className="page-title">
                        <h2 style={{fontSize: '24px', fontWeight: '700', color: '#1e293b'}}>Category Management</h2>
                        <p style={{color:'#64748b', margin:0}}>Configure institutional departments and student programs.</p>
                    </div>
                    
                    <div style={{display:'flex', gap:'12px'}}>
                        <div style={{position: 'relative'}}>
                            <FaSearch style={{position: 'absolute', left: '12px', top: '12px', color: '#94a3b8'}} />
                            <input 
                                type="text" 
                                className="search-input"
                                placeholder="Search by name or code..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{padding:'10px 10px 10px 35px', borderRadius:'8px', border:'1px solid #e2e8f0', width: '250px'}}
                            />
                        </div>
                        <button className="btn-primary" style={{width: 'auto', padding: '0 20px'}} onClick={handleAdd}>
                            <FaPlus style={{marginRight:'8px'}}/> Add Category
                        </button>
                    </div>
                </div>

                {/* Main Table */}
                <CategoryTable 
                    categories={filteredCategories} 
                    onEdit={handleEdit} 
                    onDelete={handleDelete} 
                />
                
                {/* Add/Edit Modal */}
                {showModal && (
                    <AddCategoryModal 
                        onClose={() => setShowModal(false)} 
                        refreshData={fetchCategories} 
                        categoryToEdit={selectedCategory} 
                    />
                )}
                
            </div>
        </div>
    );
};

export default CategoryPage;