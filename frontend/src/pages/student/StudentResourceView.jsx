import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, FileText, Calendar, Download, ExternalLink, 
  Clock, Info, Layout
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import BackButton from '../../components/ui/BackButton';
import './StudentResourceView.css';

const StudentResourceView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResource = async () => {
      try {
        const res = await apiFetch(`/resources/${id}`);
        const json = await res.json();
        if (res.ok) {
          setResource(json.data);
        } else {
          toast.error("Resource not found");
          navigate('/student/learn');
        }
      } catch (err) {
        toast.error("Failed to load resource");
      } finally {
        setLoading(false);
      }
    };
    fetchResource();
  }, [id, navigate]);

  if (loading) return <div className="p-8">Loading resource...</div>;
  if (!resource) return null;

  return (
    <motion.div 
      className="student-resource-view"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="view-header">
        <BackButton label="Back to Learn" to="/student/learn" />
        <div className="header-content mt-4">
          <div className="header-badge">Resource</div>
          <h1 className="resource-title">{resource.title}</h1>
          <div className="resource-meta">
            <span><Calendar size={14} /> Published: {new Date(resource.createdAt).toLocaleDateString()}</span>
            <span><Layout size={14} /> Batch: {resource.batch}</span>
          </div>
        </div>
      </div>

      <div className="view-layout mt-8">
        <div className="view-main">
          <div className="card description-card">
            <h2 className="section-title"><Info size={20} /> Description</h2>
            <div 
              className="rich-text-content mt-4" 
              dangerouslySetInnerHTML={{ __html: resource.description }}
            />
          </div>
        </div>

        <div className="view-sidebar">
          {resource.attachments && resource.attachments.length > 0 && (
            <div className="card attachments-card">
              <h2 className="section-title"><FileText size={20} /> Downloads</h2>
              <div className="attachments-list mt-4">
                {resource.attachments.map((file, i) => (
                  <a 
                    key={i} 
                    href={file.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="attachment-link"
                    download
                  >
                    <div className="attachment-info">
                      <FileText size={18} />
                      <span>{file.name}</span>
                    </div>
                    <Download size={16} className="download-icon" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {resource.url && (
            <div className="card external-link-card mt-6">
              <h2 className="section-title"><ExternalLink size={20} /> External Link</h2>
              <p className="mt-2 text-sm text-muted">This resource links to an external website or document.</p>
              <a 
                href={resource.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-primary w-full mt-4"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                Open Link <ExternalLink size={16} />
              </a>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default StudentResourceView;
