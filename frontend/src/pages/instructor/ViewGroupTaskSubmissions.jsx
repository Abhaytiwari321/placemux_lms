import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FileText, CheckCircle, Clock, ArrowLeft, 
  ExternalLink, Save, Download, Users, Paperclip
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { apiFetch } from '../../utils/api';
import ErrorBoundary from '../../components/ErrorBoundary';
import Button from '../../components/ui/Button';
import BackButton from '../../components/ui/BackButton';

const ViewGroupTaskSubmissions = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState({});
  const [savingGrade, setSavingGrade] = useState(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const taskRes = await apiFetch(`/group-tasks/${id}`);
      if (taskRes.ok) {
        const json = await taskRes.json();
        setTask(json.data);
      }

      const subRes = await apiFetch(`/group-tasks/${id}/submissions`);
      if (subRes.ok) {
        const json = await subRes.json();
        setSubmissions(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGradeChange = (id, field, value) => {
    setGrading(prev => ({
      ...prev,
      [id]: { ...(prev[id] || { grade: '', feedback: '' }), [field]: value }
    }));
  };

  const handleGradeSubmit = async (submissionId) => {
    const data = grading[submissionId];
    if (!data || !data.grade) return toast.error("Select a grade");

    setSavingGrade(submissionId);
    try {
      const res = await apiFetch(`/group-tasks/submissions/${submissionId}/grade`, {
        method: 'PUT',
        body: JSON.stringify({ grade: data.grade, feedback: data.feedback || '' })
      });

      if (res.ok) {
        toast.success("Grade saved!");
        setSubmissions(prev => prev.map(s => s._id === submissionId ? { ...s, grade: data.grade, feedback: data.feedback, status: 'graded' } : s));
      }
    } catch (err) {
      toast.error("Error saving grade");
    } finally {
      setSavingGrade(null);
    }
  };

  if (loading) return <div className="loading-state">Loading submissions...</div>;

  return (
    <ErrorBoundary>
      <motion.div className="assignments-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '16px' }}>
          <BackButton label="Back to Task" to={`/instructor/group-tasks/${id}`} />
        </div>

        <div className="card mb-6" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>{task?.title}</h1>
            <p className="text-muted text-sm">{task?.groupName || 'Group Task Submissions'}</p>
          </div>
          <div className="stat-pill">
            <span className="label">Total Submissions</span>
            <span className="value" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', textAlign: 'right', display: 'block' }}>{submissions.length}</span>
          </div>
        </div>

        {submissions.length === 0 ? (
          <div className="empty-state card">
            <Clock size={48} className="text-muted mb-4" />
            <h3>No submissions yet</h3>
            <p>Students haven't submitted anything for this group task.</p>
          </div>
        ) : (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-hover)' }}>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase' }}>Student</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase' }}>Submitted At</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase' }}>Work Details</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase' }}>Grading</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 700, fontSize: '14px' }}>{sub.studentId?.name || 'Unknown'}</span>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{sub.studentId?.email}</span>
                        <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                          <span style={{ fontSize: '10px', background: 'var(--bg-hover)', padding: '2px 6px', borderRadius: '4px' }}>{sub.studentId?.batch || 'No Batch'}</span>
                          <span style={{ fontSize: '10px', background: 'var(--bg-hover)', padding: '2px 6px', borderRadius: '4px' }}>{sub.studentId?.course || 'No Course'}</span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '13px' }}>
                      {new Date(sub.submittedAt).toLocaleString()}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {sub.content && (
                          <div style={{ marginBottom: '8px', padding: '8px', background: 'var(--bg-main)', borderRadius: '6px', fontSize: '12px', borderLeft: '3px solid var(--primary)' }}>
                            <span style={{ fontWeight: 700, display: 'block', marginBottom: '4px' }}>Notes:</span>
                            {sub.content}
                          </div>
                        )}
                        
                        {Object.entries(sub.answers || {}).map(([key, value]) => (
                          <div key={key} style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>{key}:</span>
                            <a href={value} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              View Submission <ExternalLink size={12} />
                            </a>
                          </div>
                        ))}
                        
                        {sub.attachmentUrl && (
                          <a href={sub.attachmentUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontWeight: 700, fontSize: '13px', textDecoration: 'none', marginTop: '4px' }}>
                            <Paperclip size={14} /> Download File
                          </a>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '220px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <select className="input-field" style={{ padding: '4px 8px', width: '85px', height: 'auto', fontSize: '13px' }} value={grading[sub._id]?.grade || sub.grade || ''} onChange={(e) => handleGradeChange(sub._id, 'grade', e.target.value)}>
                            <option value="">Score</option>
                            {[...Array(11)].map((_, i) => <option key={i} value={i}>{i}/10</option>)}
                          </select>
                          <Button variant="primary" size="sm" style={{ padding: '4px 8px' }} onClick={() => handleGradeSubmit(sub._id)} loading={savingGrade === sub._id} icon={Save} />
                          {sub.status === 'graded' && <CheckCircle size={18} color="var(--success)" />}
                        </div>
                        <textarea placeholder="Feedback" className="input-field" style={{ fontSize: '12px', padding: '6px', height: '60px', resize: 'none' }} value={grading[sub._id]?.feedback || sub.feedback || ''} onChange={(e) => handleGradeChange(sub._id, 'feedback', e.target.value)} />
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

export default ViewGroupTaskSubmissions;
