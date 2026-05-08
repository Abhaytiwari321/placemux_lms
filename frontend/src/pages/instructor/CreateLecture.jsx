import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Save, UploadCloud, Video, Link as LinkIcon, 
  Monitor, Calendar, Trash2, FileText, CheckCircle, Users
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

const CreateLecture = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    batches: [], // Array of batch names
    course: '',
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
    const fetchOptions = async () => {
      try {
        const [batchRes, courseRes] = await Promise.all([
          apiFetch('/batches'),
          apiFetch('/courses')
        ]);
        const batchJson = await batchRes.json();
        const courseJson = await courseRes.json();
        setBatches(batchJson.data || []);
        setCourses(courseJson.data || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load configurations');
      }
    };
    fetchOptions();

    if (isEdit) {
      apiFetch(`/lectures/${id}`)
        .then(res => res.json())
        .then(json => {
          const data = json.data;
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
    const res = await apiFetch(`/upload/${endpoint}`, {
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
      if (!videoFile && !formData.videoUrl && !isEdit) {
        return toast.error("Please upload a video file");
      }
    } else if (!formData.videoUrl) {
      return toast.error(`${formData.type === 'meeting' ? 'Meeting' : 'External'} link is required`);
    }

    setSaving(true);
    const toastId = toast.loading(isEdit ? "Updating lecture..." : "Creating lecture...");

    try {
      let finalVideoUrl = formData.videoUrl;

      // Handle Video File Upload
      if (formData.type === 'video' && videoFile) {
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

      const res = await apiFetch(`/lectures${isEdit ? `/${id}` : ''}`, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });

      const json = await res.json();
      if (res.ok) {
        toast.success(isEdit ? "Lecture updated!" : "Lecture published!", { id: toastId });
        navigate('/instructor/lectures');
      } else {
        throw new Error(json.message || "Failed to save");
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
      className="pm-form-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="pm-form-header">
        <div className="pm-form-header-title">
          <BackButton label="Back to Lectures" to="/instructor/lectures" />
          <h1 className="page-title">{isEdit ? 'Edit Lecture' : 'Create New Lecture'}</h1>
        </div>
        <div className="pm-form-header-actions">
          <Button variant="secondary" onClick={() => navigate('/instructor/lectures')}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={saving} icon={Save}>
            {saving ? 'Saving...' : (isEdit ? 'Update' : 'Publish')}
          </Button>
        </div>
      </div>

      <div className="pm-form-layout">
        <div className="pm-form-main">
          <div className="pm-form-section">
            <h2 className="pm-form-section-title"><FileText size={20} /> Lecture Content</h2>
            <div className="input-group">
              <label className="input-label">Lecture Title *</label>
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
              <label className="input-label">Description & Instructions *</label>
              <div className="editor-wrapper">
                <ErrorBoundary>
                  <Editor 
                    value={formData.description || ""} 
                    onTextChange={(e) => setFormData(prev => ({ ...prev, description: e.htmlValue || "" }))}
                    style={{ height: '400px' }}
                    placeholder="Describe what students will learn in this lecture..."
                  />
                </ErrorBoundary>
              </div>
            </div>
          </div>

          <div className="pm-form-section">
            <h2 className="pm-form-section-title"><UploadCloud size={20} /> Attachments & Resources</h2>
            <div className="upload-dropzone">
              <UploadCloud size={32} className="upload-dropzone-icon" />
              <p style={{ fontWeight: 600 }}>Click or drag to upload resources</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>PDF, ZIP, Images, etc. (Max 50MB)</p>
              <input type="file" multiple style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={addResources} />
            </div>

            <div className="resources-list mt-6">
              {formData.resources.map((res, i) => (
                <div key={i} className="resource-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileText size={18} color="var(--primary)" />
                    <span style={{ fontSize: '14px', fontWeight: 500 }}>{res.name}</span>
                  </div>
                  <Button variant="ghost" size="sm" className="text-danger" onClick={() => removeResource(i)} icon={Trash2} />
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
                  onChange={handleInputChange} 
                />
                <span style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '14px' }}>Publish to All Batches</span>
              </label>
            </div>

            {!formData.publishToAll && (
              <div className="input-group">
                <label className="input-label">Target Batches</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'var(--bg-main)' }}>
                  {batches.map(b => (
                    <label key={b._id} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '4px' }}>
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
            
            {!formData.publishToAll && (
              <div className="input-group mt-4">
                <label className="input-label">Specific Course (Optional)</label>
                <select
                  name="course"
                  className="input-field"
                  value={formData.course}
                  onChange={handleInputChange}
                >
                  <option value="">All Courses</option>
                  {Array.from(new Set(formData.batches.flatMap(bName => batches.find(b => b.name === bName)?.courses || []))).map((code) => {
                    const course = courses.find(c => c.code === code) || { name: code, code };
                    return (
                      <option key={course.code} value={course.code}>
                        {course.name}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>

          <div className="pm-form-section">
            <h3 className="pm-form-section-title"><Monitor size={18} /> Settings</h3>

            <div className="input-group">
              <label className="input-label">Release Date *</label>
              <input type="date" name="openDate" className="input-field" required value={formData.openDate} onChange={handleInputChange} />
            </div>

            <div className="input-group">
              <label className="input-label">Content Type</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['video', 'link', 'meeting'].map(type => (
                  <Button 
                    key={type}
                    type="button"
                    variant={formData.type === type ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setFormData(prev => ({ ...prev, type }))}
                    style={{ textTransform: 'capitalize', flex: 1 }}
                    icon={type === 'video' ? Monitor : type === 'meeting' ? Video : LinkIcon}
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            {formData.type === 'video' ? (
              <div className="upload-dropzone" style={{ padding: '1.5rem', marginTop: '1rem' }}>
                <UploadCloud size={24} color="var(--primary)" />
                <p style={{ fontSize: '12px', margin: '8px 0', fontWeight: 500 }}>{videoFile ? videoFile.name : 'Select Video File'}</p>
                <input type="file" accept="video/*" style={{ fontSize: '12px', width: '100%' }} onChange={(e) => setVideoFile(e.target.files[0])} />
              </div>
            ) : (
              <div className="input-group" style={{ marginTop: '1rem' }}>
                <label className="input-label">{formData.type === 'meeting' ? 'Meeting Link' : 'External URL'}</label>
                <input 
                  type="url" 
                  name="videoUrl"
                  className="input-field" 
                  placeholder={formData.type === 'meeting' ? 'https://zoom.us/j/...' : 'https://example.com/...'} 
                  value={formData.videoUrl} 
                  onChange={handleInputChange} 
                />
              </div>
            )}
          </div>

          <div className="pm-form-section" style={{ backgroundColor: 'var(--success-light)', borderColor: 'var(--success)' }}>
            <div style={{ display: 'flex', gap: '12px', color: 'var(--success)' }}>
              <CheckCircle size={24} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>Ready to Publish</div>
                <p style={{ fontSize: '12px', margin: '4px 0 0', opacity: 0.8 }}>Verify all details before saving.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CreateLecture;
