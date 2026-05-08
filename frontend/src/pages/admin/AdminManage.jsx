import { useState, useEffect } from 'react';
import { Plus, BarChart2, Hash, BookOpen, Layers, Users, X, Check, ChevronRight, Info, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '../../utils/api';
import Button from '../../components/ui/Button';
import './AdminManage.css';

const AdminManage = () => {
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);

  // Forms state
  const [newBatchName, setNewBatchName] = useState('');
  const [newBatchDesc, setNewBatchDesc] = useState('');
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseCode, setNewCourseCode] = useState('');
  const [selectedCoursesForBatch, setSelectedCoursesForBatch] = useState([]);
  
  // Detailed View State
  const [selectedBatchDetails, setSelectedBatchDetails] = useState(null);
  const [updatingBatch, setUpdatingBatch] = useState(false);
  const [newCoursesToAssign, setNewCoursesToAssign] = useState([]);

  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [batchesRes, coursesRes, usersRes] = await Promise.all([
        apiFetch('/batches'),
        apiFetch('/courses'),
        apiFetch('/users?role=student')
      ]);

      const [batchesJson, coursesJson, usersJson] = await Promise.all([
        batchesRes.json(),
        coursesRes.json(),
        usersRes.json()
      ]);

      const batchesData = batchesJson.data || [];
      const coursesData = coursesJson.data || [];
      const usersData = usersJson.data || [];

      setBatches(batchesData);
      setCourses(coursesData);
      setUsers(usersData);
      
      // Auto-sequence batch name
      const numBatches = batchesData.length;
      setNewBatchName(`CTC${String(numBatches + 1).padStart(2, '0')}`);

      if (selectedBatchDetails) {
        const updated = batchesData.find(b => b._id === selectedBatchDetails._id);
        if (updated) setSelectedBatchDetails(updated);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/batches', {
        method: 'POST',
        body: JSON.stringify({ 
          name: newBatchName, 
          description: newBatchDesc,
          courses: selectedCoursesForBatch
        })
      });

      if (res.ok) {
        toast.success('Batch created successfully');
        setNewBatchDesc('');
        setSelectedCoursesForBatch([]);
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to create batch');
      }
    } catch (err) {
      toast.error('Error creating batch');
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/courses', {
        method: 'POST',
        body: JSON.stringify({ name: newCourseName, code: newCourseCode })
      });
      if (res.ok) {
        toast.success('Course created successfully');
        setNewCourseName('');
        setNewCourseCode('');
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to create course');
      }
    } catch (err) {
      toast.error('Error creating course');
    }
  };

  const handleUpdateBatchCourses = async () => {
    if (newCoursesToAssign.length === 0) return;
    setUpdatingBatch(true);
    try {
      const res = await apiFetch(`/batches/${selectedBatchDetails._id}`, {
        method: 'PUT',
        body: JSON.stringify({ courses: newCoursesToAssign })
      });
      if (res.ok) {
        toast.success('Curriculum updated');
        setNewCoursesToAssign([]);
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.message);
      }
    } catch (err) {
      toast.error('Failed to update batch');
    } finally {
      setUpdatingBatch(false);
    }
  };

  // Logic Helpers
  const getEnrolledInBatch = (batchName) => users.filter(u => u.batch === batchName).length;
  const getStudentsInBatch = (batchName) => users.filter(u => u.batch === batchName);
  
  const toggleCourseInCreation = (code) => {
    setSelectedCoursesForBatch(p => p.includes(code) ? p.filter(c => c !== code) : [...p, code]);
  };

  const toggleCourseInUpdate = (code) => {
    setNewCoursesToAssign(p => p.includes(code) ? p.filter(c => c !== code) : [...p, code]);
  };

  if (loading) return <div className="loading-container">Initializing Management Console...</div>;

  return (
    <div className="admin-manage-viewport">
      <div className="manage-header-section">
        <h1>Batch & Course Orchestration</h1>
        <p>Command center for cohort lifecycle and curriculum distribution.</p>
      </div>

      <div className="manage-content-layout">
        {/* Creation Sidebar */}
        <div className="creation-sidebar">
          <div className="scroll-container">
            <div className="creation-card">
              <div className="creation-card-header">
                <Layers size={18} />
                <h3>New Cohort</h3>
              </div>
              <form onSubmit={handleCreateBatch}>
                <div className="form-item">
                  <label>Cohort Identifier</label>
                  <input type="text" className="std-input font-mono" value={newBatchName} onChange={e => setNewBatchName(e.target.value)} required />
                </div>
                <div className="form-item">
                  <label>Brief Description</label>
                  <textarea className="std-input" value={newBatchDesc} onChange={e => setNewBatchDesc(e.target.value)} rows="2" />
                </div>
                <div className="form-item">
                  <label>Assign Courses</label>
                  <div className="selection-pills">
                    {courses.map(c => (
                      <button 
                        key={c._id} 
                        type="button" 
                        className={`selection-pill ${selectedCoursesForBatch.includes(c.code) ? 'active' : ''}`}
                        onClick={() => toggleCourseInCreation(c.code)}
                      >
                        {c.code}
                      </button>
                    ))}
                  </div>
                </div>
                <Button type="submit" variant="primary" className="w-full mt-4">Create Batch</Button>
              </form>
            </div>

            <div className="creation-card mt-6">
              <div className="creation-card-header">
                <BookOpen size={18} />
                <h3>New Global Course</h3>
              </div>
              <form onSubmit={handleCreateCourse}>
                <div className="form-item">
                  <label>Name</label>
                  <input type="text" className="std-input" value={newCourseName} onChange={e => setNewCourseName(e.target.value)} required />
                </div>
                <div className="form-item">
                  <label>Code</label>
                  <input type="text" className="std-input font-mono" value={newCourseCode} onChange={e => setNewCourseCode(e.target.value)} required placeholder="e.g. JAVA" />
                </div>
                <Button type="submit" variant="primary" className="w-full mt-4">Register Course</Button>
              </form>
            </div>
          </div>
        </div>

        {/* Main List Area */}
        <div className="main-list-area">
          <div className="list-card-wrapper">
            <div className="list-header">
              <div className="flex items-center gap-3">
                <BarChart2 size={20} className="text-primary" />
                <h3>Active Batches</h3>
                <span className="count-pill">{batches.length}</span>
              </div>
            </div>
            
            <div className="batch-scroller">
              <div className="batch-item-grid">
                {batches.map(batch => (
                  <div 
                    key={batch._id} 
                    className={`batch-data-card ${selectedBatchDetails?._id === batch._id ? 'active' : ''}`}
                    onClick={() => setSelectedBatchDetails(batch)}
                  >
                    <div className="card-top">
                      <span className="batch-name">{batch.name}</span>
                      <div className="stat-badge">
                        <Users size={14} />
                        <span>{getEnrolledInBatch(batch.name)}</span>
                      </div>
                    </div>
                    <p className="card-desc">{batch.description || 'N/A'}</p>
                    <div className="card-footer">
                      <div className="mini-pills">
                        {(batch.courses || []).slice(0, 3).map(c => <span key={c} className="mini-pill">{c}</span>)}
                        {batch.courses?.length > 3 && <span className="more-tag">+{batch.courses.length - 3}</span>}
                      </div>
                      <ChevronRight size={16} className="arrow-icon" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide-out Panel */}
      <AnimatePresence>
        {selectedBatchDetails && (
          <motion.div 
            className="panel-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedBatchDetails(null)}
          >
            <motion.div 
              className="side-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="panel-head">
                <div className="flex items-center gap-4">
                  <div className="batch-icon-large"><Layers size={28} /></div>
                  <div>
                    <h2>{selectedBatchDetails.name}</h2>
                    <p>{selectedBatchDetails.description || 'Batch Details'}</p>
                  </div>
                </div>
                <button className="panel-close-btn" onClick={() => setSelectedBatchDetails(null)}><X size={24} /></button>
              </div>

              <div className="panel-body">
                <div className="panel-scroll">
                  {/* Curriculum Section */}
                  <div className="panel-section">
                    <div className="section-head">
                      <h4>Course Curriculum</h4>
                    </div>
                    
                    <div className="curriculum-organizer">
                      <div className="organizer-subgroup">
                        <label className="subgroup-label">Assigned Courses</label>
                        <div className="assigned-list">
                          {(selectedBatchDetails.courses || []).map(code => (
                            <div key={code} className="assigned-item">
                              <Check size={14} className="text-success" />
                              <span>{courses.find(c => c.code === code)?.name || code}</span>
                              <span className="code-tag">{code}</span>
                            </div>
                          ))}
                          {(!selectedBatchDetails.courses || selectedBatchDetails.courses.length === 0) && (
                            <div className="empty-text">No courses assigned yet.</div>
                          )}
                        </div>
                      </div>

                      <div className="organizer-subgroup mt-6">
                        <label className="subgroup-label">Available to Assign</label>
                        <div className="available-grid">
                          {courses
                            .filter(c => !(selectedBatchDetails.courses || []).includes(c.code))
                            .map(course => (
                              <button 
                                key={course._id}
                                className={`available-item ${newCoursesToAssign.includes(course.code) ? 'selected' : ''}`}
                                onClick={() => toggleCourseInUpdate(course.code)}
                              >
                                <span className="item-code">{course.code}</span>
                                <span className="item-name">{course.name}</span>
                                <div className={`select-dot ${newCoursesToAssign.includes(course.code) ? 'active' : ''}`}></div>
                              </button>
                            ))}
                          {courses.filter(c => !(selectedBatchDetails.courses || []).includes(c.code)).length === 0 && (
                            <div className="empty-text">All available courses are assigned.</div>
                          )}
                        </div>
                      </div>
                    </div>

                    {newCoursesToAssign.length > 0 && (
                      <Button 
                        variant="primary"
                        className="w-full mt-4"
                        onClick={handleUpdateBatchCourses}
                        loading={updatingBatch}
                      >
                        {updatingBatch ? 'Processing...' : `Assign ${newCoursesToAssign.length} New Course(s)`}
                      </Button>
                    )}
                  </div>

                  {/* Enrollment Section */}
                  <div className="panel-section mt-8">
                    <div className="section-head">
                      <h4>Enrolled Students</h4>
                      <span className="badge-light">{getEnrolledInBatch(selectedBatchDetails.name)} Total</span>
                    </div>
                    <div className="student-list-container">
                      {getStudentsInBatch(selectedBatchDetails.name).map(s => (
                        <div key={s._id} className="student-row">
                          <div className="student-initials">{s.name.charAt(0)}</div>
                          <div className="student-info">
                            <div className="name">{s.name}</div>
                            <div className="email">{s.email}</div>
                          </div>
                          <div className="course-tag">{s.course || 'N/A'}</div>
                        </div>
                      ))}
                      {getEnrolledInBatch(selectedBatchDetails.name) === 0 && (
                        <div className="empty-enrollment">No students assigned to this batch.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminManage;
