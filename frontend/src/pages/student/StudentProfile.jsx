import { useAuth } from '../../context/AuthContext';
import { Mail, Shield, Hash, GraduationCap } from 'lucide-react';
import './StudentProfile.css';

const StudentProfile = () => {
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
              <p className="profile-role">Student</p>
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
                <label>Student Code</label>
                <div className="badge badge-primary">{user?.code}</div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"><GraduationCap size={20} /></div>
              <div className="detail-content">
                <label>Batch</label>
                <div>{user?.batch}</div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"><GraduationCap size={20} /></div>
              <div className="detail-content">
                <label>Course</label>
                <div>{user?.course || 'Not Assigned'}</div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon"><Shield size={20} /></div>
              <div className="detail-content">
                <label>Account Status</label>
                <div className="badge badge-success">Active</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
