import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Calendar, Clock, ExternalLink,
  UploadCloud, AlertCircle, CheckCircle, FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import '../instructor/CreateAssignment.css';

const getDownloadUrl = (url) => {
  if (!url) return '';
  if (!url.includes('cloudinary.com')) return url;
  
  // Encode spaces in the URL to prevent fetch failures
  const processedUrl = url.replace(/ /g, '%20');
  
  if (processedUrl.includes('/raw/upload/')) return processedUrl;
  return processedUrl.replace('/upload/', '/upload/fl_attachment/');
};

const StudentAssignmentView = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [assignment, setAssignment] = useState(location.state?.assignment || null);
  const [loading, setLoading] = useState(!assignment);
  const [error, setError] = useState(null);

  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkingSubmission, setCheckingSubmission] = useState(true);
  const [answers, setAnswers] = useState({});
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        if (!assignment) {
          const res = await fetch(`http://localhost:5000/api/assignments/${id}`);
          if (!res.ok) throw new Error('Assignment not found');
          const data = await res.json();
          setAssignment(data);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load assignment details.');
      } finally {
        setLoading(false);
      }
    };

    const checkSubmission = async () => {
      if (!user) return;
      try {
        const res = await fetch(`http://localhost:5000/api/submissions/student/${id}/${user._id || 'mock-student'}`);
        if (res.ok) {
          const data = await res.json();
          if (data) setHasSubmitted(true);
        }
      } catch (err) {
        console.error("Error checking submission status", err);
      } finally {
        setCheckingSubmission(false);
      }
    };

    fetchAssignment();
    checkSubmission();
  }, [id, assignment, user]);

  if (loading) {
    return <div className="loading-state">Loading assignment details...</div>;
  }

  if (error || !assignment) {
    return (
      <div className="empty-state card">
        <AlertCircle size={48} className="text-danger mb-4" />
        <h3>Error</h3>
        <p>{error || "Assignment could not be found."}</p>
        <button className="btn btn-outline mt-4" onClick={() => navigate('/student/assignments')}>
          <ArrowLeft size={16} /> Back to Assignments
        </button>
      </div>
    );
  }

  const now = new Date();
  const startDate = new Date(assignment.startDate);
  const endDate = new Date(assignment.endDate);

  const isBeforeStart = now < startDate;
  const isAfterEnd = now > endDate;
  const isSubmitEnabled = !isBeforeStart && !isAfterEnd && !hasSubmitted;

  const handleAnswerChange = (name, value) => {
    setAnswers(prev => ({ ...prev, [name]: value }));
  };

  const handleDownload = async (url, fileName) => {
    console.log(`Starting download for: ${fileName}`, url);
    const downloadToast = toast.loading(`Preparing ${fileName}...`);
    try {
      // For URLs with fl_attachment, the server already sends the download header.
      // We just need to trigger the browser's native download.
      if (url.includes('fl_attachment')) {
        const link = document.createElement('a');
        link.href = url;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        toast.success("Download started!", { id: downloadToast });
        setTimeout(() => {
          if (document.body.contains(link)) document.body.removeChild(link);
        }, 100);
        return;
      }

      // For other URLs (like raw PDFs), use fetch + blob to force download
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      if (blob.size === 0) {
        throw new Error("Received an empty file (0KB).");
      }

      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      
      toast.success("Download complete!", { id: downloadToast });
      
      setTimeout(() => {
        if (document.body.contains(link)) document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }, 200);
      
    } catch (err) {
      console.error("Advanced download failed:", err);
      toast.error("Opening in new tab...", { id: downloadToast });
      // Final fallback: open in a new tab so user can at least view/print
      window.open(url, '_blank');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);
    const formDataUpload = new FormData();
    formDataUpload.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/api/upload/assignment", {
        method: "POST",
        body: formDataUpload,
      });

      if (res.ok) {
        const data = await res.json();
        setAttachmentUrl(data.url);
      } else {
        alert("Failed to upload file");
      }
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async () => {
    if (!isSubmitEnabled) return;
    setSubmitting(true);

    try {
      const res = await fetch('http://localhost:5000/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: id,
          studentId: user?._id || 'mock-student',
          studentName: user?.name || 'Mock Student',
          studentEmail: user?.email || 'mock@student.com',
          answers,
          attachmentUrl
        })
      });

      if (res.ok) {
        setHasSubmitted(true);
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to submit assignment');
      }
    } catch (err) {
      console.error("Submission error:", err);
      alert('Error submitting assignment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className="create-assignment-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="create-assignment-header">
        <button
          className="btn-back"
          onClick={() => navigate('/student/learn')}
        >
          <ArrowLeft size={20} />
          Back to Learn
        </button>
        <h1 className="page-title">{assignment.title}</h1>
        <p className="page-subtitle">
          {assignment.batch} • {hasSubmitted ? 'Submitted' : 'Pending Submission'}
        </p>
      </div>

      <div className="create-assignment-form">
        {/* Section: Timeline & Status */}
        <div className="form-section card">
          <div className="section-header">
            <h2>Timeline & Status</h2>
            <p className="section-subtitle">Important dates and submission status</p>
          </div>

          <div className="form-grid grid-2">
            <div className={`timeline-item ${isBeforeStart ? 'active' : ''}`}>
              <Calendar size={18} />
              <div className="timeline-info">
                <span className="label">Starts</span>
                <span className="value">{startDate.toLocaleString()}</span>
              </div>
            </div>
            <div className={`timeline-item ${isAfterEnd ? 'danger' : ''}`}>
              <Clock size={18} />
              <div className="timeline-info">
                <span className="label">Deadline</span>
                <span className="value">{endDate.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Dynamic Alerts */}
          <div style={{ marginTop: '1.5rem' }}>
            {isBeforeStart && (
              <div className="alert alert-warning">
                <Clock size={20} />
                <span>Assignment has not started yet. You cannot submit until {startDate.toLocaleString()}.</span>
              </div>
            )}

            {isAfterEnd && !hasSubmitted && (
              <div className="alert alert-danger">
                <AlertCircle size={20} />
                <span>Assignment has ended. The deadline has passed.</span>
              </div>
            )}

            {isSubmitEnabled && !hasSubmitted && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#15803d', border: '1px solid #22c55e' }}>
                <CheckCircle size={20} />
                <span>Submission is open. Please submit before the deadline.</span>
              </div>
            )}

            {hasSubmitted && (
              <div className="alert alert-success" style={{ backgroundColor: '#22c55e', color: 'white' }}>
                <CheckCircle size={20} />
                <span>Assignment Submitted! You have successfully completed this task.</span>
              </div>
            )}
          </div>
        </div>

        {/* Section: Description */}
        <div className="form-section card">
          <div className="section-header">
            <h2>Description & Instructions</h2>
            <p className="section-subtitle">Review the requirements for this assignment</p>
          </div>
          <div
            className="description-content html-content"
            style={{ color: 'var(--text-main)', lineHeight: '1.7', fontSize: '15px' }}
            dangerouslySetInnerHTML={{ __html: assignment.description }}
          ></div>
        </div>

        {/* Section: Resources */}
        {(assignment.videoUrl || assignment.attachmentUrl || (assignment.attachmentUrls && assignment.attachmentUrls.length > 0)) && (
          <div className="form-section card">
            <div className="section-header">
              <h2>Learning Resources</h2>
              <p className="section-subtitle">Download attachments or watch reference videos</p>
            </div>
            <div className="form-grid" style={{ gap: '1rem' }}>
              {assignment.videoUrl && (
                <a href={assignment.videoUrl} target="_blank" rel="noopener noreferrer" className="template-btn" style={{ justifyContent: 'flex-start' }}>
                  <ExternalLink size={18} />
                  <span>Video Lesson</span>
                </a>
              )}
              {assignment.attachmentUrl && (!assignment.attachmentUrls || assignment.attachmentUrls.length === 0) && (
                <button
                  type="button"
                  onClick={() => handleDownload(getDownloadUrl(assignment.attachmentUrl), assignment.attachmentUrl.split('/').pop())}
                  className="template-btn"
                  style={{ justifyContent: 'flex-start', width: '100%', textAlign: 'left' }}
                >
                  <FileText size={18} />
                  <span>{assignment.attachmentUrl.split('/').pop().split('?')[0] || 'Attached File'}</span>
                </button>
              )}
              {assignment.attachmentUrls && assignment.attachmentUrls.map((att, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleDownload(getDownloadUrl(att.url), att.name || att.url.split('/').pop())}
                  className="template-btn"
                  style={{ justifyContent: 'flex-start', width: '100%', textAlign: 'left' }}
                >
                  <FileText size={18} />
                  <span>{att.name || att.url.split('/').pop().split('?')[0] || 'Attached File'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Section: Submission */}
        {assignment.submissionFields && assignment.submissionFields.length > 0 && !hasSubmitted && (
          <div className="form-section card">
            <div className="section-header">
              <h2>Your Submission</h2>
              <p className="section-subtitle">Fill in the required fields and upload your work</p>
            </div>
            <div className="create-assignment-form" style={{ gap: '1.5rem' }}>
              {assignment.submissionFields.map((field, idx) => (
                <div key={idx} className="form-group">
                  <label className="label">
                    {field.label} {field.required && <span className="required">*</span>}
                  </label>
                  {field.type === 'file' ? (
                    <div className="file-upload-area">
                      <input
                        type="file"
                        id={`file-${idx}`}
                        className="file-input"
                        disabled={!isSubmitEnabled || uploadingFile}
                        onChange={handleFileUpload}
                      />
                      <label htmlFor={`file-${idx}`} className="file-upload-label">
                        {uploadingFile ? (
                          <div className="spinner"></div>
                        ) : (
                          <>
                            <UploadCloud size={24} />
                            <span>{attachmentUrl ? 'File Selected' : 'Click to upload your work'}</span>
                          </>
                        )}
                      </label>
                      {attachmentUrl && !uploadingFile && (
                        <div className="uploaded-file" style={{ marginTop: '1rem' }}>
                          <span>✓ {attachmentUrl.split('/').pop()}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      type="url"
                      className="input"
                      placeholder={field.placeholder || "https://..."}
                      disabled={!isSubmitEnabled}
                      value={answers[field.name] || ''}
                      onChange={(e) => handleAnswerChange(field.name, e.target.value)}
                    />
                  )}
                </div>
              ))}

              <div className="form-actions" style={{ marginTop: '1rem', borderTop: 'none', padding: 0 }}>
                <button
                  className={`btn btn-large ${isSubmitEnabled ? 'btn-primary' : 'btn-outline'}`}
                  disabled={!isSubmitEnabled || submitting || uploadingFile}
                  onClick={handleSubmit}
                  style={{ width: '100%' }}
                >
                  {submitting ? 'Submitting...' : 'Submit Assignment'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Submitted Status View */}
        {hasSubmitted && (
          <div className="form-section card" style={{ textAlign: 'center', padding: '3rem !important' }}>
            <div className="success-icon-wrap" style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', marginBottom: '1rem' }}>
              <CheckCircle size={48} />
            </div>
            <h2>Submission Received</h2>
            <p className="text-secondary">You have already submitted this assignment. You can view your submissions in the dashboard.</p>
            <button className="btn btn-outline mt-6" style={{ margin: '1.5rem auto 0' }} onClick={() => navigate('/student/learn')}>
              Back to Learn
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StudentAssignmentView;
