import { useState, useEffect } from 'react';
import { Plus, Edit2, CheckCircle, XCircle, Search, Filter, MoreVertical, ChevronDown, Activity, Users, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './AdminUsers.css';

const AdminUsers = () => {
  const [activeTab, setActiveTab] = useState('student');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Create a local state to mock updates
  const [usersList, setUsersList] = useState([]);
  const [batches, setBatches] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/users');
      const data = await res.json();
      setUsersList(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/batches');
      const data = await res.json();
      setBatches(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchBatches();
  }, []);

  const filteredUsers = usersList.filter(u => {
    const matchesTab = u.role === activeTab;
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleToggleStatus = async (userId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/users/${userId}/toggle-status`, { method: 'PUT' });
      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingUser(null);
    setShowModal(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    // Normally you'd send data to backend here
    setShowModal(false);
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin': return 'badge-primary';
      case 'instructor': return 'badge-warning';
      case 'student': return 'badge-success';
      default: return 'badge-neutral';
    }
  };

  const platformData = [
    { month: 'Jan', active: 120, new: 30 },
    { month: 'Feb', active: 180, new: 45 },
    { month: 'Mar', active: 250, new: 60 },
    { month: 'Apr', active: 310, new: 80 },
    { month: 'May', active: 390, new: 110 },
  ];

  return (
    <motion.div 
      className="admin-users-container"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage system access, roles, and status.</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreate}>
          <Plus size={18} /> <span>Add New User</span>
        </button>
      </div>

      {/* Platform Analytics Widget */}
      <div className="mb-8" style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500, marginBottom: '0.25rem' }}>Total Users</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {usersList.length} <Users size={20} color="var(--primary)" />
            </div>
          </div>
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500, marginBottom: '0.25rem' }}>Active Accounts</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {usersList.filter(u => u.isActive).length} <Activity size={20} color="var(--success)" />
            </div>
          </div>
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500, marginBottom: '0.25rem' }}>System Health</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              100% <Shield size={20} color="var(--warning)" />
            </div>
          </div>
        </div>
        
        <div className="card" style={{ padding: '1.5rem' }}>
          <h2 className="section-title mb-4">Platform Engagement Metrics</h2>
          <div style={{ width: '100%', height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={platformData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                  itemStyle={{ color: 'var(--text-main)', fontSize: '13px' }}
                />
                <Area type="monotone" dataKey="active" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorActive)" name="Active Users" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card admin-table-card">
        <div className="admin-table-header">
          <div className="admin-tabs">
            {['student', 'instructor', 'admin'].map(tab => (
              <button 
                key={tab}
                className={`admin-tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}s
              </button>
            ))}
          </div>
          
          <div className="admin-table-actions">
            <div className="search-box-small">
              <Search size={16} className="search-icon-small" />
              <input 
                type="text" 
                placeholder="Search users..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="search-input-small"
              />
            </div>
            <button className="btn btn-outline btn-icon-only">
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Role</th>
                {activeTab !== 'admin' && <th>Code / Batch</th>}
                <th>Status</th>
                <th style={{textAlign: 'right'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map(user => (
                  <tr key={user._id}>
                    <td>
                      <div className="user-td-info">
                        <div className="user-td-avatar">{user.name.charAt(0)}</div>
                        <div>
                          <div className="user-td-name">{user.name}</div>
                          <div className="user-td-email">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getRoleBadge(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    {activeTab !== 'admin' && (
                      <td>
                        <div className="user-td-code">
                          {activeTab === 'student' ? (user.batch || 'Unassigned') : (user.code || 'N/A')}
                        </div>
                      </td>
                    )}
                    <td>
                      <label className="toggle-switch">
                        <input 
                          type="checkbox" 
                          checked={user.isActive} 
                          onChange={() => handleToggleStatus(user._id)} 
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </td>
                    <td style={{textAlign: 'right'}}>
                      <div className="action-buttons-right">
                        <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(user)}>
                          <Edit2 size={16} /> Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={activeTab === 'admin' ? 4 : 5} className="empty-td">
                    <div className="empty-state-mini">
                      <p>No users found matching your criteria.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Edit User Profile' : `Create New ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <ChevronDown size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSaveUser}>
              <div className="modal-body">
                <div className="input-group">
                  <label className="input-label">Full Name *</label>
                  <input type="text" className="input-field" required defaultValue={editingUser?.name || ''} placeholder="John Doe" />
                </div>

                <div className="input-group">
                  <label className="input-label">Email Address *</label>
                  <input type="email" className="input-field" required defaultValue={editingUser?.email || ''} placeholder="john@example.com" />
                </div>

                {!editingUser && (
                  <div className="input-group">
                    <label className="input-label">Password *</label>
                    <input type="password" className="input-field" required placeholder="••••••••" />
                  </div>
                )}

                {activeTab === 'student' && (
                  <div className="grid-2 mt-4">
                    <div className="input-group">
                      <label className="input-label">Student Code</label>
                      <input type="text" className="input-field" defaultValue={editingUser?.code || ''} placeholder="CTC01_001" />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Batch</label>
                      <select className="input-field" defaultValue={editingUser?.batch || ''}>
                        <option value="">Select Batch</option>
                        {batches.map(b => <option key={b._id} value={b.name}>{b.name}</option>)}
                      </select>
                    </div>
                  </div>
                )}

                {activeTab === 'instructor' && (
                  <div className="mt-4">
                    <div className="input-group">
                      <label className="input-label">Instructor Code</label>
                      <input type="text" className="input-field" defaultValue={editingUser?.code || ''} placeholder="INS_001" />
                    </div>
                    
                    <div className="form-section mt-4">
                      <div className="form-section-header">
                        <span>Permissions</span>
                      </div>
                      <div className="form-section-content">
                        <div className="checkbox-group mt-0">
                          <input type="checkbox" id="p-assign" defaultChecked={editingUser?.permissions?.publishAssignments ?? true} /> 
                          <label htmlFor="p-assign">Publish Assignments</label>
                        </div>
                        <div className="checkbox-group">
                          <input type="checkbox" id="p-lect" defaultChecked={editingUser?.permissions?.publishLectures ?? true} /> 
                          <label htmlFor="p-lect">Publish Lectures</label>
                        </div>
                        <div className="checkbox-group">
                          <input type="checkbox" id="p-res" defaultChecked={editingUser?.permissions?.publishResources ?? true} /> 
                          <label htmlFor="p-res">Publish Resources</label>
                        </div>
                        <div className="checkbox-group">
                          <input type="checkbox" id="p-view" defaultChecked={editingUser?.permissions?.viewStudents ?? true} /> 
                          <label htmlFor="p-view">View Students Data</label>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingUser ? 'Save Changes' : 'Create User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminUsers;
