import { useAuth } from '../../context/AuthContext';
import { Mail, Shield, Hash, Settings } from 'lucide-react';
import '../student/StudentProfile.css'; // Reuse styles

const AdminProfile = () => {
  const { user } = useAuth();

  return (
    <div className="profile-container">
      <div className="profile-grid">
        <div className="profile-card card">
          <div className="profile-header-section">
            <div className="profile-avatar-large">
              {user?.name.charAt(0)}
            </div>
            <div className="profile-header-info">
              <h2 className="profile-name">{user?.name}</h2>
              <p className="profile-role">System Administrator</p>
            </div>
          </div>

          <div className="profile-details">
            <div className="detail-item">
              <div className="detail-icon"><Mail size={20} /></div>
              <div className="detail-content">
                <label>Email Address</label>
                <div>{user?.email}</div>
              </div>
            </div>
            
            <div className="detail-item">
              <div className="detail-icon"><Hash size={20} /></div>
              <div className="detail-content">
                <label>Admin ID</label>
                <div className="badge badge-primary">{user?.code || user?._id}</div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"><Shield size={20} /></div>
              <div className="detail-content">
                <label>Security Level</label>
                <div className="badge badge-success">Full Access / Owner</div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"><Settings size={20} /></div>
              <div className="detail-content">
                <label>System Permissions</label>
                <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                  <span className="badge badge-primary">User Management</span>
                  <span className="badge badge-primary">System Settings</span>
                  <span className="badge badge-primary">Audit Logs</span>
                  <span className="badge badge-primary">Database Access</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
