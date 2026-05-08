import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Calendar, FileText, Plus, Search, ChevronRight, Clock, CheckCircle, 
  AlertCircle, Filter, Edit2, Trash2, Eye, Star, ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import SearchInput from '../../components/ui/SearchInput';
import DeleteConfirmModal from '../../components/ui/DeleteConfirmModal';
import ErrorBoundary from '../../components/ErrorBoundary';

// Import the CSS from assignments to ensure EXACT matching
import '../instructor/InstructorAssignments.css';
import '../student/StudentAssignments.css';

const GroupTasks = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBatch, setFilterBatch] = useState("All");
  const [batches, setBatches] = useState(["All"]);

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [taskRes, batchRes] = await Promise.all([
        apiFetch('/group-tasks'),
        apiFetch('/batches')
      ]);
      
      const taskJson = await taskRes.json();
      const batchJson = await batchRes.json();
      
      setTasks(taskJson.data || []);
      setBatches(["All", ...(batchJson.data || []).map(b => b.name)]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (task) => {
    setTaskToDelete(task);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/group-tasks/${taskToDelete._id}`, { method: "DELETE" });
      if (res.ok) {
        setTasks(tasks.filter(t => t._id !== taskToDelete._id));
        setIsDeleteModalOpen(false);
      }
    } catch (err) {
      alert("Error deleting task");
    } finally {
      setDeleting(false);
    }
  };

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBatch = filterBatch === "All" || t.batch === filterBatch;
    return matchesSearch && matchesBatch;
  });

  const isInstructor = user.role === 'instructor';

  return (
    <ErrorBoundary>
      <motion.div 
        className={isInstructor ? "assignments-page" : "student-assignments-page"}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* TOP FILTER BAR - IDENTICAL TO ASSIGNMENT */}
        <div className="card filter-bar mb-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', padding: isInstructor ? '1rem' : '0.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flex: 1, alignItems: 'center' }}>
            {isInstructor ? (
              <>
                <SearchInput value={searchTerm} onChange={e => setSearchTerm(e.target.value)} onClear={() => setSearchTerm('')} placeholder="Search group tasks..." />
                <div className="filter-group">
                  <div className="filter-item">
                    <Filter size={16} />
                    <select value={filterBatch} onChange={e => setFilterBatch(e.target.value)}>
                      {batches.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <div className="filter-tabs">
                <button className="filter-tab active">All Group Tasks</button>
              </div>
            )}
          </div>
          {isInstructor && (
            <Button variant="primary" onClick={() => navigate("/instructor/create-group-task")} icon={Plus}>
              Create Group Task
            </Button>
          )}
        </div>

        {loading ? (
          <div className="loading-state">Loading group tasks...</div>
        ) : filteredTasks.length > 0 ? (
          <div className={isInstructor ? "assignments-grid" : "assignments-list"}>
            {filteredTasks.map((task) => (
              isInstructor ? (
                /* INSTRUCTOR CARD - IDENTICAL TO ASSIGNMENT */
                <motion.div key={task._id} className="card assignment-card" whileHover={{ y: -4 }}>
                  <div className="assignment-card-header">
                    <div className="batch-tag">{task.batch}</div>
                    <div className="assignment-actions">
                      <button className="icon-btn-sm" onClick={() => navigate(`/instructor/group-tasks/${task._id}`)} title="View Detail"><Eye size={16} /></button>
                      <button className="icon-btn-sm" onClick={() => navigate(`/instructor/group-tasks/edit/${task._id}`)} title="Edit"><Edit2 size={16} /></button>
                      <button className="icon-btn-sm" onClick={() => openDeleteModal(task)} title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="assignment-card-body">
                    <div className="assignment-icon-circle"><Users size={24} /></div>
                    <h3 className="assignment-title">{task.title}</h3>
                    {task.groupName && <p style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700, marginTop: '-8px', marginBottom: '8px' }}>{task.groupName}</p>}
                    <div className="assignment-meta">
                      <div className="meta-item"><Calendar size={14} /> <span>Due: {new Date(task.endDate).toLocaleDateString()}</span></div>
                      <div className="meta-item"><Users size={14} /> <span>{task.assignedStudents?.length} Students</span></div>
                    </div>
                  </div>
                  <div className="assignment-card-footer">
                    <Button variant="ghost" size="sm" className="w-full" onClick={() => navigate(`/instructor/group-tasks/${task._id}/submissions`)}>
                      View Submissions <ChevronRight size={14} />
                    </Button>
                  </div>
                </motion.div>
              ) : (
                /* STUDENT ITEM - IDENTICAL TO ASSIGNMENT */
                <motion.div key={task._id} className="card assignment-item-card" whileHover={{ x: 4 }}>
                  <div className="assignment-item-content">
                    <div className="assignment-status-icon">
                      <Clock size={20} className="text-warning" />
                    </div>
                    <div className="assignment-item-info">
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
                        <div className="batch-badge">{task.batch}</div>
                        {task.groupName && <div className="batch-badge" style={{ background: 'var(--primary-50)', color: 'var(--primary)' }}>{task.groupName}</div>}
                      </div>
                      <h3>{task.title}</h3>
                      <div className="assignment-meta">
                        <span><Calendar size={14} /> Due: {new Date(task.endDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="assignment-item-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => navigate(`/student/group-tasks/${task._id}`)}>
                      View Details <ArrowRight size={14} />
                    </button>
                  </div>
                </motion.div>
              )
            ))}
          </div>
        ) : (
          <div className="empty-state card">
            <Users size={48} className="text-muted mb-4" />
            <h3>No group tasks found</h3>
            <p>Select a different batch or clear your search to find tasks.</p>
          </div>
        )}

        <DeleteConfirmModal 
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDelete}
          loading={deleting}
          title="Delete Group Task"
          message={`Are you sure you want to delete "${taskToDelete?.title}"? All submissions will also be deleted.`}
        />
      </motion.div>
    </ErrorBoundary>
  );
};

export default GroupTasks;
