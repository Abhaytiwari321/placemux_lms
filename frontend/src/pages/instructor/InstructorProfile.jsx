import { useAuth } from '../../context/AuthContext';
import { Mail, Shield, Hash, Settings, Edit3 } from 'lucide-react';
import '../student/StudentProfile.css'; // Reuse styles

const InstructorProfile = () => {
  const { user } = useAuth();

  return (
    <div className="profile-container">
      <div className="page-header">
        <h1 className="page-title">Instructor Profile</h1>
      </div>

      <div className="profile-grid">
        <div className="profile-card card">
          <div className="profile-header-section">
            <div className="profile-avatar-large">
              {user?.name.charAt(0)}
            </div>
            <div className="profile-header-info">
              <h2 className="profile-name">{user?.name}</h2>
              <p className="profile-role">Instructor</p>
            </div>
            <button className="btn btn-outline edit-profile-btn">
              <Edit3 size={16} /> Edit
            </button>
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
                <label>Instructor Code</label>
                <div className="badge badge-primary">{user?.code || 'N/A'}</div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"><Shield size={20} /></div>
              <div className="detail-content">
                <label>Account Status</label>
                <div className={`badge ${user?.isActive ? 'badge-success' : 'badge-danger'}`}>
                  {user?.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"><Settings size={20} /></div>
              <div className="detail-content">
                <label>Permissions</label>
                <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                  {user?.permissions?.publishAssignments && <span className="badge badge-primary">Assignments</span>}
                  {user?.permissions?.publishLectures && <span className="badge badge-primary">Lectures</span>}
                  {user?.permissions?.publishResources && <span className="badge badge-primary">Resources</span>}
                  {user?.permissions?.viewStudents && <span className="badge badge-primary">Students</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorProfile;
