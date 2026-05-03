import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Save, UploadCloud, Video, Link as LinkIcon, 
  Monitor, Calendar, Trash2, FileText, CheckCircle
} from 'lucide-react';
import { Editor } from "primereact/editor";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.css";
import "primeicons/primeicons.css";
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import ErrorBoundary from "../../components/ErrorBoundary";
import { API_URL } from '../../config';

const CreateLecture = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [batches, setBatches] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    batches: [], // Array of batch names
    publishToAll: false,
    type: 'video', // 'video', 'link', 'meeting'
    videoUrl: '',
    videoFileType: 'url', // 'url' or 'upload'
    description: '',
    openDate: new Date().toISOString().split('T')[0],
    resources: []
  });

  const [videoFile, setVideoFile] = useState(null);
  const [tempResources, setTempResources] = useState([]);

  useEffect(() => {
    // Fetch batches
    fetch(`${API_URL}/batches`)
      .then(res => res.json())
      .then(data => setBatches(data))
      .catch(err => console.error(err));

    if (isEdit) {
      fetch(`${API_URL}/lectures/${id}`)
        .then(res => res.json())
        .then(data => {
          setFormData({
            ...data,
            openDate: data.openDate ? data.openDate.split('T')[0] : new Date().toISOString().split('T')[0]
          });
          setLoading(false);
        })
        .catch(err => {
          toast.error("Failed to fetch lecture");
          navigate('/instructor/lectures');
        });
    }
  }, [id, isEdit, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const toggleBatch = (batchName) => {
    setFormData(prev => {
      const isSelected = prev.batches.includes(batchName);
      if (isSelected) {
        return { ...prev, batches: prev.batches.filter(b => b !== batchName) };
      } else {
        return { ...prev, batches: [...prev.batches, batchName] };
      }
    });
  };

  const handleFileUpload = async (file, type) => {
    const formData = new FormData();
    formData.append(type === 'video' ? 'video' : 'file', file);
    
    const endpoint = type === 'video' ? 'video' : 'lecture-resource';
    const res = await fetch(`${API_URL}/upload/${endpoint}`, {
      method: 'POST',
      body: formData
    });
    
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || "Upload failed");
    }
    return await res.json();
  };

  const addResources = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      const toastId = toast.loading(`Uploading ${file.name}...`);
      try {
        const result = await handleFileUpload(file, 'resource');
        setFormData(prev => ({
          ...prev,
          resources: [...prev.resources, { name: file.name, url: result.url, type: file.type }]
        }));
        toast.success(`${file.name} uploaded`, { id: toastId });
      } catch (err) {
        console.error("Upload error:", err);
        toast.error(`Failed to upload ${file.name}`, { id: toastId });
      }
    }
    // Clear input so same file can be uploaded again if removed
    e.target.value = '';
  };

  const removeResource = (index) => {
    setFormData(prev => ({
      ...prev,
      resources: prev.resources.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title) return toast.error("Title is required");
    if (!formData.publishToAll && formData.batches.length === 0) {
      return toast.error("Please select at least one batch or publish to all");
    }
    if (!formData.description || formData.description === '<p><br></p>') return toast.error("Description is required");
    
    if (formData.type === 'video') {
      if (formData.videoFileType === 'upload' && !videoFile && !formData.videoUrl) {
        return toast.error("Please upload a video file");
      }
      if (formData.videoFileType === 'url' && !formData.videoUrl) {
        return toast.error("Please provide a video URL");
      }
    } else if (!formData.videoUrl) {
      return toast.error(`${formData.type === 'meeting' ? 'Meeting' : 'External'} link is required`);
    }

    setSaving(true);
    const toastId = toast.loading(isEdit ? "Updating lecture..." : "Creating lecture...");

    try {
      let finalVideoUrl = formData.videoUrl;

      // Handle Video File Upload
      if (formData.type === 'video' && formData.videoFileType === 'upload' && videoFile) {
        console.log("Uploading video file...", videoFile.name);
        const result = await handleFileUpload(videoFile, 'video');
        finalVideoUrl = result.url;
      }

      // Prepare payload - strip internal fields
      const { _id, __v, createdAt, updatedAt, ...cleanData } = formData;
      const payload = { 
        ...cleanData, 
        videoUrl: finalVideoUrl,
        instructorId: user?.name || 'Instructor' // Use real instructor name/ID
      };
      
      console.log("Sending payload:", payload);

      const res = await fetch(`${API_URL}/lectures${isEdit ? `/${id}` : ''}`, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const resultData = await res.json();
      if (res.ok) {
        toast.success(isEdit ? "Lecture updated!" : "Lecture published!", { id: toastId });
        navigate('/instructor/lectures');
      } else {
        throw new Error(resultData.message || "Failed to save");
      }
    } catch (err) {
      console.error("Save error:", err);
      toast.error(err.message, { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8">Loading lecture details...</div>;

  return (
    <motion.div 
      className="create-lecture-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}
    >
      <div className="page-header mb-8" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <button className="btn-back" onClick={() => navigate('/instructor/lectures')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '12px' }}>
            <ArrowLeft size={18} /> Back to Lectures
          </button>
          <h1 className="page-title">{isEdit ? 'Edit Lecture' : 'Create New Lecture'}</h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={() => navigate('/instructor/lectures')}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            <Save size={18} /> {saving ? 'Saving...' : (isEdit ? 'Update' : 'Publish')}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="main-content">
          <div className="card mb-6" style={{ padding: '2rem' }}>
            <h2 className="section-title mb-4">Lecture Details</h2>
            <div className="input-group">
              <label className="input-label">Title *</label>
              <input 
                type="text" 
                name="title"
                className="input-field" 
                required 
                placeholder="e.g. Introduction to React Context" 
                value={formData.title} 
                onChange={handleInputChange} 
              />
            </div>

            <div className="input-group">
              <label className="input-label">Description (Rich Text)</label>
              <div className="editor-wrapper">
                <ErrorBoundary>
                  <Editor 
                    value={formData.description || ""} 
                    onTextChange={(e) => setFormData(prev => ({ ...prev, description: e.htmlValue || "" }))}
                    style={{ height: '350px' }}
                    placeholder="Describe what students will learn in this lecture..."
                  />
                </ErrorBoundary>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <h2 className="section-title mb-4">Attachments & Resources</h2>
            <div 
              className="upload-dropzone" 
              style={{ border: '2px dashed var(--border-color)', borderRadius: '12px', padding: '2rem', textAlign: 'center', backgroundColor: 'var(--bg-hover)', cursor: 'pointer', position: 'relative' }}
            >
              <UploadCloud size={32} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
              <p style={{ fontWeight: 600 }}>Click to upload resources</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>PDF, ZIP, Images, etc. (Max 50MB)</p>
              <input type="file" multiple style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={addResources} />
            </div>

            <div className="resources-list mt-4">
              {formData.resources.map((res, i) => (
                <div key={i} className="resource-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 15px', backgroundColor: 'var(--bg-hover)', borderRadius: '8px', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileText size={18} color="var(--primary)" />
                    <span style={{ fontSize: '14px', fontWeight: 500 }}>{res.name}</span>
                  </div>
                  <button className="text-danger" style={{ background: 'none', border: 'none' }} onClick={() => removeResource(i)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sidebar">
          <div className="card mb-6" style={{ padding: '1.5rem' }}>
            <h3 className="section-title mb-4" style={{ fontSize: '16px' }}>Target Audience</h3>
            
            <div className="input-group mb-4">
              <label className="checkbox-group" style={{ backgroundColor: 'var(--primary-50)', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  name="publishToAll" 
                  checked={formData.publishToAll} 
                  onChange={handleInputChange} 
                />
                <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '14px' }}>Publish to All Batches</span>
              </label>
            </div>

            {!formData.publishToAll && (
              <div className="input-group">
                <label className="input-label">Select Specific Batches</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px', maxHeight: '150px', overflowY: 'auto', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--bg-hover)' }}>
                  {batches.map(b => (
                    <label key={b._id} className="checkbox-group" style={{ cursor: 'pointer', padding: '4px' }}>
                      <input 
                        type="checkbox" 
                        checked={formData.batches.includes(b.name)} 
                        onChange={() => toggleBatch(b.name)} 
                      />
                      <span style={{ fontSize: '13px' }}>{b.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card mb-6" style={{ padding: '1.5rem' }}>
            <h3 className="section-title mb-4" style={{ fontSize: '16px' }}>Delivery Configuration</h3>

            <div className="input-group">
              <label className="input-label">Open Date *</label>
              <input type="date" name="openDate" className="input-field" required value={formData.openDate} onChange={handleInputChange} />
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Lecture will be hidden from students until this date.</p>
            </div>

            <div className="input-group">
              <label className="input-label">Content Type</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['video', 'link', 'meeting'].map(type => (
                  <button 
                    key={type}
                    type="button"
                    className={`btn btn-sm ${formData.type === type ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setFormData(prev => ({ ...prev, type }))}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {type === 'video' ? <Monitor size={14} className="mr-1" /> : type === 'meeting' ? <Video size={14} className="mr-1" /> : <LinkIcon size={14} className="mr-1" />}
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {formData.type === 'video' && (
              <div className="video-type-selection mb-4" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <label style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input type="radio" checked={formData.videoFileType === 'url'} onChange={() => setFormData(prev => ({...prev, videoFileType: 'url'}))} /> External URL
                </label>
                <label style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input type="radio" checked={formData.videoFileType === 'upload'} onChange={() => setFormData(prev => ({...prev, videoFileType: 'upload'}))} /> Upload File
                </label>
              </div>
            )}

            {formData.type === 'video' && formData.videoFileType === 'upload' ? (
              <div className="file-upload-zone" style={{ border: '2px dashed var(--primary-50)', padding: '1rem', textAlign: 'center', borderRadius: '10px' }}>
                <UploadCloud size={24} color="var(--primary)" />
                <p style={{ fontSize: '12px', margin: '8px 0' }}>{videoFile ? videoFile.name : 'Select Video File'}</p>
                <input type="file" accept="video/*" style={{ fontSize: '12px' }} onChange={(e) => setVideoFile(e.target.files[0])} />
              </div>
            ) : (
              <div className="input-group">
                <label className="input-label">{formData.type === 'video' ? 'Video URL' : formData.type === 'meeting' ? 'Meeting Link' : 'External Link'}</label>
                <input 
                  type="url" 
                  name="videoUrl"
                  className="input-field" 
                  placeholder={formData.type === 'video' ? 'https://youtube.com/...' : 'https://zoom.us/j/...'} 
                  value={formData.videoUrl} 
                  onChange={handleInputChange} 
                />
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '1.5rem', backgroundColor: 'var(--success-light)', borderColor: 'var(--success)' }}>
            <div style={{ display: 'flex', gap: '10px', color: 'var(--success)' }}>
              <CheckCircle size={20} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>Ready to Publish?</div>
                <p style={{ fontSize: '12px', margin: '4px 0 0' }}>Make sure you've selected the correct batch and open date.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CreateLecture;
