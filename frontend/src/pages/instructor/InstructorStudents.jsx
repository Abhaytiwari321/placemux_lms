import { useState, useEffect } from 'react';
import { 
  Search, Filter, ChevronLeft, ChevronRight, Plus, Users, 
  CheckCircle, XCircle, GraduationCap, Eye, MoreVertical, 
  ChevronsLeft, ChevronsRight, Info, Download, ChevronDown
} from 'lucide-react';
import './InstructorStudents.css';

const InstructorStudents = () => {
  const [students, setStudents] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage, setStudentsPerPage] = useState(10);
  
  // Use mock data for visual representation to match the UI perfectly
  const mockStudents = [
    {
      id: 1,
      name: 'John Student',
      email: 'john@student.com',
      code: 'CTC01_019',
      batch: 'CTC01',
      isActive: true,
      joinedOn: '15 May 2025',
      initials: 'JS',
      avatarBg: 'var(--primary-light)',
      avatarColor: 'var(--primary)'
    },
    {
      id: 2,
      name: 'Inactive Student',
      email: 'inactive@student.com',
      code: 'CTC01_020',
      batch: 'CTC01',
      isActive: false,
      joinedOn: '14 May 2025',
      initials: 'IS',
      avatarBg: 'var(--danger-light)',
      avatarColor: 'var(--danger)'
    }
  ];

  const batches = ['CTC01', 'CTC02', 'CTC03'];

  // Simulate fetching data
  useEffect(() => {
    // We would normally fetch from API here
    setStudents(mockStudents);
  }, []);

  const filteredStudents = students.filter(s => {
    const matchesBatch = selectedBatch === 'all' || s.batch === selectedBatch;
    const matchesStatus = selectedStatus === 'all' || 
                          (selectedStatus === 'active' && s.isActive) || 
                          (selectedStatus === 'inactive' && !s.isActive);
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesBatch && matchesStatus && matchesSearch;
  });

  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1;
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * studentsPerPage,
    currentPage * studentsPerPage
  );

  // Stats (matching screenshot)
  const totalStudents = 142;
  const activeStudents = 126;
  const inactiveStudents = 16;
  const uniqueBatches = 8;

  return (
    <div className="instructor-students-page">
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">View and manage all student records across your batches.</p>
        </div>
        <button className="btn btn-primary" onClick={() => alert("Opening 'Add New Student' modal...")}>
          <Plus size={18} /> Add New Student
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card filter-bar-card mb-6">
        <div className="filter-group">
          <select 
            className="filter-select"
            value={selectedBatch}
            onChange={(e) => setSelectedBatch(e.target.value)}
          >
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b} value={b}>{b}</option>)}
          </select>

          <select 
            className="filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="search-input-field" 
              placeholder="Search students by name, code or email..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-outline filter-btn-right" onClick={() => alert("Advanced filtering options coming soon.")}>
            <Filter size={18} /> Filters
          </button>
          <button className="btn btn-outline filter-btn-right" onClick={() => alert("Exporting data...")}>
            <Download size={18} /> Export <ChevronDown size={14} style={{ marginLeft: '4px' }} />
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="stats-row mb-6">
        <div className="card stats-card-mini">
          <div className="stats-icon-wrapper" style={{ backgroundColor: 'var(--primary-50)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
          <div className="stats-info">
            <div className="stats-label">Total Students</div>
            <div className="stats-value">{totalStudents}</div>
            <div className="stats-subtext">Across all batches</div>
          </div>
        </div>

        <div className="card stats-card-mini">
          <div className="stats-icon-wrapper" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>
            <CheckCircle size={24} />
          </div>
          <div className="stats-info">
            <div className="stats-label">Active Students</div>
            <div className="stats-value">{activeStudents}</div>
            <div className="stats-subtext">Currently active</div>
          </div>
        </div>

        <div className="card stats-card-mini">
          <div className="stats-icon-wrapper" style={{ backgroundColor: 'var(--danger-light)', color: 'var(--danger)' }}>
            <XCircle size={24} />
          </div>
          <div className="stats-info">
            <div className="stats-label">Inactive Students</div>
            <div className="stats-value">{inactiveStudents}</div>
            <div className="stats-subtext">Not active</div>
          </div>
        </div>

        <div className="card stats-card-mini">
          <div className="stats-icon-wrapper" style={{ backgroundColor: '#f3e8ff', color: '#9333ea' }}>
            <GraduationCap size={24} />
          </div>
          <div className="stats-info">
            <div className="stats-label">Total Batches</div>
            <div className="stats-value">{uniqueBatches}</div>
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
                  <tr key={student.id}>
                    <td>
                      <div className="student-profile-cell">
                        <div 
                          className="student-avatar" 
                          style={{ backgroundColor: student.avatarBg, color: student.avatarColor }}
                        >
                          {student.initials}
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
                    <td className="date-cell">{student.joinedOn}</td>
                    <td>
                      <div className="actions-flex">
                        <button className="icon-btn-border" onClick={() => alert(`Viewing details for ${student.name}`)}>
                          <Eye size={16} />
                        </button>
                        <button className="icon-btn-border" onClick={() => alert(`Opening actions menu for ${student.name}`)}>
                          <MoreVertical size={16} />
                        </button>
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

      {/* Tip Box */}
      <div className="tip-box">
        <Info size={18} className="tip-icon" />
        <span className="tip-text"><strong>Tip:</strong> You can activate, deactivate or update student details anytime.</span>
      </div>
    </div>
  );
};

export default InstructorStudents;
