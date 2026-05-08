import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Video, Link as LinkIcon, Users, Edit2, Trash2, 
  Plus, Calendar, Eye, Search, Filter, PlayCircle, FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import SearchInput from '../../components/ui/SearchInput';
import DeleteConfirmModal from '../../components/ui/DeleteConfirmModal';
import './InstructorLectures.css';

const InstructorLectures = () => {
  const navigate = useNavigate();
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [lectureToDelete, setLectureToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLectures = async () => {
    try {
      const res = await apiFetch('/lectures');
      const json = await res.json();
      setLectures(json.data || []);
    } catch (err) {
      toast.error("Failed to fetch lectures");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLectures();
  }, []);

  const openDeleteModal = (lecture) => {
    setLectureToDelete(lecture);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!lectureToDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/lectures/${lectureToDelete._id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success("Lecture deleted");
        setIsDeleteModalOpen(false);
        fetchLectures();
      }
    } catch (err) {
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const filteredLectures = lectures.filter(l => {
    const titleMatch = l.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const batchMatch = (l.batch?.toLowerCase().includes(searchQuery.toLowerCase())) || 
                       (l.batches?.some(b => b.toLowerCase().includes(searchQuery.toLowerCase())));
    return titleMatch || batchMatch;
  });

  return (
    <motion.div 
      className="instructor-lectures-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ padding: '2rem' }}
    >
      <div className="card mb-6" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '1rem', flex: 1 }}>
          <SearchInput 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            placeholder="Search by title or batch..."
          />
          <Button variant="secondary" icon={Filter}>
            Filter
          </Button>
        </div>
        
        <Button variant="primary" onClick={() => navigate('/instructor/lectures/create')} icon={Plus}>
          Create New Lecture
        </Button>
      </div>

      <div className="lectures-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {filteredLectures.map(lecture => (
          <div key={lecture._id} className="card lecture-manage-card" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div style={{ 
                backgroundColor: lecture.type === 'video' ? 'var(--primary-50)' : lecture.type === 'meeting' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(168, 85, 247, 0.1)',
                color: lecture.type === 'video' ? 'var(--primary)' : lecture.type === 'meeting' ? '#15803d' : '#7e22ce',
                padding: '0.75rem',
                borderRadius: '12px'
              }}>
                {lecture.type === 'video' ? <PlayCircle size={24} /> : lecture.type === 'meeting' ? <Video size={24} /> : <LinkIcon size={24} />}
              </div>
              <div className="batch-badge" style={{ backgroundColor: 'var(--primary-50)', color: 'var(--primary)', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>
                {lecture.publishToAll ? 'GLOBAL' : (lecture.batches && lecture.batches.length > 0 ? `${lecture.batches.length} BATCHES` : 'NO BATCH')}
              </div>
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--text-main)' }}>{lecture.title}</h3>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: 500 }}>
              {lecture.publishToAll ? 'All Students' : lecture.batches?.join(', ')}
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} /> {new Date(lecture.openDate).toLocaleDateString()}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FileText size={14} /> {lecture.resources?.length || 0} Materials
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
              <Button variant="secondary" size="sm" style={{ flex: 1 }} onClick={() => navigate(`/instructor/lectures/edit/${lecture._id}`)} icon={Edit2}>
                Edit
              </Button>
              <Button variant="secondary" size="sm" className="text-danger" style={{ color: '#ef4444' }} onClick={() => openDeleteModal(lecture)} icon={Trash2} />
            </div>
          </div>
        ))}
      </div>

      {filteredLectures.length === 0 && !loading && (
        <div className="empty-state" style={{ textAlign: 'center', padding: '5rem 0' }}>
          <Video size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3>No lectures found</h3>
          <p>Create your first lecture to get started.</p>
        </div>
      )}

      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Lecture"
        message={`Are you sure you want to delete "${lectureToDelete?.title}"? All associated materials will be removed.`}
      />
    </motion.div>
  );
};

export default InstructorLectures;
