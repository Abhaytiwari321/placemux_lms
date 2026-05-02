import { useState, useEffect } from 'react';
import { 
  FileText, Plus, Search, Filter, MoreVertical, 
  Edit2, Trash2, Calendar, Users, ChevronRight,
  ExternalLink, Video, X
} from 'lucide-react';
import { motion } from 'framer-motion';
import './InstructorAssignments.css';

const InstructorAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBatch, setFilterBatch] = useState('All');
  const [batches, setBatches] = useState(['All']);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchAssignments();
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/batches');
      const data = await res.json();
      setBatches(['All', ...data.map(b => b.name)]);
    } catch (err) {
      console.error("Error fetching batches:", err);
    }
  };

  const fetchAssignments = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/assignments');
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
        const res = await fetch(`http://localhost:5000/api/assignments/${id}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          setAssignments(assignments.filter(a => a._id !== id));
        }
      } catch (err) {
        alert("Error deleting assignment");
      }
    }
  };

  const filteredAssignments = assignments.filter(a => {
    const matchesSearch = a.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBatch = filterBatch === 'All' || a.batch === filterBatch;
    return matchesSearch && matchesBatch;
  });

  const [newAssignment, setNewAssignment] = useState({
    title: '',
    batch: '',
    description: '',
    startDate: '',
    endDate: ''
  });

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAssignment)
      });
      if (res.ok) {
        setShowCreateModal(false);
        fetchAssignments();
        setNewAssignment({ title: '', batch: '', description: '', startDate: '', endDate: '' });
      }
    } catch (err) {
      alert("Error creating assignment");
    }
  };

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
          <p className="page-subtitle">Create, monitor, and manage your course assignments.</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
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
            <select value={filterBatch} onChange={(e) => setFilterBatch(e.target.value)}>
              {batches.map(b => <option key={b} value={b}>{b}</option>)}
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
                  <button className="icon-btn-sm" onClick={() => handleDelete(assignment._id)} title="Delete">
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
                    <span>Due: {new Date(assignment.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="assignment-card-footer">
                <button className="btn btn-ghost btn-sm w-full" onClick={() => alert("Details coming soon!")}>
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
          <button className="btn btn-primary mt-4" onClick={() => setShowCreateModal(true)}>Create Your First Assignment</button>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Assignment</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleCreateAssignment}>
              <div className="modal-body">
                <div className="input-group">
                  <label className="input-label">Title</label>
                  <input type="text" className="input-field" required value={newAssignment.title} onChange={e => setNewAssignment({...newAssignment, title: e.target.value})} />
                </div>
                <div className="input-group">
                  <label className="input-label">Batch</label>
                  <select className="input-field" required value={newAssignment.batch} onChange={e => setNewAssignment({...newAssignment, batch: e.target.value})}>
                    <option value="">Select Batch</option>
                    {batches.filter(b => b !== 'All').map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Description</label>
                  <textarea className="input-field" rows="4" required value={newAssignment.description} onChange={e => setNewAssignment({...newAssignment, description: e.target.value})}></textarea>
                </div>
                <div className="grid-2">
                  <div className="input-group">
                    <label className="input-label">Start Date</label>
                    <input type="date" className="input-field" required value={newAssignment.startDate} onChange={e => setNewAssignment({...newAssignment, startDate: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">End Date</label>
                    <input type="date" className="input-field" required value={newAssignment.endDate} onChange={e => setNewAssignment({...newAssignment, endDate: e.target.value})} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default InstructorAssignments;

