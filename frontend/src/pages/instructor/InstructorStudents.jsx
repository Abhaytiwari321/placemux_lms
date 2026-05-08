import { useState, useEffect } from 'react';
import { 
  Search, Filter, ChevronLeft, ChevronRight, Plus, Users, 
  CheckCircle, XCircle, GraduationCap, Eye, MoreVertical, 
  ChevronsLeft, ChevronsRight, Info, Download, ChevronDown, X
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import SearchInput from '../../components/ui/SearchInput';
import FilterBar from '../../components/ui/FilterBar';
import './InstructorStudents.css';

const InstructorStudents = () => {
  const [students, setStudents] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage, setStudentsPerPage] = useState(10);
  
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = async () => {
    try {
      const res = await apiFetch('/users?role=student');
      const json = await res.json();
      setStudents(json.data || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await apiFetch('/batches');
      const json = await res.json();
      const data = json.data || [];
      setBatches(data.map(b => b.name));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchBatches();
  }, []);


  const handleViewDetail = (student) => {
    setSelectedStudent(student);
    setShowDetailModal(true);
  };

  const filteredStudents = students.filter(s => {
    const matchesBatch = selectedBatch === 'All' || s.batch === selectedBatch;
    const matchesStatus = selectedStatus === 'all' || 
                          (selectedStatus === 'active' && s.isActive) || 
                          (selectedStatus === 'inactive' && !s.isActive);
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (s.code && s.code.toLowerCase().includes(searchQuery.toLowerCase()));
    
    let matchesDate = true;
    if (filterDate) {
      const selectedDate = new Date(filterDate).toDateString();
      const studentDate = new Date(s.createdAt).toDateString();
      matchesDate = selectedDate === studentDate;
    }

    return matchesBatch && matchesStatus && matchesSearch && matchesDate;
  });

  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1;
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * studentsPerPage,
    currentPage * studentsPerPage
  );

  // Dynamic Stats
  const totalCount = students.length;
  const activeCount = students.filter(s => s.isActive).length;
  const inactiveCount = totalCount - activeCount;
  const batchCount = batches.length;

  return (
    <div className="instructor-students-page">
      {/* Filter Bar */}
      <FilterBar 
        searchTerm={searchQuery}
        setSearchTerm={setSearchQuery}
        filterBatch={selectedBatch}
        setFilterBatch={setSelectedBatch}
        batches={batches}
        filterDate={filterDate}
        setFilterDate={setFilterDate}
        placeholder="Search students..."
        actionButton={
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="status-filter-wrapper">
              <select 
                className="filter-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                style={{ minWidth: '130px', borderRadius: '10px' }}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <Button variant="secondary" onClick={() => alert("Exporting data...")} icon={Download}>
              Export
            </Button>
          </div>
        }
      />

      {/* Stats Row */}
      <div className="stats-row mb-6">
        <div className="card stats-card-mini">
          <div className="stats-icon-wrapper" style={{ backgroundColor: 'var(--primary-50)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
          <div className="stats-info">
            <div className="stats-label">Total Students</div>
            <div className="stats-value">{totalCount}</div>
            <div className="stats-subtext">Across all batches</div>
          </div>
        </div>

        <div className="card stats-card-mini">
          <div className="stats-icon-wrapper" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>
            <CheckCircle size={24} />
          </div>
          <div className="stats-info">
            <div className="stats-label">Active Students</div>
            <div className="stats-value">{activeCount}</div>
            <div className="stats-subtext">Currently active</div>
          </div>
        </div>

        <div className="card stats-card-mini">
          <div className="stats-icon-wrapper" style={{ backgroundColor: 'var(--danger-light)', color: 'var(--danger)' }}>
            <XCircle size={24} />
          </div>
          <div className="stats-info">
            <div className="stats-label">Inactive Students</div>
            <div className="stats-value">{inactiveCount}</div>
            <div className="stats-subtext">Not active</div>
          </div>
        </div>

        <div className="card stats-card-mini">
          <div className="stats-icon-wrapper" style={{ backgroundColor: '#f3e8ff', color: '#9333ea' }}>
            <GraduationCap size={24} />
          </div>
          <div className="stats-info">
            <div className="stats-label">Total Batches</div>
            <div className="stats-value">{batchCount}</div>
            <div className="stats-subtext">All batches</div>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="card table-card mb-6">
        <div className="table-responsive">
          <table className="students-table">
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>CODE</th>
                <th>BATCH</th>
                <th>EMAIL</th>
                <th>STATUS</th>
                <th>JOINED ON</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map(student => (
                  <tr key={student._id}>
                    <td>
                      <div className="student-profile-cell">
                        <div 
                          className="student-avatar" 
                          style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
                        >
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <div className="student-name">{student.name}</div>
                          <div className="student-email-small">{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="code-pill">{student.code}</span>
                    </td>
                    <td>
                      <span className="batch-pill">{student.batch}</span>
                    </td>
                    <td className="email-cell">{student.email}</td>
                    <td>
                      {student.isActive ? (
                        <span className="status-pill status-active">
                          <span className="status-dot"></span> Active
                        </span>
                      ) : (
                        <span className="status-pill status-inactive">
                          <span className="status-dot"></span> Inactive
                        </span>
                      )}
                    </td>
                    <td className="date-cell">{new Date(student.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="actions-flex">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetail(student)} icon={Eye} />
                        <Button variant="ghost" size="sm" onClick={() => alert(`Opening actions menu for ${student.name}`)} icon={MoreVertical} />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-table-cell">
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="pagination-bar">
          <div className="pagination-info">
            Showing {paginatedStudents.length} of {filteredStudents.length} students
          </div>
          
          <div className="pagination-controls">
            <select 
              className="per-page-select"
              value={studentsPerPage}
              onChange={(e) => setStudentsPerPage(Number(e.target.value))}
            >
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>
            
            <div className="pagination-buttons">
              <button 
                className="page-nav-btn" 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
              >
                <ChevronsLeft size={16} />
              </button>
              <button 
                className="page-nav-btn" 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              
              <button className="page-nav-btn page-nav-active">
                {currentPage}
              </button>
              
              <button 
                className="page-nav-btn" 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
              >
                <ChevronRight size={16} />
              </button>
              <button 
                className="page-nav-btn" 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(totalPages)}
              >
                <ChevronsRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>


      {/* Detail View Modal */}
      {showDetailModal && selectedStudent && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card shadow-lg" style={{ width: '500px', padding: '2rem', backgroundColor: 'var(--bg-card)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 700, marginBottom: '1rem' }}>
                {selectedStudent.name.charAt(0)}
              </div>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>{selectedStudent.name}</h2>
              <span className={`status-pill ${selectedStudent.isActive ? 'status-active' : 'status-inactive'}`} style={{ marginTop: '0.5rem' }}>
                {selectedStudent.isActive ? 'Active Student' : 'Inactive Account'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem', padding: '1.5rem', backgroundColor: 'var(--bg-hover)', borderRadius: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>STUDENT CODE</label>
                <div style={{ fontWeight: 600 }}>{selectedStudent.code}</div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>BATCH</label>
                <div style={{ fontWeight: 600 }}>{selectedStudent.batch}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>EMAIL ADDRESS</label>
                <div style={{ fontWeight: 600 }}>{selectedStudent.email}</div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>JOINED ON</label>
                <div style={{ fontWeight: 600 }}>{new Date(selectedStudent.createdAt).toLocaleDateString()}</div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>PHONE NUMBER</label>
                <div style={{ fontWeight: 600 }}>{selectedStudent.phone || 'N/A'}</div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>DATE OF BIRTH</label>
                <div style={{ fontWeight: 600 }}>{selectedStudent.dateOfBirth ? new Date(selectedStudent.dateOfBirth).toLocaleDateString() : 'N/A'}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>RESIDENTIAL ADDRESS</label>
                <div style={{ fontWeight: 600 }}>{selectedStudent.address || 'N/A'}</div>
              </div>
            </div>

            <Button variant="primary" className="w-full" onClick={() => setShowDetailModal(false)}>Close Profile</Button>
          </div>
        </div>
      )}

      {/* Tip Box */}
      <div className="tip-box">
        <Info size={18} className="tip-icon" />
        <span className="tip-text"><strong>Tip:</strong> You can view detailed profiles and export student lists for your batches.</span>
      </div>
    </div>
  );
};

export default InstructorStudents;
