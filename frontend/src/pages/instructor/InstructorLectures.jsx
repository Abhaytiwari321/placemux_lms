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
import FilterBar from '../../components/ui/FilterBar';
import './InstructorLectures.css';

const InstructorLectures = () => {
  const navigate = useNavigate();
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBatch, setFilterBatch] = useState('All');
  const [filterDate, setFilterDate] = useState('');
  const [batches, setBatches] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [lectureToDelete, setLectureToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLectures = async () => {
    try {
      const res = await apiFetch('/lectures?fields=title,type,batch,batches,openDate');
      const json = await res.json();
      setLectures(json.data || []);
    } catch (err) {
      toast.error("Failed to fetch lectures");
    } finally {
      setLoading(false);
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await apiFetch('/batches');
      const json = await res.json();
      setBatches((json.data || []).map(b => b.name));
    } catch (err) {}
  };

  useEffect(() => {
    fetchLectures();
    fetchBatches();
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
    const matchesSearch = l.title?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesBatch = filterBatch === 'All' || 
                         (l.batches && l.batches.includes(filterBatch)) || 
                         (l.publishToAll);
    
    let matchesDate = true;
    if (filterDate) {
      const selectedDate = new Date(filterDate).toDateString();
      const lectureDate = new Date(l.openDate).toDateString();
      matchesDate = selectedDate === lectureDate;
    }

    return matchesSearch && matchesBatch && matchesDate;
  });

  return (
    <motion.div 
      className="instructor-lectures-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <FilterBar 
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterBatch={filterBatch}
        setFilterBatch={setFilterBatch}
        batches={batches}
        filterDate={filterDate}
        setFilterDate={setFilterDate}
        placeholder="Search lectures..."
        actionButton={
          <Button variant="primary" onClick={() => navigate('/instructor/lectures/create')} icon={Plus}>
            Create New Lecture
          </Button>
        }
      />

      <div className="lectures-grid">
        {filteredLectures.map(lecture => (
          <div key={lecture._id} className="card lecture-manage-card">
            <div className="lecture-card-top">
              <div className={`lecture-type-icon type-${lecture.type}`}>
                {lecture.type === 'video' ? <PlayCircle size={24} /> : lecture.type === 'meeting' ? <Video size={24} /> : <LinkIcon size={24} />}
              </div>
              <div className="batch-badge">
                {lecture.publishToAll ? 'GLOBAL' : (lecture.batches && lecture.batches.length > 0 ? `${lecture.batches.length} BATCHES` : 'NO BATCH')}
              </div>
            </div>

            <h3 className="lecture-card-title">{lecture.title}</h3>
            <div className="lecture-card-batches">
              {lecture.publishToAll ? 'All Students' : lecture.batches?.join(', ')}
            </div>
            
            <div className="lecture-card-meta">
              <div className="meta-item">
                <Calendar size={14} /> {new Date(lecture.openDate).toLocaleDateString()}
              </div>
              <div className="meta-item">
                <FileText size={14} /> {lecture.resources?.length || 0} Materials
              </div>
            </div>

            <div className="lecture-card-actions">
              <Button variant="secondary" size="sm" className="edit-btn" onClick={() => navigate(`/instructor/lectures/edit/${lecture._id}`)} icon={Edit2}>
                Edit
              </Button>
              <Button variant="secondary" size="sm" className="delete-btn" onClick={() => openDeleteModal(lecture)} icon={Trash2} />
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
