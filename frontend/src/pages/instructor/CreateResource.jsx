import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Save, UploadCloud, Folder, 
  Calendar, Trash2, FileText, CheckCircle, Users
} from 'lucide-react';
import { Editor } from "primereact/editor";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.css";
import "primeicons/primeicons.css";
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import ErrorBoundary from "../../components/ErrorBoundary";
import { apiFetch } from "../../utils/api";
import Button from '../../components/ui/Button';
import BackButton from '../../components/ui/BackButton';

const CreateResource = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [batches, setBatches] = useState([]);
  
  const [formData, setFormData] = useState({
    batch: '',
    publishToAll: false,
    description: '',
    url: '',
    attachments: []
  });

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const res = await apiFetch('/batches');
        const json = await res.json();
        setBatches(json.data || []);
      } catch (err) {
        toast.error('Failed to load batches');
      }
    };
    fetchBatches();

    if (isEdit) {
      apiFetch(`/resources/${id}`)
        .then(res => res.json())
        .then(json => {
          setFormData(json.data);
          setLoading(false);
        })
        .catch(err => {
          toast.error("Failed to fetch resource");
          navigate('/instructor/resources');
        });
    }
  }, [id, isEdit, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const res = await apiFetch('/upload/lecture-resource', {
      method: 'POST',
      body: formData
    });
    
    if (!res.ok) {
      const errorJson = await res.json().catch(() => ({}));
      throw new Error(errorJson.message || "Upload failed");
    }
    const json = await res.json();
    return json.data;
  };

  const addAttachments = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      const toastId = toast.loading(`Uploading ${file.name}...`);
      try {
        const result = await handleFileUpload(file);
        setFormData(prev => ({
          ...prev,
          attachments: [...prev.attachments, { name: file.name, url: result.url, fileType: file.type }]
        }));
        toast.success(`${file.name} uploaded`, { id: toastId });
      } catch (err) {
        console.error("Upload error:", err);
        toast.error(`Failed to upload ${file.name}`, { id: toastId });
      }
    }
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title) return toast.error("Title is required");
    if (!formData.publishToAll && !formData.batch) return toast.error("Batch is required");
    if (!formData.description || formData.description === '<p><br></p>') return toast.error("Description is required");

    setSaving(true);
    const toastId = toast.loading(isEdit ? "Updating resource..." : "Publishing resource...");

    try {
      const { _id, __v, createdAt, ...cleanData } = formData;
      const payload = { 
        ...cleanData, 
        instructorId: user?.name || 'Instructor'
      };
      
      const res = await apiFetch(`/resources${isEdit ? `/${id}` : ''}`, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });

      const json = await res.json();
      if (res.ok) {
        toast.success(isEdit ? "Resource updated!" : "Resource published!", { id: toastId });
        navigate('/instructor/resources');
      } else {
        throw new Error(json.message || "Failed to save");
      }
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8">Loading resource details...</div>;

  return (
    <motion.div 
      className="pm-form-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="pm-form-header">
        <div className="pm-form-header-title">
          <BackButton label="Back to Resources" to="/instructor/resources" />
          <h1 className="page-title">{isEdit ? 'Edit Resource' : 'Publish New Resource'}</h1>
        </div>
        <div className="pm-form-header-actions">
          <Button variant="secondary" onClick={() => navigate('/instructor/resources')}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={saving} icon={Save}>
            {saving ? 'Saving...' : (isEdit ? 'Update' : 'Publish')}
          </Button>
        </div>
      </div>

      <div className="pm-form-layout">
        <div className="pm-form-main">
          <div className="pm-form-section">
            <h2 className="pm-form-section-title"><FileText size={20} /> Resource Details</h2>
            <div className="input-group">
              <label className="input-label">Resource Title *</label>
              <input 
                type="text" 
                name="title"
                className="input-field" 
                required 
                placeholder="e.g. React Interview Cheat Sheet" 
                value={formData.title} 
                onChange={handleInputChange} 
              />
            </div>

            <div className="input-group">
              <label className="input-label">Description & Instructions *</label>
              <div className="editor-wrapper">
                <ErrorBoundary>
                  <Editor 
                    value={formData.description || ""} 
                    onTextChange={(e) => setFormData(prev => ({ ...prev, description: e.htmlValue || "" }))}
                    style={{ height: '350px' }}
                    placeholder="Provide details about this resource..."
                  />
                </ErrorBoundary>
              </div>
            </div>
          </div>

          <div className="pm-form-section">
            <h2 className="pm-form-section-title"><UploadCloud size={20} /> File Attachments</h2>
            <div className="upload-dropzone">
              <UploadCloud size={32} className="upload-dropzone-icon" />
              <p style={{ fontWeight: 600 }}>Click or drag to upload files</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>PDF, ZIP, DOCX, etc.</p>
              <input type="file" multiple style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={addAttachments} />
            </div>

            <div className="resources-list mt-6">
              {formData.attachments?.map((file, i) => (
                <div key={i} className="resource-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileText size={18} color="var(--primary)" />
                    <span style={{ fontSize: '14px', fontWeight: 500 }}>{file.name}</span>
                  </div>
                  <Button variant="ghost" size="sm" className="text-danger" onClick={() => removeAttachment(i)} icon={Trash2} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pm-form-sidebar">
          <div className="pm-form-section">
            <h3 className="pm-form-section-title"><Users size={18} /> Visibility</h3>
            
            <div className="input-group">
              <label className="checkbox-card">
                <input 
                  type="checkbox" 
                  name="publishToAll" 
                  checked={formData.publishToAll} 
                  onChange={(e) => setFormData(prev => ({ ...prev, publishToAll: e.target.checked }))} 
                />
                <span style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '14px' }}>Publish to All Batches</span>
              </label>
            </div>

            {!formData.publishToAll && (
              <div className="input-group">
                <label className="input-label">Target Batch *</label>
                <select 
                  name="batch" 
                  className="input-field" 
                  value={formData.batch} 
                  onChange={handleInputChange}
                  required={!formData.publishToAll}
                >
                  <option value="">Select Batch</option>
                  {batches.map(b => (
                    <option key={b._id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="input-group mt-4">
              <label className="input-label">External Link (Optional)</label>
              <input 
                type="url" 
                name="url"
                className="input-field" 
                placeholder="https://google.drive/..." 
                value={formData.url} 
                onChange={handleInputChange} 
              />
            </div>
          </div>

          <div className="pm-form-section" style={{ backgroundColor: 'var(--success-light)', borderColor: 'var(--success)' }}>
            <div style={{ display: 'flex', gap: '12px', color: 'var(--success)' }}>
              <CheckCircle size={24} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>Ready to Share</div>
                <p style={{ fontSize: '12px', margin: '4px 0 0', opacity: 0.8 }}>Students can view and download files immediately after publishing.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CreateResource;
