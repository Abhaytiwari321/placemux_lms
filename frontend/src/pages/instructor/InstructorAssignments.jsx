import { API_URL } from '../../config';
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
import "./InstructorAssignments.css";

const InstructorAssignments = () => {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBatch, setFilterBatch] = useState("All");
  const [batches, setBatches] = useState(["All"]);

  useEffect(() => {
    fetchAssignments();
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await fetch(`${API_URL}/batches`);
      const data = await res.json();
      setBatches(["All", ...data.map((b) => b.name)]);
    } catch (err) {
      console.error("Error fetching batches:", err);
    }
  };

  const fetchAssignments = async () => {
    try {
      const res = await fetch(`${API_URL}/assignments`);
      const data = await res.json();
      setAssignments(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching assignments:", err);
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      try {
        const res = await fetch(`${API_URL}/assignments/${id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          setAssignments(assignments.filter((a) => a._id !== id));
        }
      } catch (err) {
        alert("Error deleting assignment");
      }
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
      <div className="page-header mb-8">
        <div className="header-info">
          <h1 className="page-title">Assignments Management</h1>
          <p className="page-subtitle">
            Create, monitor, and manage your course assignments.
          </p>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-primary"
            onClick={() => navigate("/instructor/assignments/create")}
          >
            <Plus size={18} /> Create Assignment
          </button>
        </div>
      </div>

      <div className="card filter-bar mb-6">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search assignments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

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
                    onClick={() => handleDelete(assignment._id)}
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
                <button
                  className="btn btn-ghost btn-sm w-full"
                  onClick={() => navigate(`/instructor/assignments/${assignment._id}/submissions`)}
                >
                  View Submissions <ChevronRight size={14} />
                </button>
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
          <button
            className="btn btn-primary mt-4"
            onClick={() => navigate("/instructor/assignments/create")}
          >
            Create Your First Assignment
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default InstructorAssignments;
