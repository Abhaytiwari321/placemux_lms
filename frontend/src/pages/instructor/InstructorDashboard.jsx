import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';
import { 
  Video, FileText, ExternalLink, Bug, LayoutGrid, Target
} from 'lucide-react';
import { motion } from 'framer-motion';

import './InstructorDashboard.css';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);

  useEffect(() => {
    // Fetch batches with authentication
    apiFetch('/batches')
      .then(res => res.json())
      .then(json => setBatches(json.data || []))
      .catch(err => console.error(err));
  }, []);

  const importantLinks = [
    { id: 1, title: 'Report a Bug', icon: <Bug size={18} />, url: 'https://docs.google.com/forms/d/e/1FAIpQLSeqsy79tsfAHampZuWQx1cCRiJCzULw0z4SzJ_D_kpS5wGt4A/viewform?usp=publish-editor', color: '#ef4444' },
    // { id: 2, title: 'Help Center', icon: <HelpCircle size={18} />, url: '#', color: 'var(--primary)' },
    // { id: 3, title: 'Community Discord', icon: <MessageSquare size={18} />, url: '#', color: '#5865F2' },
  ];

  return (
    <motion.div 
      className="instructor-dashboard"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Important Links Section */}
      <div className="card mb-8">
        <div className="card-header-flex mb-6">
          <h2 className="section-title m-0"><LayoutGrid size={18} className="mr-2" style={{ marginRight: '8px', verticalAlign: 'middle' }} /> Quick Links</h2>
          <span className="badge badge-outline">Resource Access</span>
        </div>

        <div className="important-links-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {importantLinks.map(link => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="important-link-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '1rem',
                backgroundColor: 'var(--bg-hover)',
                borderRadius: '12px',
                textDecoration: 'none',
                color: 'var(--text-main)',
                border: `1px solid var(--border-color)`,
                transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.borderColor = link.color;
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ color: link.color }}>{link.icon}</div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, margin: 0 }}>{link.title}</h4>
              </div>
              <ExternalLink size={14} color="var(--text-muted)" />
            </a>
          ))}
        </div>
      </div>

      {/* Quick Actions Section */}
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
          {user?.permissions?.publishAssignments && (
            <button className="btn btn-outline" style={{justifyContent: 'flex-start', padding: '1rem', borderStyle: 'dashed'}} onClick={() => navigate('/instructor/assignments/create')}>
              <div style={{backgroundColor: 'var(--primary-50)', padding: '0.5rem', borderRadius: '8px', marginRight: '1rem'}}>
                <FileText size={20} color="var(--primary)" />
              </div>
              <div style={{textAlign: 'left'}}>
                <div style={{fontWeight: 600, color: 'var(--text-main)', fontSize: '14px'}}>Create New Assignment</div>
                <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>Upload videos and set deadlines</div>
              </div>
            </button>
          )}
          
          {user?.permissions?.publishLectures && (
            <button className="btn btn-outline" style={{justifyContent: 'flex-start', padding: '1rem', borderStyle: 'dashed'}} onClick={() => navigate('/instructor/lectures/create')}>
              <div style={{backgroundColor: 'var(--warning-light)', padding: '0.5rem', borderRadius: '8px', marginRight: '1rem'}}>
                <Video size={20} color="var(--warning)" />
              </div>
              <div style={{textAlign: 'left'}}>
                <div style={{fontWeight: 600, color: 'var(--text-main)', fontSize: '14px'}}>Create New Lecture</div>
                <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>Videos, links, and scheduled content</div>
              </div>
            </button>
          )}

          {user?.permissions?.publishGroupTask && (
            <button className="btn btn-outline" style={{justifyContent: 'flex-start', padding: '1rem', borderStyle: 'dashed'}} onClick={() => navigate('/instructor/create-group-task')}>
              <div style={{backgroundColor: 'rgba(34, 197, 94, 0.1)', padding: '0.5rem', borderRadius: '8px', marginRight: '1rem'}}>
                <Target size={20} color="#22c55e" />
              </div>
              <div style={{textAlign: 'left'}}>
                <div style={{fontWeight: 600, color: 'var(--text-main)', fontSize: '14px'}}>Create Group Task</div>
                <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>Assign specific tasks to student groups</div>
              </div>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default InstructorDashboard;
