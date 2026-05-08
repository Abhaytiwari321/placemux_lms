import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit2,
  Trash2,
  Calendar,
  Users,
  ChevronRight,
  ExternalLink,
  Video,
  X,
  Eye,
} from "lucide-react";
import { motion } from "framer-motion";
import { apiFetch } from "../../utils/api";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import DeleteConfirmModal from "../../components/ui/DeleteConfirmModal";
import "./InstructorAssignments.css";

const InstructorAssignments = () => {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBatch, setFilterBatch] = useState("All");
  const [batches, setBatches] = useState(["All"]);

  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchAssignments();
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await apiFetch('/batches');
      const json = await res.json();
      const data = json.data || [];
      setBatches(["All", ...data.map((b) => b.name)]);
    } catch (err) {
      console.error("Error fetching batches:", err);
    }
  };

  const fetchAssignments = async () => {
    try {
      const res = await apiFetch('/assignments');
      const json = await res.json();
      setAssignments(json.data || []);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching assignments:", err);
      setLoading(false);
    }
  };

  const openDeleteModal = (assignment) => {
    setItemToDelete(assignment);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/assignments/${itemToDelete._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setAssignments(assignments.filter((a) => a._id !== itemToDelete._id));
        setIsDeleteModalOpen(false);
      }
    } catch (err) {
      alert("Error deleting assignment");
    } finally {
      setDeleting(false);
    }
  };

  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch = a.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesBatch = filterBatch === "All" || a.batch === filterBatch;
    return matchesSearch && matchesBatch;
  });

  return (
    <motion.div
      className="assignments-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="card filter-bar mb-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flex: 1 }}>
          <SearchInput 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
            placeholder="Search assignments..."
          />

          <div className="filter-group">
            <div className="filter-item">
              <Filter size={16} />
              <select
                value={filterBatch}
                onChange={(e) => setFilterBatch(e.target.value)}
              >
                {batches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        <Button
          variant="primary"
          onClick={() => navigate("/instructor/assignments/create")}
          style={{ whiteSpace: 'nowrap' }}
          icon={Plus}
        >
          Create Assignment
        </Button>
      </div>

      {loading ? (
        <div className="loading-state">Loading assignments...</div>
      ) : filteredAssignments.length > 0 ? (
        <div className="assignments-grid">
          {filteredAssignments.map((assignment) => (
            <motion.div
              key={assignment._id}
              className="card assignment-card"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="assignment-card-header">
                <div className="batch-tag">{assignment.batch}</div>
                <div className="assignment-actions">
                  <button
                    className="icon-btn-sm"
                    onClick={() => navigate(`/instructor/assignments/view/${assignment._id}`)}
                    title="View as Student"
                    style={{ marginRight: '4px' }}
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    className="icon-btn-sm"
                    onClick={() => navigate(`/instructor/assignments/edit/${assignment._id}`)}
                    title="Edit"
                    style={{ marginRight: '4px' }}
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="icon-btn-sm"
                    onClick={() => openDeleteModal(assignment)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="assignment-card-body">
                <div className="assignment-icon-circle">
                  <FileText size={24} />
                </div>
                <h3 className="assignment-title">{assignment.title}</h3>
                <div className="assignment-meta">
                  <div className="meta-item">
                    <Calendar size={14} />
                    <span>
                      Due: {new Date(assignment.endDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="assignment-card-footer">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => navigate(`/instructor/assignments/${assignment._id}/submissions`)}
                >
                  View Submissions <ChevronRight size={14} />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-icon-wrapper">
            <FileText size={48} />
          </div>
          <h3>No assignments found</h3>
          <p>You haven't created any assignments for this batch yet.</p>
          <Button
            variant="primary"
            className="mt-4"
            onClick={() => navigate("/instructor/assignments/create")}
            icon={Plus}
          >
            Create Your First Assignment
          </Button>
        </div>
      )}

      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Assignment"
        message={`Are you sure you want to delete "${itemToDelete?.title}"? This will remove all student submissions for this assignment.`}
      />
    </motion.div>
  );
};

export default InstructorAssignments;
