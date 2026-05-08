import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Editor } from "primereact/editor";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.css";
import "primeicons/primeicons.css";
import { 
  Users, Calendar, FileText, ChevronLeft, Search, Check, Info, Plus, Trash2, Upload, X, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import BackButton from '../../components/ui/BackButton';
import SearchInput from '../../components/ui/SearchInput';
import ErrorBoundary from "../../components/ErrorBoundary";
import './CreateGroupTask.css';

const CreateGroupTask = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    groupName: '',
    description: '',
    batch: '',
    assignedStudents: [],
    startDate: '',
    endDate: '',
    attachmentUrls: [],
    submissionFields: []
  });

  const fieldTemplates = [
    { name: "github", label: "GitHub Repository Link", type: "link", placeholder: "https://github.com/username/repo" },
    { name: "live", label: "Live Project Link", type: "link", placeholder: "https://yourproject.vercel.app" },
    { name: "other", label: "Other Link", type: "link", placeholder: "https://example.com" },
    { name: "attachment", label: "File Attachment", type: "file", placeholder: "Upload files (PDF, ZIP, etc.)" },
  ];

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await apiFetch('/batches');
      const json = await res.json();
      setBatches(json.data || []);
    } catch (err) {
      toast.error('Failed to load batches');
    }
  };

  useEffect(() => {
    if (formData.batch) {
      fetchStudents(formData.batch);
    } else {
      setStudents([]);
    }
  }, [formData.batch]);

  const fetchStudents = async (batchName) => {
    try {
      const res = await apiFetch(`/users/batch/${batchName}`);
      if (res.ok) {
        const json = await res.json();
        setStudents(Array.isArray(json.data) ? json.data : []);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error(err);
      setStudents([]);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);
    const fd = new FormData();
    fd.append("file", file);

    try {
      const res = await apiFetch('/upload/assignment', {
        method: "POST",
        body: fd,
      });

      if (res.ok) {
        const json = await res.json();
        const data = json.data;
        setFormData(prev => ({
          ...prev,
          attachmentUrls: [...(prev.attachmentUrls || []), { url: data.url, name: data.fileName || file.name }],
        }));
        toast.success("File uploaded!");
      }
    } finally {
      setUploadingFile(false);
    }
  };

  const addSubmissionField = (template) => {
    if (formData.submissionFields.some(f => f.name === template.name)) {
      return toast.error("Field already added");
    }
    setFormData(prev => ({
      ...prev,
      submissionFields: [...prev.submissionFields, { ...template, required: false }]
    }));
  };

  const toggleFieldRequired = (index) => {
    setFormData(prev => ({
      ...prev,
      submissionFields: prev.submissionFields.map((field, i) => 
        i === index ? { ...field, required: !field.required } : field
      )
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) { toast.error("Title is required"); return false; }
    if (!formData.batch) { toast.error("Batch is required"); return false; }
    if (formData.assignedStudents.length === 0) { toast.error("Assign at least one student"); return false; }
    if (!formData.description.trim()) { toast.error("Description is required"); return false; }
    if (!formData.startDate) { toast.error("Start date is required"); return false; }
    if (!formData.endDate) { toast.error("End date is required"); return false; }
    if (formData.submissionFields.length === 0) { toast.error("Add at least one submission field"); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await apiFetch('/group-tasks', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        toast.success('Group Task published!');
        navigate('/instructor/group-tasks');
      } else {
        const json = await res.json();
        toast.error(json.message || 'Failed to create');
      }
    } catch (err) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const toggleStudent = (id) => {
    setFormData(prev => ({
      ...prev,
      assignedStudents: prev.assignedStudents.includes(id)
        ? prev.assignedStudents.filter(sid => sid !== id)
        : [...prev.assignedStudents, id]
    }));
  };

  return (
    <ErrorBoundary>
      <motion.div className="pm-form-container" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="pm-form-header">
          <div className="pm-form-header-title">
            <BackButton label="Back to Group Tasks" to="/instructor/group-tasks" />
            <h1 className="page-title">Publish Group Task</h1>
          </div>
          <div className="pm-form-header-actions">
            <Button variant="secondary" onClick={() => navigate('/instructor/group-tasks')}>Cancel</Button>
            <Button type="submit" onClick={handleSubmit} loading={loading} icon={Plus}>
              Publish Task
            </Button>
          </div>
        </div>

        <form className="pm-form-layout" onSubmit={handleSubmit}>
          <div className="pm-form-main">
            {/* Basic Info */}
            <div className="pm-form-section">
              <h2 className="pm-form-section-title"><FileText size={20} /> Task Details</h2>
              <div className="form-grid grid-2">
                <div className="input-group">
                  <label className="input-label">Task Title *</label>
                  <input type="text" className="input-field" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required placeholder="e.g. Frontend Refactor Group A" />
                </div>
                <div className="input-group">
                  <label className="input-label">Group Name (Optional)</label>
                  <input type="text" className="input-field" value={formData.groupName} onChange={e => setFormData({...formData, groupName: e.target.value})} placeholder="e.g. Team Alpha" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Description & Instructions *</label>
                <Editor value={formData.description} onTextChange={(e) => setFormData({...formData, description: e.htmlValue || ""})} style={{ height: '350px' }} />
              </div>
            </div>

            {/* Submission Requirements - MATCHING ASSIGNMENT */}
            <div className="pm-form-section">
              <h2 className="pm-form-section-title"><Check size={20} /> Submission Requirements</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '1.5rem' }}>Define what students must provide for this group task.</p>
              
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                {fieldTemplates.map(t => (
                  <Button key={t.name} type="button" variant="secondary" size="sm" onClick={() => addSubmissionField(t)} icon={Plus}>
                    {t.label}
                  </Button>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {formData.submissionFields.map((field, idx) => (
                  <div key={idx} className="resource-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div className="badge badge-primary">{field.type}</div>
                      <span style={{ fontWeight: 600 }}>{field.label}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                        <input type="checkbox" checked={field.required} onChange={() => toggleFieldRequired(idx)} style={{ width: '16px', height: '16px' }} />
                        <span>Required</span>
                      </label>
                      <Button variant="ghost" size="sm" className="text-danger" onClick={() => setFormData({...formData, submissionFields: formData.submissionFields.filter((_, i) => i !== idx)})} icon={Trash2} />
                    </div>
                  </div>
                ))}
                {formData.submissionFields.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--bg-main)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                    <p style={{ color: 'var(--text-muted)' }}>No submission fields added yet. (Required)</p>
                  </div>
                )}
              </div>
            </div>

            {/* Resources */}
            <div className="pm-form-section">
              <h2 className="pm-form-section-title"><Upload size={20} /> Resources & Attachments</h2>
              <div className="upload-dropzone">
                <input type="file" id="task-file" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={handleFileUpload} />
                <Upload size={32} className="upload-dropzone-icon" />
                <p style={{ fontWeight: 600 }}>{uploadingFile ? 'Uploading...' : 'Click or drag to upload'}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Reference documents or starter files</p>
              </div>
              <div className="resources-list mt-6">
                {formData.attachmentUrls.map((file, idx) => (
                  <div key={idx} className="resource-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <FileText size={18} color="var(--primary)" />
                      <span style={{ fontWeight: 500 }}>{file.name}</span>
                    </div>
                    <Button variant="ghost" size="sm" className="text-danger" onClick={() => setFormData({...formData, attachmentUrls: formData.attachmentUrls.filter((_, i) => i !== idx)})} icon={X} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pm-form-sidebar">
            {/* EXTRA FEATURE: Specific Student Targeting */}
            <div className="pm-form-section">
              <h3 className="pm-form-section-title"><Users size={18} /> Group Selection</h3>
              <div className="input-group">
                <label className="input-label">Target Batch *</label>
                <select className="input-field" value={formData.batch} onChange={e => setFormData({...formData, batch: e.target.value})} required>
                  <option value="">Select Batch</option>
                  {batches.map(b => <option key={b._id} value={b.name}>{b.name}</option>)}
                </select>
              </div>

              {formData.batch ? (
                <div style={{ marginTop: '1rem' }}>
                  <SearchInput 
                    value={searchQuery} 
                    onChange={e => setSearchQuery(e.target.value)} 
                    onClear={() => setSearchQuery('')}
                    placeholder="Search students..." 
                    size="sm"
                    style={{ marginBottom: '12px' }}
                  />
                  <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {students.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())).map(s => (
                      <div 
                        key={s._id} 
                        style={{ 
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px', 
                          borderRadius: '6px', cursor: 'pointer',
                          background: formData.assignedStudents.includes(s._id) ? 'var(--primary-light)' : 'transparent'
                        }} 
                        onClick={() => toggleStudent(s._id)}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '13px', fontWeight: 600 }}>{s.name}</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.email}</span>
                        </div>
                        {formData.assignedStudents.includes(s._id) ? (
                          <div style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ fontSize: '10px', fontWeight: 700 }}>ASSIGNED</span>
                            <CheckCircle size={18} fill="var(--primary-light)" />
                          </div>
                        ) : (
                          <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: '2px solid var(--border-color)' }} />
                        )}
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>{formData.assignedStudents.length} Selected</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button variant="ghost" size="sm" onClick={() => {
                        const currentIds = students.map(s => s._id);
                        const newAssigned = [...new Set([...formData.assignedStudents, ...currentIds])];
                        setFormData({...formData, assignedStudents: newAssigned});
                      }}>Select All</Button>
                      <Button variant="ghost" size="sm" className="text-danger" onClick={() => setFormData({...formData, assignedStudents: []})}>Clear All</Button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-muted text-xs text-center p-4">Select a batch to load students</p>
              )}
            </div>

            <div className="pm-form-section">
              <h3 className="pm-form-section-title"><Calendar size={18} /> Schedule</h3>
              <div className="input-group">
                <label className="input-label">Start Date *</label>
                <input type="datetime-local" className="input-field" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} required />
              </div>
              <div className="input-group">
                <label className="input-label">Deadline *</label>
                <input type="datetime-local" className="input-field" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} required />
              </div>
            </div>

            <div className="pm-form-section" style={{ backgroundColor: 'var(--success-light)', borderColor: 'var(--success)' }}>
              <div style={{ display: 'flex', gap: '12px', color: 'var(--success)' }}>
                <CheckCircle size={24} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>Ready to Publish</div>
                  <p style={{ fontSize: '12px', margin: '4px 0 0', opacity: 0.8 }}>This task will only be visible to the selected group.</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </ErrorBoundary>
  );
};

export default CreateGroupTask;
