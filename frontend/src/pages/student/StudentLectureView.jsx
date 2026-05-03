import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, PlayCircle, FileText, Download, 
  ExternalLink, Calendar, User, Clock, AlertCircle 
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const StudentLectureView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lecture, setLecture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const fetchLecture = async () => {
      try {
        const res = await fetch(`${API_URL}/lectures/${id}`);
        const data = await res.json();
        
        const openDate = new Date(data.openDate);
        const now = new Date();
        
        if (now < openDate) {
          setIsLocked(true);
        }
        
        setLecture(data);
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
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '70vh', padding: '2rem', textAlign: 'center' }}>
        <div style={{ backgroundColor: 'var(--warning-light)', padding: '2rem', borderRadius: '50%', marginBottom: '1.5rem' }}>
          <Clock size={64} color="var(--warning)" />
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '1rem' }}>Lecture Not Yet Available</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '400px', fontSize: '16px', lineHeight: 1.6 }}>
          This lecture is scheduled to open on <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{new Date(lecture.openDate).toLocaleDateString(undefined, { dateStyle: 'full' })}</span>. Please check back then!
        </p>
        <button className="btn btn-primary mt-8" onClick={() => navigate('/student/learn')}>
          <ArrowLeft size={18} /> Back to Learning
        </button>
      </div>
    );
  }

  if (!lecture) return <div>Lecture not found</div>;

  return (
    <motion.div 
      className="student-lecture-view"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}
    >
      <button className="btn-back" onClick={() => navigate('/student/learn')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '1.5rem' }}>
        <ArrowLeft size={18} /> Back to Learning
      </button>

      <div className="lecture-header mb-8">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
          <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>{lecture.type}</span>
          <span className="badge badge-outline">{lecture.batch}</span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem' }}>{lecture.title}</h1>
        <div style={{ display: 'flex', gap: '2rem', color: 'var(--text-muted)', fontSize: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Calendar size={16} /> Published: {new Date(lecture.openDate).toLocaleDateString()}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><User size={16} /> Instructor: {lecture.instructorId}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '2.5rem' }}>
        <div className="lecture-main">
          {/* Video Player Section */}
          {(lecture.type === 'video' || (lecture.type === 'meeting' && lecture.videoUrl)) && (
            <div className="video-container card" style={{ padding: '0', overflow: 'hidden', borderRadius: '16px', backgroundColor: '#000', aspectRatio: '16/9', marginBottom: '2rem', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
              {lecture.videoUrl.includes('youtube.com') || lecture.videoUrl.includes('youtu.be') ? (
                <iframe 
                  width="100%" 
                  height="100%" 
                  src={`https://www.youtube.com/embed/${lecture.videoUrl.split('v=')[1] || lecture.videoUrl.split('/').pop()}`} 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              ) : (
                <video controls style={{ width: '100%', height: '100%' }}>
                  <source src={lecture.videoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              )}
            </div>
          )}

          {lecture.type === 'link' && (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', marginBottom: '2rem' }}>
              <LinkIcon size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
              <h2>External Learning Resource</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>This lecture points to an external website or documentation.</p>
              <a href={lecture.videoUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                Open Resource <ExternalLink size={18} style={{ marginLeft: '8px' }} />
              </a>
            </div>
          )}

          {lecture.type === 'meeting' && !lecture.videoUrl && (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', marginBottom: '2rem' }}>
              <Video size={48} color="var(--success)" style={{ marginBottom: '1rem' }} />
              <h2>Join Live Session</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>The instructor has scheduled a live meeting for this lecture.</p>
              <a href={lecture.videoUrl} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ backgroundColor: 'var(--success)', borderColor: 'var(--success)' }}>
                Join Meeting <ExternalLink size={18} style={{ marginLeft: '8px' }} />
              </a>
            </div>
          )}

          <div className="lecture-description card" style={{ padding: '2rem' }}>
            <h3 className="section-title mb-4">About this Lecture</h3>
            <div 
              className="rich-text-content" 
              dangerouslySetInnerHTML={{ __html: lecture.description }}
              style={{ lineHeight: 1.7, color: 'var(--text-main)' }}
            ></div>
          </div>
        </div>

        <div className="lecture-sidebar">
          <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '2rem' }}>
            <h3 className="section-title mb-4" style={{ fontSize: '18px' }}>Resources</h3>
            {lecture.resources && lecture.resources.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {lecture.resources.map((res, i) => (
                  <a 
                    key={i} 
                    href={res.url} 
                    target="_blank" 
                    rel="noreferrer"
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '12px', 
                      padding: '12px', 
                      backgroundColor: 'var(--bg-hover)', 
                      borderRadius: '10px', 
                      textDecoration: 'none',
                      color: 'var(--text-main)',
                      transition: '0.2s',
                      border: '1px solid var(--border-color)'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                  >
                    <div style={{ backgroundColor: 'var(--bg-card)', padding: '8px', borderRadius: '8px' }}>
                      <FileText size={20} color="var(--primary)" />
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{res.name || 'Untitled Attachment'}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Click to Download</div>
                    </div>
                    <Download size={16} color="var(--text-muted)" />
                  </a>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '10px' }}>
                <AlertCircle size={24} style={{ marginBottom: '8px', opacity: 0.5 }} />
                <p style={{ fontSize: '13px' }}>No resources available for this lecture.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default StudentLectureView;
