import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Editor } from "primereact/editor";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.css";
import "primeicons/primeicons.css";
import { ArrowLeft, Plus, Trash2, Upload, X } from "lucide-react";
import { motion } from "framer-motion";
import ErrorBoundary from "../../components/ErrorBoundary";
import { apiFetch } from "../../utils/api";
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
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    batch: "",
    course: "",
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

  const courses = [
    { name: 'AI/ML', code: 'AIML' },
    { name: 'Data Analytics', code: 'DA' },
    { name: 'MERN', code: 'MERN' },
    { name: 'Android/IOS', code: 'ANIOS' }
  ];

  useEffect(() => {
    fetchBatches();
    fetchAssignment();
  }, [id]);

  const fetchBatches = async () => {
    try {
      const res = await apiFetch('/batches');
      const data = await res.json();
      setBatches(data);
    } catch (err) {
      console.error("Error fetching batches:", err);
      toast.error("Failed to load batches");
    }
  };

  const fetchAssignment = async () => {
    try {
      const res = await apiFetch(`/assignments/${id}`);
      if (!res.ok) throw new Error("Failed to fetch assignment");
      const data = await res.json();
      
      setFormData({
        title: data.title || "",
        batch: data.batch || "",
        course: data.course || "",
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
        const data = await res.json();
        setFormData((prev) => ({
          ...prev,
          attachmentUrls: [...(prev.attachmentUrls || []), { url: data.url, name: data.fileName || data.url.split('/').pop() }],
        }));
        toast.success("File uploaded successfully!", { icon: "📎" });
      } else {
        const errorData = await res.json();
        toast.error(errorData.message || "Failed to upload file");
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
    if (!formData.batch) {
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
        const data = await res.json();
        toast.error(data.message || "Failed to update assignment");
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
    return <div className="loading-state">Loading assignment details...</div>;
  }

  return (
    <ErrorBoundary>
      <motion.div
        className="create-assignment-page"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="create-assignment-header">
          <button
            className="btn-back"
            onClick={() => navigate("/instructor/assignments")}
          >
            <ArrowLeft size={20} />
            Back to Assignments
          </button>
          <h1 className="page-title">Edit Assignment</h1>
          <p className="page-subtitle">
            Update assignment details, submission requirements, and deadlines
          </p>
        </div>

        <form onSubmit={handleSubmit} className="create-assignment-form">
          <div className="form-section card">
            <div className="section-header">
              <h2>Basic Information</h2>
              <p className="section-subtitle">Title, batch, course, and assignment duration</p>
            </div>

            <div className="form-grid grid-2">
              <div className="form-group">
                <label htmlFor="title" className="label">Assignment Title <span className="required">*</span></label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  className="input"
                  value={formData.title}
                  onChange={handleFieldChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="batch" className="label">Batch <span className="required">*</span></label>
                <select
                  id="batch"
                  name="batch"
                  className="input"
                  value={formData.batch}
                  onChange={handleFieldChange}
                  required
                >
                  <option value="">Select Batch</option>
                  {batches.map((batch) => (
                    <option key={batch._id} value={batch.name}>
                      {batch.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid grid-2">
              <div className="form-group">
                <label htmlFor="course" className="label">Course (Optional)</label>
                <select
                  id="course"
                  name="course"
                  className="input"
                  value={formData.course}
                  onChange={handleFieldChange}
                >
                  <option value="">All Courses</option>
                  {courses.map((course) => (
                    <option key={course.code} value={course.code}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{visibility: 'hidden'}}></div>
            </div>

            <div className="form-grid grid-2">
              <div className="form-group">
                <label htmlFor="startDate" className="label">Start Date <span className="required">*</span></label>
                <input
                  id="startDate"
                  type="datetime-local"
                  name="startDate"
                  className="input"
                  value={formData.startDate}
                  onChange={handleFieldChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="endDate" className="label">End Date (Deadline) <span className="required">*</span></label>
                <input
                  id="endDate"
                  type="datetime-local"
                  name="endDate"
                  className="input"
                  value={formData.endDate}
                  onChange={handleFieldChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section card">
            <div className="section-header">
              <h2>Assignment Description</h2>
              <p className="section-subtitle">Use rich text to provide detailed instructions</p>
            </div>

            <div className="form-group">
              <label htmlFor="description" className="label">Description <span className="required">*</span></label>
              <div className="editor-wrapper">
                <ErrorBoundary>
                  <Editor
                    value={formData.description || ""}
                    onTextChange={(e) => handleDescriptionChange(e.htmlValue || "")}
                    style={{ height: "350px" }}
                    placeholder="Enter assignment description..."
                  />
                </ErrorBoundary>
              </div>
            </div>
          </div>

          <div className="form-section card">
            <div className="section-header">
              <h2>Assignment Resource (Optional)</h2>
              <p className="section-subtitle">Attach starter files, templates, or reference materials</p>
            </div>

            <div className="form-group">
              <label className="label">Upload Files to Cloudflare R2</label>
              
              <div className="file-upload-area">
                <input
                  type="file"
                  id="attachment"
                  className="file-input"
                  onChange={handleFileUpload}
                  disabled={uploadingFile}
                />
                <label htmlFor="attachment" className="file-upload-label">
                  {uploadingFile ? (
                    <>
                      <div className="spinner"></div>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={24} />
                      <span>Click to upload or drag & drop</span>
                      <small>PDF, ZIP, DOCX, or other files</small>
                    </>
                  )}
                </label>
              </div>

              {/* Legacy single attachmentUrl */}
              {formData.attachmentUrl && (!formData.attachmentUrls || formData.attachmentUrls.length === 0) && (
                <div className="uploaded-file" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="text-success">✓ File attached:</span>
                    <a href={formData.attachmentUrl} target="_blank" rel="noopener noreferrer" className="file-link">
                      {formData.attachmentUrl.split('/').pop().split('?')[0] || 'View File'}
                    </a>
                  </div>
                  <button type="button" className="btn-delete" onClick={() => setFormData(prev => ({...prev, attachmentUrl: ''}))} title="Remove attachment">
                    <X size={18} /> Remove
                  </button>
                </div>
              )}

              {/* Multiple attachmentUrls */}
              {formData.attachmentUrls && formData.attachmentUrls.map((att, idx) => (
                <div key={idx} className="uploaded-file" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="text-success">✓ File attached:</span>
                    <a href={att.url} target="_blank" rel="noopener noreferrer" className="file-link">
                      {att.name || att.url.split('/').pop().split('?')[0] || 'View File'}
                    </a>
                  </div>
                  <button type="button" className="btn-delete" onClick={() => removeAttachment(idx)} title="Remove attachment">
                    <X size={18} /> Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="form-section card">
            <div className="section-header">
              <h2>Submission Requirements <span className="required">*</span></h2>
              <p className="section-subtitle">Configure what students need to submit</p>
            </div>

            <div className="templates-section">
              <p className="templates-label">Quick Add:</p>
              <div className="templates-grid">
                {fieldTemplates.map((template) => (
                  <button
                    key={template.name}
                    type="button"
                    className="template-btn"
                    onClick={() => addSubmissionField(template)}
                  >
                    <Plus size={16} />
                    {template.label}
                  </button>
                ))}
              </div>
            </div>

            {formData.submissionFields.length > 0 ? (
              <div className="submission-fields-list">
                {formData.submissionFields.map((field, index) => (
                  <motion.div
                    key={index}
                    className="submission-field-item"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <div className="field-info">
                      <div className="field-label">{field.label}</div>
                      <div className="field-type-badge">{field.type}</div>
                    </div>

                    <div className="field-controls">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={() => toggleFieldRequired(index)}
                        />
                        <span>Required</span>
                      </label>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => removeSubmissionField(index)}
                        title="Remove this field"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="empty-fields">
                <p>No submission fields added yet. Add at least one field above.</p>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate("/instructor/assignments")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </motion.div>
    </ErrorBoundary>
  );
};

export default EditAssignment;
