import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, Search, Calendar, CheckCircle, Clock, 
  ChevronRight, ArrowRight, ExternalLink, Star
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import './StudentAssignments.css';

const StudentAssignments = () => {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignmentsRes, submissionsRes] = await Promise.all([
          fetch(`${API_URL}/assignments`),
          fetch(`${API_URL}/submissions/student/${user?._id || 'mock-student'}`)
        ]);
        
        const assignmentsData = await assignmentsRes.json();
        const submissionsData = await submissionsRes.json();
        
        setAssignments(assignmentsData);
        setSubmissions(submissionsData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [user]);

  const getSubmissionForAssignment = (assignmentId) => {
    return submissions.find(s => s.assignmentId === assignmentId);
  };

  const filteredAssignments = assignments.filter(a => {
    const sub = getSubmissionForAssignment(a._id);
    if (filter === 'all') return true;
    if (filter === 'pending') return !sub;
    if (filter === 'submitted') return !!sub;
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
                  {getSubmissionForAssignment(assignment._id) ? (
                    <CheckCircle size={20} className="text-success" />
                  ) : (
                    <Clock size={20} className="text-warning" />
                  )}
                </div>
                <div className="assignment-item-info">
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
                    <div className="batch-badge">{assignment.batch}</div>
                    {getSubmissionForAssignment(assignment._id) && (
                      <div className={`batch-badge ${getSubmissionForAssignment(assignment._id).grade ? 'grade-badge-active' : 'status-badge-submitted'}`}>
                        {getSubmissionForAssignment(assignment._id).grade ? (
                          <>
                            <Star size={12} fill="currentColor" />
                            <span>Score: {getSubmissionForAssignment(assignment._id).grade}/10</span>
                          </>
                        ) : (
                          <span>Submitted</span>
                        )}
                      </div>
                    )}
                  </div>
                  <h3>{assignment.title}</h3>
                  <div className="assignment-meta">
                    <span><Calendar size={14} /> Due: {new Date(assignment.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="assignment-item-actions">
                <button 
                  className="btn btn-primary btn-sm" 
                  onClick={() => navigate(`/student/assignments/${assignment._id}`, { state: { assignment } })}
                >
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

    </motion.div>
  );
};

export default StudentAssignments;
