import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Users, Calendar, FileText, ChevronLeft, Clock, CheckCircle, Download, Send, Paperclip, 
  AlertCircle, UploadCloud, Star, ExternalLink, Trash2, Edit, Save, Plus, X
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';
import BackButton from '../../components/ui/BackButton';
import SearchInput from '../../components/ui/SearchInput';
import ErrorBoundary from "../../components/ErrorBoundary";
import '../instructor/CreateAssignment.css';
import '../student/StudentAssignmentView.css'; // Reuse assignment view styles

const GroupTaskDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submissionData, setSubmissionData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState({});
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  
  // Manage Students state (Extra Feature)
  const [allStudents, setAllStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [updatingStudents, setUpdatingStudents] = useState(false);

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  const fetchTaskDetails = async () => {
    try {
      const res = await apiFetch(`/group-tasks/${id}`);
      if (!res.ok) throw new Error('Task not found');
      const data = await res.json();
      setTask(data);
      
      if (user.role === 'student') {
        checkStudentSubmission(id);
      } else if (user.role === 'instructor') {
        fetchBatchStudents(data.batch);
      }
    } catch (err) {
      toast.error('Task not found');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const fetchBatchStudents = async (batchName) => {
    try {
      const res = await apiFetch(`/users/batch/${batchName}`);
      const data = await res.json();
      setAllStudents(data);
    } catch (err) {
      console.error(err);
    }
  };

  const checkStudentSubmission = async (taskId) => {
    try {
      const res = await apiFetch(`/group-tasks/${taskId}/submissions`);
      const data = await res.json();
      const mySub = data.find(s => s.studentId?._id === user._id);
      if (mySub) {
        setHasSubmitted(true);
        setSubmissionData(mySub);
        setAnswers(mySub.answers || {});
        setAttachmentUrl(mySub.attachmentUrl || '');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingFile(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await apiFetch('/upload/assignment', { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        setAttachmentUrl(data.url);
        toast.success("File uploaded");
      }
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch('/group-tasks/submit', {
        method: 'POST',
        body: JSON.stringify({
          taskId: id,
          answers,
          attachmentUrl,
          content: answers['content'] || '',
          files: attachmentUrl ? [{ url: attachmentUrl, name: attachmentUrl.split('/').pop() }] : []
        })
      });
      if (res.ok) {
        const data = await res.json();
        setHasSubmitted(true);
        setSubmissionData(data);
        toast.success('Group Task submitted!');
      }
    } catch (err) {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddStudent = async (studentId) => {
    setUpdatingStudents(true);
    const currentStudents = task.assignedStudents.map(s => s._id || s);
    if (currentStudents.includes(studentId)) return toast.error("Already assigned");
    
    try {
      const updated = [...currentStudents, studentId];
      const res = await apiFetch(`/group-tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ assignedStudents: updated })
      });
      if (res.ok) {
        toast.success("Student added to group");
        fetchTaskDetails();
      }
    } finally {
      setUpdatingStudents(false);
    }
  };

  const handleRemoveStudent = async (studentId) => {
    if (!window.confirm("Remove student from this group?")) return;
    setUpdatingStudents(true);
    const currentStudents = task.assignedStudents.map(s => s._id || s);
    try {
      const updated = currentStudents.filter(id => id !== studentId);
      const res = await apiFetch(`/group-tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ assignedStudents: updated })
      });
      if (res.ok) {
        toast.success("Student removed");
        fetchTaskDetails();
      }
    } finally {
      setUpdatingStudents(false);
    }
  };

  if (loading) return <div className="loading-state">Loading group task details...</div>;

  const isInstructor = user.role === 'instructor';
  const now = new Date();
  const startDate = new Date(task.startDate);
  const endDate = new Date(task.endDate);
  const isExpired = now > endDate;
  const isBeforeStart = now < startDate;

  return (
    <ErrorBoundary>
      <motion.div
        className="create-assignment-page"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Header - IDENTICAL TO ASSIGNMENT */}
        <div className="create-assignment-header">
          <BackButton label={isInstructor ? "Back to Tasks" : "Back to Learn"} to={isInstructor ? "/instructor/group-tasks" : "/student/learn"} />
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '2rem' }}>
            <div>
              <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>{task.title}</h1>
              <p className="page-subtitle">
                {task.batch} • {task.groupName || 'Group Task'} • {hasSubmitted ? 'Submitted' : 'Pending'}
              </p>
            </div>
            
          {isInstructor && (
            <div className="header-actions" style={{ display: 'flex', gap: '0.75rem', marginBottom: '8px' }}>
              <Button variant="secondary" size="sm" icon={Edit} onClick={() => navigate(`/instructor/group-tasks/edit/${id}`)}>Edit</Button>
            </div>
          )}
          </div>
        </div>

        <div className="create-assignment-form">
          {/* Section: Timeline & Status - IDENTICAL TO ASSIGNMENT */}
          <div className="form-section card">
            <div className="form-grid grid-2">
              <div className={`timeline-item ${isBeforeStart ? 'active' : ''}`}>
                <Calendar size={18} />
                <div className="timeline-info">
                  <span className="label">Starts</span>
                  <span className="value">{startDate.toLocaleString()}</span>
                </div>
              </div>
              <div className={`timeline-item ${isExpired ? 'danger' : ''}`}>
                <Clock size={18} />
                <div className="timeline-info">
                  <span className="label">Deadline</span>
                  <span className="value">{endDate.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              {isBeforeStart && (
                <div className="alert alert-warning"><Clock size={20} /> <span>Task has not started yet.</span></div>
              )}
              {isExpired && !hasSubmitted && (
                <div className="alert alert-danger"><AlertCircle size={20} /> <span>Deadline has passed.</span></div>
              )}
              {!isInstructor && !isBeforeStart && !isExpired && !hasSubmitted && (
                <div className="alert alert-success" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#15803d', border: '1px solid #22c55e' }}>
                  <CheckCircle size={20} /> <span>Submission is open.</span>
                </div>
              )}
              {hasSubmitted && (
                <div className="alert alert-success" style={{ backgroundColor: '#22c55e', color: 'white' }}>
                  <CheckCircle size={20} /> <span>Group Task Submitted!</span>
                </div>
              )}
            </div>
          </div>

          {/* EXTRA FEATURE: Group Management - ONLY FOR INSTRUCTOR */}
          {isInstructor && (
            <div className="form-section card">
              <div className="section-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Users size={20} color="var(--primary)" />
                  <h2 style={{ margin: 0 }}>Manage Group Members ({task.assignedStudents?.length})</h2>
                </div>
              </div>
              <div className="form-grid grid-2">
                <div className="members-list">
                  <label className="label" style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Current Group</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                    {task.assignedStudents?.map(s => (
                      <div key={s._id} style={{ 
                        display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 14px', 
                        background: 'var(--bg-main)', border: '1px solid var(--border-color)', 
                        borderRadius: '20px', transition: 'var(--transition)' 
                      }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)' }}>{s.name}</span>
                        <button 
                          onClick={() => handleRemoveStudent(s._id)} 
                          style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    {task.assignedStudents?.length === 0 && <p className="text-muted" style={{ fontSize: '13px', fontStyle: 'italic' }}>No students assigned yet.</p>}
                  </div>
                </div>
                <div className="add-members">
                  <label className="label" style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Add New Member</label>
                  <SearchInput 
                    value={studentSearch} 
                    onChange={e => setStudentSearch(e.target.value)} 
                    placeholder="Search by name or email..." 
                    size="sm" 
                    onClear={() => setStudentSearch('')} 
                  />
                  {studentSearch && (
                    <div className="card mt-2" style={{ maxHeight: '250px', overflowY: 'auto', padding: '0', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
                      {allStudents.filter(s => (s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.email.toLowerCase().includes(studentSearch.toLowerCase())) && !task.assignedStudents.some(as => (as._id || as) === s._id)).map(s => (
                        <div 
                          key={s._id} 
                          className="add-student-row" 
                          style={{ 
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                            padding: '10px 15px', cursor: 'pointer', borderBottom: '1px solid var(--border-color)' 
                          }} 
                          onClick={() => handleAddStudent(s._id)}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600 }}>{s.name}</span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.email}</span>
                          </div>
                          <Plus size={16} color="var(--primary)" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Section: Description - IDENTICAL TO ASSIGNMENT */}
          <div className="form-section card">
            <div className="section-header">
              <h2>Description & Instructions</h2>
            </div>
            <div
              className="description-content html-content"
              style={{ color: 'var(--text-main)', lineHeight: '1.7', fontSize: '15px' }}
              dangerouslySetInnerHTML={{ __html: task.description }}
            ></div>
          </div>

          {/* Section: Resources - IDENTICAL TO ASSIGNMENT */}
          {task.attachmentUrls?.length > 0 && (
            <div className="form-section card">
              <div className="section-header">
                <h2>Learning Resources</h2>
              </div>
              <div className="form-grid" style={{ gap: '1rem' }}>
                {task.attachmentUrls.map((file, idx) => (
                  <a key={idx} href={file.url} target="_blank" rel="noreferrer" className="template-btn" style={{ justifyContent: 'flex-start', textDecoration: 'none' }}>
                    <FileText size={18} />
                    <span>{file.name}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Section: Submission - IDENTICAL TO ASSIGNMENT */}
          {!isInstructor && !hasSubmitted && task.submissionFields?.length > 0 && (
            <div className="form-section card">
              <div className="section-header">
                <h2>Submission</h2>
              </div>
              <div className="create-assignment-form" style={{ gap: '1.5rem' }}>
                {task.submissionFields.map((field, idx) => (
                  <div key={idx} className="form-group">
                    <label className="label">{field.label} {field.required && <span className="required">*</span>}</label>
                    {field.type === 'file' ? (
                      <div className="file-upload-area">
                        <input type="file" id={`f-${idx}`} className="file-input" onChange={handleFileUpload} disabled={uploadingFile} />
                        <label htmlFor={`f-${idx}`} className="file-upload-label">
                          {uploadingFile ? <div className="spinner" /> : (
                            <>
                              <UploadCloud size={24} />
                              <span>{attachmentUrl ? 'File Ready' : 'Click to upload your work'}</span>
                            </>
                          )}
                        </label>
                        {attachmentUrl && <div className="uploaded-file" style={{ marginTop: '1rem' }}><span>✓ {attachmentUrl.split('/').pop()}</span></div>}
                      </div>
                    ) : (
                      <input 
                        type="url" 
                        className="input" 
                        placeholder={field.placeholder || "https://..."}
                        value={answers[field.name] || ''}
                        onChange={e => setAnswers({...answers, [field.name]: e.target.value})}
                      />
                    )}
                  </div>
                ))}
                <div className="form-actions" style={{ marginTop: '1rem', borderTop: 'none', padding: 0 }}>
                  <Button variant="primary" loading={submitting} onClick={handleSubmit} className="w-full" disabled={isExpired || isBeforeStart || uploadingFile}>
                    Submit Group Task
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Submitted Status View - IDENTICAL TO ASSIGNMENT */}
          {hasSubmitted && (
            <div className="form-section card" style={{ textAlign: 'center', padding: '3rem !important' }}>
              <div className="success-icon-wrap" style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', marginBottom: '1rem' }}>
                <CheckCircle size={48} />
              </div>
              <h2>Submission Received</h2>
              <p className="text-secondary">Group Task submitted on {new Date(submissionData?.submittedAt || Date.now()).toLocaleString()}.</p>

              <div className="submission-summary card" style={{ marginTop: '2rem', textAlign: 'left', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  <h4 style={{ margin: 0 }}>Your Work</h4>
                  {submissionData?.grade && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(34, 197, 94, 0.1)', padding: '4px 12px', borderRadius: '20px', border: '1px solid #22c55e' }}>
                      <Star size={16} fill="#22c55e" color="#22c55e" />
                      <span style={{ fontWeight: 700, color: '#15803d' }}>Score: {submissionData.grade}/10</span>
                    </div>
                  )}
                </div>

                {submissionData?.feedback && (
                  <div style={{ marginBottom: '1.5rem', padding: '12px', backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--primary)' }}>
                    <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '4px' }}>Instructor Feedback:</span>
                    <p style={{ margin: 0, fontSize: '14px', fontStyle: 'italic', color: 'var(--text-main)' }}>"{submissionData.feedback}"</p>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {task.submissionFields?.map((field, idx) => {
                    const isFile = field.type === 'file';
                    const val = isFile ? (submissionData?.attachmentUrl || attachmentUrl) : (submissionData?.answers?.[field.name] || answers[field.name]);
                    return (
                      <div key={idx} className="submission-item">
                        <span className="label" style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>{field.label}</span>
                        {val ? (
                          isFile ? <a href={val} target="_blank" rel="noreferrer" style={{ fontSize: '14px', color: 'var(--primary)', textDecoration: 'underline' }}>View Uploaded File</a>
                                 : <a href={val} target="_blank" rel="noreferrer" style={{ fontSize: '14px', color: 'var(--primary)', textDecoration: 'underline' }}>{val}</a>
                        ) : <span className="text-muted">Not provided</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
              <Button variant="secondary" className="mt-6" style={{ margin: '1.5rem auto 0' }} onClick={() => navigate('/student/learn')} icon={ChevronLeft}>
                Back to Learn
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </ErrorBoundary>
  );
};

export default GroupTaskDetail;
