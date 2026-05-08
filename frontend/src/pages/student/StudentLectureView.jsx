import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, PlayCircle, FileText, Download, 
  ExternalLink, Calendar, User, Clock, AlertCircle,
  Video, Link as LinkIcon
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import BackButton from '../../components/ui/BackButton';
import './StudentLectureView.css';

const StudentLectureView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lecture, setLecture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const fetchLecture = async () => {
      try {
        const res = await apiFetch(`/lectures/${id}`);
        const json = await res.json();
        const data = json.data;
        
        if (data) {
          const openDate = new Date(data.openDate);
          const now = new Date();
          
          if (now < openDate) {
            setIsLocked(true);
          }
          
          setLecture(data);
        }
      } catch (err) {
        toast.error("Failed to load lecture");
      } finally {
        setLoading(false);
      }
    };

    fetchLecture();
  }, [id]);

  if (loading) return <div className="p-8">Loading lecture content...</div>;

  if (isLocked) {
    return (
      <div className="locked-view">
        <div className="locked-icon-box">
          <Clock size={64} color="var(--warning)" />
        </div>
        <h1 className="locked-title">Lecture Not Yet Available</h1>
        <p className="locked-message">
          This lecture is scheduled to open on <span className="open-date">{new Date(lecture.openDate).toLocaleDateString(undefined, { dateStyle: 'full' })}</span>. Please check back then!
        </p>
        <Button variant="primary" className="mt-8" onClick={() => navigate('/student/learn')} icon={ArrowLeft}>
          Back to Learning
        </Button>
      </div>
    );
  }

  if (!lecture) return <div>Lecture not found</div>;

  const isVideoUrl = lecture?.videoUrl && (
    lecture.videoUrl.match(/\.(mp4|webm|ogg|mov)$/i)
  );

  const shouldShowVideoPlayer = (lecture.type === 'video' && lecture.videoUrl) || (lecture.type === 'link' && isVideoUrl);
  const shouldShowLinkButton = (lecture.type === 'link' && !isVideoUrl);
  const shouldShowMeetingButton = (lecture.type === 'meeting' && lecture.videoUrl);

  return (
    <motion.div 
      className="student-lecture-view"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <BackButton label="Back to Learning" to="/student/learn" />

      <div className="lecture-header mb-8">
        <div className="header-badges">
          <span className="badge badge-primary">{lecture.type}</span>
          <span className="badge badge-outline">{lecture.batch}</span>
        </div>
        <h1>{lecture.title}</h1>
        <div className="lecture-meta">
          <div className="meta-item"><Calendar size={16} /> Published: {new Date(lecture.openDate).toLocaleDateString()}</div>
        </div>
      </div>

      <div className="lecture-layout">
        <div className="lecture-main">
          {shouldShowVideoPlayer && (
            <div className="video-player-card">
              <video controls style={{ width: '100%', height: '100%' }}>
                <source src={lecture.videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          )}

          {shouldShowLinkButton && (
            <div className="card resource-link-card">
              <LinkIcon size={48} color="var(--primary)" className="mb-4" />
              <h2>External Learning Resource</h2>
              <p className="mb-8">This lecture points to an external website or documentation.</p>
              <a href={lecture.videoUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                Open Resource <ExternalLink size={18} className="ml-2" />
              </a>
            </div>
          )}

          {shouldShowMeetingButton && (
            <div className="card resource-link-card meeting">
              <Video size={48} color="var(--success)" className="mb-4" />
              <h2>Join Live Session</h2>
              <p className="mb-8">The instructor has scheduled a live meeting for this lecture.</p>
              <a href={lecture.videoUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-success">
                Join Meeting <ExternalLink size={18} className="ml-2" />
              </a>
            </div>
          )}

          <div className="lecture-description card">
            <h3 className="section-title mb-4">About this Lecture</h3>
            <div 
              className="rich-text-content" 
              dangerouslySetInnerHTML={{ __html: lecture.description }}
            ></div>
          </div>
        </div>

        <div className="lecture-sidebar">
          <div className="card sidebar-sticky">
            <h3 className="section-title mb-4">Resources</h3>
            {lecture.resources && lecture.resources.length > 0 ? (
              <div className="resources-list">
                {lecture.resources.map((res, i) => (
                  <a 
                    key={i} 
                    href={res.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="resource-card-link"
                  >
                    <div className="resource-icon-box">
                      <FileText size={20} color="var(--primary)" />
                    </div>
                    <div className="resource-info">
                      <div className="resource-name">{res.name || 'Untitled Attachment'}</div>
                      <div className="resource-action">Click to Download</div>
                    </div>
                    <Download size={16} color="var(--text-muted)" />
                  </a>
                ))}
              </div>
            ) : (
              <div className="empty-resources">
                <AlertCircle size={24} className="mb-2 opacity-50" />
                <p>No resources available for this lecture.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default StudentLectureView;
