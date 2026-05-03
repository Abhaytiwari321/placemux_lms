import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FileText, CheckCircle, Clock, Save, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import ErrorBoundary from '../../components/ErrorBoundary';

const getDownloadUrl = (url) => {
  if (!url) return '';
  if (url.includes('/raw/upload/')) return url;
  return url.replace('/upload/', '/upload/fl_attachment/');
};

const ViewSubmissions = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState({}); // { submissionId: { grade, feedback } }
  const [savingGrade, setSavingGrade] = useState(null); // id of submission being saved

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      // Fetch assignment details
      const assignRes = await fetch(`${API_URL}/assignments/${id}`);
      if (assignRes.ok) {
        setAssignment(await assignRes.json());
      }

      // Fetch submissions
      const subRes = await fetch(`${API_URL}/submissions/assignment/${id}`);
      if (subRes.ok) {
        setSubmissions(await subRes.json());
      }
    } catch (err) {
      console.error("Error fetching submissions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGradeChange = (id, field, value) => {
    setGrading(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || { grade: '', feedback: '' }),
        [field]: value
      }
    }));
  };

  const handleGradeSubmit = async (submissionId) => {
    const data = grading[submissionId];
    if (!data || !data.grade) {
      toast.error("Please select a grade");
      return;
    }

    setSavingGrade(submissionId);
    try {
      const res = await fetch(`${API_URL}/submissions/${submissionId}/grade`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          grade: data.grade, 
          feedback: data.feedback || '' 
        })
      });

      if (res.ok) {
        toast.success("Grade saved successfully!");
        // Update local state
        setSubmissions(prev => prev.map(s => 
          s._id === submissionId 
            ? { ...s, grade: data.grade, feedback: data.feedback } 
            : s
        ));
      } else {
        throw new Error("Failed to save grade");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving grade");
    } finally {
      setSavingGrade(null);
    }
  };

  if (loading) {
    return <div className="loading-state">Loading submissions...</div>;
  }

  return (
    <ErrorBoundary>
      <motion.div 
        className="assignments-page"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ padding: '2rem' }}
      >
        <div className="page-header mb-8">
          <div className="header-info">
            <button className="btn-back" onClick={() => navigate('/instructor/assignments')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--text-muted)', marginBottom: '16px' }}>
              <ArrowLeft size={18} /> Back to Assignments
            </button>
            <h1 className="page-title">Submissions: {assignment?.title || 'Loading...'}</h1>
            <p className="page-subtitle">
              Review work submitted by students for this assignment.
            </p>
          </div>
        </div>

        {submissions.length === 0 ? (
          <div className="empty-state card">
            <Clock size={48} className="text-muted mb-4" />
            <h3>No submissions yet</h3>
            <p>Students haven't submitted anything for this assignment.</p>
          </div>
        ) : (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600 }}>Student Name</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600 }}>Email</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600 }}>Submitted At</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600 }}>Work Details</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600 }}>Grade (1-10)</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '16px', fontWeight: 500 }}>
                      {sub.studentName || 'Unknown Student'}
                    </td>
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                      {sub.studentEmail || 'N/A'}
                    </td>
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                      {sub.createdAt ? new Date(sub.createdAt).toLocaleString() : 'N/A'}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {sub.answers && Object.entries(sub.answers).map(([key, value]) => {
                          if (!value) return null;
                          return (
                            <a 
                              key={key} 
                              href={value} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', textDecoration: 'none', fontSize: '14px' }}
                            >
                              <ExternalLink size={14} />
                              {key}: View Link
                            </a>
                          )
                        })}
                        
                        {sub.attachmentUrl && (
                          <a 
                            href={getDownloadUrl(sub.attachmentUrl)} 
                            download
                            target="_blank" 
                            rel="noopener noreferrer" 
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', textDecoration: 'none', fontSize: '14px', fontWeight: 500 }}
                          >
                            <FileText size={14} />
                            Download: {sub.attachmentUrl.split('/').pop().split('?')[0] || 'Attachment'}
                          </a>
                        )}

                        {(!sub.answers || Object.keys(sub.answers).length === 0) && !sub.attachmentUrl && (
                          <span className="text-muted" style={{ fontSize: '14px' }}>No content provided.</span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '200px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <select 
                            className="input" 
                            style={{ padding: '4px 8px', width: '80px', height: 'auto', fontSize: '14px' }}
                            value={grading[sub._id]?.grade || sub.grade || ''}
                            onChange={(e) => handleGradeChange(sub._id, 'grade', e.target.value)}
                          >
                            <option value="">Score</option>
                            {[...Array(11)].map((_, i) => (
                              <option key={i} value={i}>{i}/10</option>
                            ))}
                          </select>
                          <button 
                            className="btn btn-primary btn-sm"
                            style={{ padding: '4px 8px' }}
                            onClick={() => handleGradeSubmit(sub._id)}
                            disabled={savingGrade === sub._id}
                          >
                            {savingGrade === sub._id ? '...' : <Save size={16} />}
                          </button>
                          {sub.grade && (
                            <div title="Graded" style={{ color: 'var(--success)' }}>
                              <CheckCircle size={18} />
                            </div>
                          )}
                        </div>
                        <textarea 
                          placeholder="Feedback (optional)" 
                          className="input"
                          style={{ fontSize: '12px', padding: '6px', height: '60px', resize: 'none' }}
                          value={grading[sub._id]?.feedback || sub.feedback || ''}
                          onChange={(e) => handleGradeChange(sub._id, 'feedback', e.target.value)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </ErrorBoundary>
  );
};

export default ViewSubmissions;
