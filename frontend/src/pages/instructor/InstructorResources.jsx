import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Folder, FileText, Users, Edit2, Trash2, 
  Plus, Calendar, Search, Filter, ExternalLink, Download
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import SearchInput from '../../components/ui/SearchInput';
import DeleteConfirmModal from '../../components/ui/DeleteConfirmModal';
import FilterBar from '../../components/ui/FilterBar';
import './InstructorResources.css';

const InstructorResources = () => {
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBatch, setFilterBatch] = useState('All');
  const [filterDate, setFilterDate] = useState('');
  const [batches, setBatches] = useState([]);

  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [resourceToDelete, setResourceToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchResources = async () => {
    try {
      const res = await apiFetch('/resources?fields=title,batch,createdAt,attachments');
      const json = await res.json();
      setResources(json.data || []);
    } catch (err) {
      toast.error("Failed to fetch resources");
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
    fetchResources();
    fetchBatches();
  }, []);

  const openDeleteModal = (resource) => {
    setResourceToDelete(resource);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!resourceToDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/resources/${resourceToDelete._id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success("Resource deleted");
        setIsDeleteModalOpen(false);
        fetchResources();
      }
    } catch (err) {
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const filteredResources = resources.filter(r => {
    const matchesSearch = r.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBatch = filterBatch === 'All' || r.batch === filterBatch || r.publishToAll;
    
    let matchesDate = true;
    if (filterDate) {
      const selectedDate = new Date(filterDate).toDateString();
      const resourceDate = new Date(r.createdAt).toDateString();
      matchesDate = selectedDate === resourceDate;
    }

    return matchesSearch && matchesBatch && matchesDate;
  });

  return (
    <motion.div 
      className="instructor-resources-page"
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
        placeholder="Search resources..."
        actionButton={
          <Button variant="primary" onClick={() => navigate('/instructor/resources/create')} icon={Plus}>
            Add New Resource
          </Button>
        }
      />

      <div className="resources-grid">
        {filteredResources.map(resource => (
          <div key={resource._id} className="card resource-manage-card">
            <div className="resource-card-top">
              <div className="resource-icon-circle">
                <Folder size={24} />
              </div>
              <div className="batch-badge">
                {resource.batch}
              </div>
            </div>

            <h3 className="resource-card-title">{resource.title}</h3>
            
            <div className="resource-card-meta">
              <div className="meta-item">
                <Calendar size={14} /> {new Date(resource.createdAt).toLocaleDateString()}
              </div>
              <div className="meta-item">
                <FileText size={14} /> {resource.attachments?.length || 0} Files
              </div>
            </div>

            <div className="resource-card-actions">
              <Button 
                variant="secondary" 
                size="sm" 
                className="edit-btn" 
                onClick={() => navigate(`/instructor/resources/edit/${resource._id}`)} 
                icon={Edit2}
              >
                Edit
              </Button>
              <Button 
                variant="secondary" 
                size="sm" 
                className="delete-btn" 
                onClick={() => openDeleteModal(resource)} 
                icon={Trash2} 
              />
            </div>
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && !loading && (
        <div className="empty-state" style={{ textAlign: 'center', padding: '5rem 0' }}>
          <Folder size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3>No resources found</h3>
          <p>Add your first learning resource to share with students.</p>
        </div>
      )}

      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Resource"
        message={`Are you sure you want to delete "${resourceToDelete?.title}"?`}
      />
    </motion.div>
  );
};

export default InstructorResources;
