import { useState, useEffect } from 'react';
import { 
  FileText, Search, Calendar, CheckCircle, Clock, 
  ChevronRight, ArrowRight, X, ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';
import './StudentAssignments.css';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, submitted
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/assignments')
      .then(res => res.json())
      .then(data => {
        setAssignments(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredAssignments = assignments.filter(a => {
    if (filter === 'all') return true;
    // In a real app, we'd check if the student has submitted.
    // For now, we'll just show all.
    return true;
  });

  return (
    <motion.div 
      className="student-assignments-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="page-header mb-8">
        <div className="header-info">
          <h1 className="page-title">My Assignments</h1>
          <p className="page-subtitle">Track your progress and submit your work.</p>
        </div>
      </div>

      <div className="card filter-bar mb-6">
        <div className="filter-tabs">
          <button 
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Assignments
          </button>
          <button 
            className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button 
            className={`filter-tab ${filter === 'submitted' ? 'active' : ''}`}
            onClick={() => setFilter('submitted')}
          >
            Submitted
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading your assignments...</div>
      ) : filteredAssignments.length > 0 ? (
        <div className="assignments-list">
          {filteredAssignments.map((assignment) => (
            <motion.div 
              key={assignment._id}
              className="card assignment-item-card"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="assignment-item-content">
                <div className="assignment-status-icon">
                  <Clock size={20} className="text-warning" />
                </div>
                <div className="assignment-item-info">
                  <div className="batch-badge">{assignment.batch}</div>
                  <h3>{assignment.title}</h3>
                  <div className="assignment-meta">
                    <span><Calendar size={14} /> Due: {new Date(assignment.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="assignment-item-actions">
                <button className="btn btn-primary btn-sm" onClick={() => setSelectedAssignment(assignment)}>
                  View Details <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <FileText size={48} className="text-muted mb-4" />
          <h3>No assignments found</h3>
          <p>You're all caught up! No assignments have been posted for your batch yet.</p>
        </div>
      )}

      {selectedAssignment && (
        <div className="modal-overlay" onClick={() => setSelectedAssignment(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Assignment Details</h2>
              <button className="modal-close" onClick={() => setSelectedAssignment(null)}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="badge badge-warning mb-4">Deadline: {new Date(selectedAssignment.endDate).toLocaleDateString()}</div>
              <h3 className="text-xl font-bold mb-4">{selectedAssignment.title}</h3>
              <div className="description-content" dangerouslySetInnerHTML={{ __html: selectedAssignment.description }}></div>
              
              {selectedAssignment.videoUrl && (
                <div className="video-section mt-6">
                  <h4 className="font-semibold mb-2">Reference Video</h4>
                  <a href={selectedAssignment.videoUrl} target="_blank" rel="noopener noreferrer" className="video-link">
                    Watch Video Lesson <ExternalLink size={14} />
                  </a>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setSelectedAssignment(null)}>Close</button>
              <button className="btn btn-primary">Submit Assignment</button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StudentAssignments;
