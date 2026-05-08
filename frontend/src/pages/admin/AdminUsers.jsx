import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, CheckCircle, XCircle, Search, Filter, MoreVertical, ChevronDown, Activity, Users, Shield, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import './AdminUsers.css';

const AdminUsers = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('student');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState('');

  const [usersList, setUsersList] = useState([]);
  const [batches, setBatches] = useState([]);
  const [creationPermissions, setCreationPermissions] = useState({
    viewStudents: true
  });
  const [courses, setCourses] = useState([]);
  const [selectedBatchForCreate, setSelectedBatchForCreate] = useState('');

  // Remove hardcoded courses array since we fetch it now
  // const courses = [
  //   { name: 'AI/ML', code: 'AIML' },
  //   { name: 'Data Analytics', code: 'DA' },
  //   { name: 'MERN', code: 'MERN' },
  //   { name: 'Android/IOS', code: 'ANIOS' }
  // ];

  const fetchUsers = async () => {
    try {
      const res = await apiFetch('/users');
      const json = await res.json();
      setUsersList(json.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBatchesAndCourses = async () => {
    try {
      const [batchesRes, coursesRes] = await Promise.all([
        apiFetch('/batches'),
        apiFetch('/courses')
      ]);
      const batchesJson = await batchesRes.json();
      const coursesJson = await coursesRes.json();
      setBatches(batchesJson.data || []);
      setCourses(coursesJson.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchBatchesAndCourses();
  }, []);

  const filteredUsers = usersList.filter(u => {
    const matchesTab = u.role === activeTab;
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBatch = batchFilter ? u.batch === batchFilter : true;
    return matchesTab && matchesSearch && matchesBatch;
  });

  const handleToggleStatus = async (userId) => {
    try {
      const res = await apiFetch(`/users/${userId}/toggle-status`, { method: 'PUT' });
      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

    try {
      const res = await apiFetch(`/users/${userId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success("User deleted successfully");
        fetchUsers();
        if (showModal) setShowModal(false);
      } else {
        toast.error("Failed to delete user");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting user");
    }
  };

  const handleEdit = (user) => {
    navigate(`/admin/users/edit/${user._id}`);
  };

  const handleCreate = () => {
    setEditingUser(null);
    setShowModal(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    // Add permissions for instructors
    if (activeTab === 'instructor') {
      data.permissions = creationPermissions;
    }

    try {
      const res = await apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify({ ...data, role: activeTab })
      });

      if (res.ok) {
        toast.success(`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} created successfully`);
        fetchUsers();
        setShowModal(false);
      } else {
        const error = await res.json();
        toast.error(error.message || "Failed to create user");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error creating user");
    }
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
      <div className="card admin-table-card" style={{ marginTop: '1rem' }}>
        <div className="admin-table-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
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
            
            <div className="admin-tabs" style={{ margin: 0 }}>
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

            {activeTab === 'student' && (
              <select 
                className="input-field" 
                style={{ width: '150px', padding: '6px 12px', height: '38px', fontSize: '13px' }}
                value={batchFilter}
                onChange={e => setBatchFilter(e.target.value)}
              >
                <option value="">All Batches</option>
                {batches.map(b => (
                  <option key={b._id} value={b.name}>{b.name}</option>
                ))}
              </select>
            )}
          </div>

          <div className="admin-table-actions">
            <Button variant="secondary" size="sm" icon={Filter} />
            <Button icon={Plus} onClick={handleCreate}>
              Add New User
            </Button>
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
                <th style={{ textAlign: 'right' }}>Actions</th>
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
                          {activeTab === 'student' ? (
                            <>
                              <div>{user.batch || 'Unassigned'}</div>
                              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user.course || 'No Course'}</div>
                            </>
                          ) : (
                            user.code || 'N/A'
                          )}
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
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-buttons-right">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(user)} icon={Edit2}>
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user._id)} icon={Trash2} className="text-danger" style={{ color: '#ef4444' }} />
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
              <h2>Create New {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <ChevronDown size={24} />
              </button>
            </div>

            <form onSubmit={handleSaveUser}>
              <div className="modal-body">
                 {activeTab === 'student' && (
                  <div className="grid-2">
                    <div className="input-group">
                      <label className="input-label">Batch *</label>
                      <select 
                        name="batch" 
                        className="input-field" 
                        required 
                        value={selectedBatchForCreate}
                        onChange={(e) => {
                          setSelectedBatchForCreate(e.target.value);
                        }}
                      >
                        <option value="">Select Batch</option>
                        {batches.map(b => <option key={b._id} value={b.name}>{b.name}</option>)}
                      </select>
                    </div>
                    <div className="input-group">
                      <label className="input-label">Course *</label>
                      <select name="course" className="input-field" required>
                        <option value="">Select Course</option>
                        {(batches.find(b => b.name === selectedBatchForCreate)?.courses || []).map(code => {
                          const c = courses.find(course => course.code === code);
                          return <option key={code} value={code}>{c ? c.name : code}</option>
                        })}
                      </select>
                    </div>
                  </div>
                )}

                <div className="input-group">
                  <label className="input-label">Full Name *</label>
                  <input type="text" name="name" className="input-field" required placeholder="John Doe" />
                </div>

                <div className="grid-2">
                  <div className="input-group">
                    <label className="input-label">Email Address *</label>
                    <input type="email" name="email" className="input-field" required placeholder="john@example.com" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Phone Number</label>
                    <input type="tel" name="phone" className="input-field" placeholder="+91 00000 00000" />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="input-group">
                    <label className="input-label">Password *</label>
                    <input type="password" name="password" className="input-field" required placeholder="••••••••" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Date of Birth</label>
                    <input type="date" name="dateOfBirth" className="input-field" />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Address</label>
                  <textarea name="address" className="input-field" placeholder="Full residential address" style={{ height: '60px', resize: 'none' }}></textarea>
                </div>

                {activeTab === 'instructor' && (
                  <div className="form-section mt-4" style={{ backgroundColor: 'var(--bg-hover)', padding: '1rem', borderRadius: '8px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '10px' }}>Instructor Permissions</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          id="p-assign"
                          checked={creationPermissions.publishAssignments}
                          onChange={e => setCreationPermissions(prev => ({ ...prev, publishAssignments: e.target.checked }))}
                        />
                        <label htmlFor="p-assign" style={{ fontSize: '12px', cursor: 'pointer' }}>Publish Assignments</label>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          id="p-lect"
                          checked={creationPermissions.publishLectures}
                          onChange={e => setCreationPermissions(prev => ({ ...prev, publishLectures: e.target.checked }))}
                        />
                        <label htmlFor="p-lect" style={{ fontSize: '12px', cursor: 'pointer' }}>Publish Lectures</label>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          id="p-res"
                          checked={creationPermissions.publishResources}
                          onChange={e => setCreationPermissions(prev => ({ ...prev, publishResources: e.target.checked }))}
                        />
                        <label htmlFor="p-res" style={{ fontSize: '12px', cursor: 'pointer' }}>Publish Resources</label>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          id="p-view"
                          checked={creationPermissions.viewStudents}
                          onChange={e => setCreationPermissions(prev => ({ ...prev, viewStudents: e.target.checked }))}
                        />
                        <label htmlFor="p-view" style={{ fontSize: '12px', cursor: 'pointer' }}>View Students Data</label>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Create User</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminUsers;
