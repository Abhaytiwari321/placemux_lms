import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Editor } from "primereact/editor";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.css";
import "primeicons/primeicons.css";
import { ArrowLeft, Plus, Trash2, Upload, X, FileText, Check, Calendar, CheckCircle, Users } from "lucide-react";
import { motion } from "framer-motion";
import ErrorBoundary from "../../components/ErrorBoundary";
import { apiFetch } from "../../utils/api";
import Button from "../../components/ui/Button";
import BackButton from "../../components/ui/BackButton";
import "./CreateAssignment.css";

const formatDateForInput = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const pad = (n) => (n < 10 ? '0' + n : n);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const EditAssignment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    batch: "",
    course: "",
    publishToAll: false,
    description: "",
    startDate: "",
    endDate: "",
    attachmentUrl: "",
    attachmentUrls: [],
    submissionFields: [],
  });

  const fieldTemplates = [
    {
      name: "github",
      label: "GitHub Repository Link",
      type: "link",
      placeholder: "https://github.com/username/repo",
    },
    {
      name: "live",
      label: "Live Project Link",
      type: "link",
      placeholder: "https://yourproject.vercel.app",
    },
    {
      name: "other",
      label: "Other Link",
      type: "link",
      placeholder: "https://example.com",
    },
    {
      name: "attachment",
      label: "File Attachment",
      type: "file",
      placeholder: "Upload files (PDF, ZIP, etc.)",
    },
  ];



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
    fetchAssignment();
  }, [id]);



  const fetchAssignment = async () => {
    try {
      const res = await apiFetch(`/assignments/${id}`);
      if (!res.ok) throw new Error("Failed to fetch assignment");
      const json = await res.json();
      const data = json.data;
      
      setFormData({
        title: data.title || "",
        batch: data.batch || "",
        course: data.course || "",
        publishToAll: data.publishToAll || false,
        description: data.description || "",
        startDate: formatDateForInput(data.startDate),
        endDate: formatDateForInput(data.endDate),
        attachmentUrl: data.attachmentUrl || "",
        attachmentUrls: data.attachmentUrls || [],
        submissionFields: data.submissionFields || [],
      });
    } catch (err) {
      console.error("Error fetching assignment:", err);
      toast.error("Failed to load assignment details");
      navigate("/instructor/assignments");
    } finally {
      setFetching(false);
    }
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDescriptionChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      description: value,
    }));
  };

  const addSubmissionField = (template) => {
    const fieldExists = formData.submissionFields.some(
      (f) => f.name === template.name,
    );
    if (fieldExists) {
      toast.error(`${template.label} already added`);
      return;
    }

    const newSubmissionField = {
      name: template.name,
      label: template.label,
      type: template.type,
      required: false,
      placeholder: template.placeholder,
    };

    setFormData((prev) => ({
      ...prev,
      submissionFields: [...prev.submissionFields, newSubmissionField],
    }));
    toast.success(`${template.label} added successfully`);
  };

  const removeSubmissionField = (index) => {
    setFormData((prev) => ({
      ...prev,
      submissionFields: prev.submissionFields.filter((_, i) => i !== index),
    }));
  };

  const toggleFieldRequired = (index) => {
    setFormData((prev) => ({
      ...prev,
      submissionFields: prev.submissionFields.map((field, i) =>
        i === index ? { ...field, required: !field.required } : field,
      ),
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);
    const formDataUpload = new FormData();
    formDataUpload.append("file", file);

    try {
      const res = await apiFetch('/upload/assignment', {
        method: "POST",
        body: formDataUpload,
      });

      if (res.ok) {
        const json = await res.json();
        const data = json.data;
        setFormData((prev) => ({
          ...prev,
          attachmentUrls: [...(prev.attachmentUrls || []), { url: data.url, name: data.fileName || data.url.split('/').pop() }],
        }));
        toast.success("File uploaded successfully!", { icon: "📎" });
      } else {
        const errorJson = await res.json();
        toast.error(errorJson.message || "Failed to upload file");
      }
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Error uploading file to server");
    } finally {
      setUploadingFile(false);
    }
  };

  const removeAttachment = (index) => {
    setFormData((prev) => ({
      ...prev,
      attachmentUrls: prev.attachmentUrls.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error("Title is required");
      return false;
    }
    if (!formData.publishToAll && !formData.batch) {
      toast.error("Batch is required");
      return false;
    }
    if (!formData.description.trim()) {
      toast.error("Description is required");
      return false;
    }
    if (!formData.startDate) {
      toast.error("Start date is required");
      return false;
    }
    if (!formData.endDate) {
      toast.error("End date is required");
      return false;
    }
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      toast.error("Start date must be before end date");
      return false;
    }
    if (formData.submissionFields.length === 0) {
      toast.error("Add at least one submission field");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    const loadingToast = toast.loading("Updating assignment...");

    try {
      const res = await apiFetch(`/assignments/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success("Assignment updated successfully!", { icon: "✨" });
        toast.dismiss(loadingToast);
        setTimeout(() => {
          navigate("/instructor/assignments", { state: { updated: true } });
        }, 1500);
      } else {
        const json = await res.json();
        toast.error(json.message || "Failed to update assignment");
        toast.dismiss(loadingToast);
      }
    } catch (err) {
      console.error("Error updating assignment:", err);
      toast.error("Error updating assignment");
      toast.dismiss(loadingToast);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="pm-form-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading assignment details...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <motion.div
        className="pm-form-container"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="pm-form-header">
          <div className="pm-form-header-title">
            <BackButton label="Back to Assignments" to="/instructor/assignments" />
            <h1 className="page-title">Edit Assignment</h1>
          </div>
          <div className="pm-form-header-actions">
            <Button variant="secondary" onClick={() => navigate("/instructor/assignments")}>Cancel</Button>
            <Button onClick={handleSubmit} loading={loading} icon={CheckCircle}>
              Save Changes
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="pm-form-layout">
          <div className="pm-form-main">
            {/* Section: Basic Information */}
            <div className="pm-form-section">
              <h2 className="pm-form-section-title"><FileText size={20} /> Assignment Details</h2>
              
              <div className="input-group">
                <label className="input-label">Assignment Title *</label>
                <input
                  type="text"
                  name="title"
                  className="input-field"
                  placeholder="e.g., Build a Todo App"
                  value={formData.title}
                  onChange={handleFieldChange}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Description & Instructions *</label>
                <div className="editor-wrapper">
                  <ErrorBoundary>
                    <Editor
                      value={formData.description || ""}
                      onTextChange={(e) => handleDescriptionChange(e.htmlValue || "")}
                      style={{ height: "400px" }}
                      placeholder="Enter assignment description..."
                    />
                  </ErrorBoundary>
                </div>
              </div>
            </div>

            {/* Section: Submission Requirements */}
            <div className="pm-form-section">
              <h2 className="pm-form-section-title"><Check size={20} /> Submission Requirements</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '1.5rem' }}>
                Define what students must provide for this assignment.
              </p>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                {fieldTemplates.map((template) => (
                  <Button
                    key={template.name}
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => addSubmissionField(template)}
                    icon={Plus}
                  >
                    {template.label}
                  </Button>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {formData.submissionFields.map((field, index) => (
                  <motion.div
                    key={index}
                    className="resource-item"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div className="badge badge-primary">{field.type}</div>
                      <span style={{ fontWeight: 600 }}>{field.label}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={() => toggleFieldRequired(index)}
                          style={{ width: '16px', height: '16px' }}
                        />
                        <span>Required</span>
                      </label>
                      <Button variant="ghost" size="sm" className="text-danger" onClick={() => removeSubmissionField(index)} icon={Trash2} />
                    </div>
                  </motion.div>
                ))}
                {formData.submissionFields.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--bg-main)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                    <p style={{ color: 'var(--text-muted)' }}>No submission fields added yet.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Section: Assignment Resource */}
            <div className="pm-form-section">
              <h2 className="pm-form-section-title"><Upload size={20} /> Resources & Attachments</h2>
              
              <div className="upload-dropzone">
                <input
                  type="file"
                  id="attachment"
                  style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                  onChange={handleFileUpload}
                  disabled={uploadingFile}
                />
                <Upload size={32} className="upload-dropzone-icon" />
                <p style={{ fontWeight: 600 }}>{uploadingFile ? 'Uploading...' : 'Click or drag to upload'}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Templates, starter code, or reference files</p>
              </div>

              <div className="resources-list mt-6">
                {/* Legacy single attachmentUrl */}
                {formData.attachmentUrl && (!formData.attachmentUrls || formData.attachmentUrls.length === 0) && (
                  <div className="resource-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CheckCircle size={18} color="var(--success)" />
                      <a href={formData.attachmentUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                        {formData.attachmentUrl.split('/').pop().split('?')[0] || 'View File'}
                      </a>
                    </div>
                    <Button variant="ghost" size="sm" className="text-danger" onClick={() => setFormData(prev => ({...prev, attachmentUrl: ''}))} icon={Trash2} />
                  </div>
                )}

                {formData.attachmentUrls && formData.attachmentUrls.map((att, idx) => (
                  <div key={idx} className="resource-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CheckCircle size={18} color="var(--success)" />
                      <a href={att.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                        {att.name}
                      </a>
                    </div>
                    <Button variant="ghost" size="sm" className="text-danger" onClick={() => removeAttachment(idx)} icon={X} />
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
                    onChange={handleFieldChange}
                    required={!formData.publishToAll}
                  >
                    <option value="">Select Batch</option>
                    {batches.map((batch) => (
                      <option key={batch._id} value={batch.name}>
                        {batch.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {!formData.publishToAll && (
                <div className="input-group">
                  <label className="input-label">Course (Optional)</label>
                  <select
                    name="course"
                    className="input-field"
                    value={formData.course}
                    onChange={handleFieldChange}
                  >
                    <option value="">All Courses</option>
                    {(batches.find(b => b.name === formData.batch)?.courses || []).map((code) => {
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
              <h3 className="pm-form-section-title"><Calendar size={18} /> Schedule</h3>
              
              <div className="input-group">
                <label className="input-label">Start Date *</label>
                <input
                  type="datetime-local"
                  name="startDate"
                  className="input-field"
                  value={formData.startDate}
                  onChange={handleFieldChange}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">End Date (Deadline) *</label>
                <input
                  type="datetime-local"
                  name="endDate"
                  className="input-field"
                  value={formData.endDate}
                  onChange={handleFieldChange}
                  required
                />
              </div>
            </div>

            <div className="pm-form-section" style={{ backgroundColor: 'var(--success-light)', borderColor: 'var(--success)' }}>
              <div style={{ display: 'flex', gap: '12px', color: 'var(--success)' }}>
                <CheckCircle size={24} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>Ready to Save</div>
                  <p style={{ fontSize: '12px', margin: '4px 0 0', opacity: 0.8 }}>Changes will be applied immediately to students.</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </ErrorBoundary>
  );
};

export default EditAssignment;
