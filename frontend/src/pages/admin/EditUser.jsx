import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Trash2, Shield, Mail, Hash, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import BackButton from '../../components/ui/BackButton';

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    password: '',
    isActive: true,
    dateOfBirth: '',
    phone: '',
    address: '',
    permissions: {
      publishAssignments: true,
      publishLectures: true,
      publishResources: true,
      publishGroupTask: true,
      viewStudents: true
    }
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await apiFetch(`/users/${id}`);
        if (res.ok) {
          const json = await res.json();
          const data = json.data;
          setUserData(data);
          setFormData({
            name: data.name,
            password: '',
            isActive: data.isActive,
            dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split('T')[0] : '',
            phone: data.phone || '',
            address: data.address || '',
            permissions: data.permissions || {
              publishAssignments: true,
              publishLectures: true,
              publishResources: true,
              publishGroupTask: true,
              viewStudents: true
            }
          });
        } else {
          toast.error("User not found");
          navigate('/admin/users');
        }
      } catch (err) {
        console.error(err);
        toast.error("Error fetching user");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = () => {
    setFormData(prev => ({ ...prev, isActive: !prev.isActive }));
  };

  const handlePermissionChange = (perm) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [perm]: !prev.permissions[perm]
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast.success("User updated successfully");
        navigate('/admin/users');
      } else {
        toast.error("Failed to update user");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating user");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this user? This cannot be undone.")) return;
    try {
      const res = await apiFetch(`/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success("User deleted successfully");
        navigate('/admin/users');
      } else {
        toast.error("Failed to delete user");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting user");
    }
  };

  if (loading) return <div className="loading-state">Loading user profile...</div>;

  return (
    <motion.div 
      className="admin-edit-user-page"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <BackButton label="Back to Users" to="/admin/users" />
        <Button 
          variant="danger" 
          onClick={handleDelete}
          icon={Trash2}
        >
          Delete User
        </Button>
      </div>

      <div className="card shadow-lg" style={{ padding: '2rem' }}>
        <form onSubmit={handleSubmit}>
          {/* Read-Only Identity Section */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem', padding: '1.5rem', backgroundColor: 'var(--bg-hover)', borderRadius: '12px' }}>
            <div className="info-item">
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                <Mail size={14} /> EMAIL ADDRESS (READ-ONLY)
              </label>
              <div style={{ fontSize: '15px', color: 'var(--text-main)', fontWeight: 500 }}>{userData.email}</div>
            </div>
            <div className="info-item">
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                <Hash size={14} /> {userData.role === 'student' ? 'STUDENT CODE' : 'INSTRUCTOR CODE'} (READ-ONLY)
              </label>
              <div style={{ fontSize: '15px', color: 'var(--text-main)', fontWeight: 500 }}>{userData.code}</div>
            </div>
            {userData.role === 'student' && (
              <>
                <div className="info-item">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <Layers size={14} /> BATCH (READ-ONLY)
                  </label>
                  <div style={{ fontSize: '15px', color: 'var(--text-main)', fontWeight: 500 }}>{userData.batch}</div>
                </div>
                <div className="info-item">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <Layers size={14} /> COURSE (READ-ONLY)
                  </label>
                  <div style={{ fontSize: '15px', color: 'var(--text-main)', fontWeight: 500 }}>{userData.course || 'N/A'}</div>
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="label">Full Name</label>
              <input 
                type="text" 
                name="name"
                className="input" 
                value={formData.name} 
                onChange={handleInputChange}
                required 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="form-group">
                <label className="label">Phone Number</label>
                <input 
                  type="tel" 
                  name="phone"
                  className="input" 
                  value={formData.phone} 
                  onChange={handleInputChange}
                  placeholder="+91 00000 00000"
                />
              </div>
              <div className="form-group">
                <label className="label">Date of Birth</label>
                <input 
                  type="date" 
                  name="dateOfBirth"
                  className="input" 
                  value={formData.dateOfBirth} 
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="label">Full Address</label>
              <textarea 
                name="address"
                className="input" 
                value={formData.address} 
                onChange={handleInputChange}
                placeholder="Residential address..."
                style={{ height: '80px', resize: 'none' }}
              />
            </div>

            <div className="form-group">
              <label className="label">New Password (Leave blank to keep current)</label>
              <input 
                type="password" 
                name="password"
                className="input" 
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••" 
              />
            </div>

            <div className="form-group">
              <label className="label">Account Status</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <label className="toggle-switch">
                  <input type="checkbox" checked={formData.isActive} onChange={handleToggle} />
                  <span className="toggle-slider"></span>
                </label>
                <span style={{ fontSize: '14px', fontWeight: 500, color: formData.isActive ? 'var(--success)' : 'var(--text-muted)' }}>
                  {formData.isActive ? 'Active' : 'Deactivated'}
                </span>
              </div>
            </div>

            {userData.role === 'instructor' && (
              <div style={{ marginTop: '1rem' }}>
                <label className="label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={18} /> Instructor Permissions
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input type="checkbox" checked={formData.permissions.publishAssignments} onChange={() => handlePermissionChange('publishAssignments')} id="p1" />
                    <label htmlFor="p1" style={{ fontSize: '14px' }}>Publish Assignments</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input type="checkbox" checked={formData.permissions.publishLectures} onChange={() => handlePermissionChange('publishLectures')} id="p2" />
                    <label htmlFor="p2" style={{ fontSize: '14px' }}>Publish Lectures</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input type="checkbox" checked={formData.permissions.publishResources} onChange={() => handlePermissionChange('publishResources')} id="p3" />
                    <label htmlFor="p3" style={{ fontSize: '14px' }}>Publish Resources</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input type="checkbox" checked={formData.permissions.publishGroupTask} onChange={() => handlePermissionChange('publishGroupTask')} id="p-gt" />
                    <label htmlFor="p-gt" style={{ fontSize: '14px' }}>Publish Group Tasks</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input type="checkbox" checked={formData.permissions.viewStudents} onChange={() => handlePermissionChange('viewStudents')} id="p4" />
                    <label htmlFor="p4" style={{ fontSize: '14px' }}>View Student Data</label>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem' }}>
            <Button 
              type="submit" 
              variant="primary" 
              loading={saving} 
              icon={Save}
              className="flex-1"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => navigate('/admin/users')} 
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default EditUser;
