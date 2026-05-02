import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Bell, ChevronRight, X, ChevronLeft, ArrowRight, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionMode, setSubmissionMode] = useState(false);
  const [githubLink, setGithubLink] = useState('');
  const [liveLink, setLiveLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dbAssignments, setDbAssignments] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/assignments')
      .then(res => res.json())
      .then(data => setDbAssignments(data))
      .catch(err => console.error("Error fetching assignments:", err));
  }, []);

  const notifications = [
    { id: 1, type: 'assignment', title: 'New assignment uploaded: React Fundamentals', time: '2 hours ago', unread: true },
    { id: 2, type: 'grade', title: 'Your grade for "CSS Layouts" is available', time: '1 day ago', unread: false },
    { id: 3, type: 'system', title: 'Live class starting in 15 mins', time: '2 days ago', unread: false },
  ];

  // Calendar logic
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const padding = Array.from({ length: firstDay }, (_, i) => i);

  const assignmentsEndingThisMonth = dbAssignments.filter(a => {
    if (!a.endDate) return false;
    const d = new Date(a.endDate);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const handleDateClick = (day) => {
    const clickedDate = new Date(year, month, day);
    const assignment = assignmentsEndingThisMonth.find(a => {
      const d = new Date(a.endDate);
      return d.getDate() === day;
    });
    
    if (assignment) {
      setSelectedAssignment(assignment);
    }
  };

  const nextMonth = () => {
    setSelectedDate(new Date(year, month + 1, 1));
  };

  const prevMonth = () => {
    setSelectedDate(new Date(year, month - 1, 1));
  };

  const closeAssignmentModal = () => {
    setSelectedAssignment(null);
    setSubmissionMode(false);
    setGithubLink('');
    setLiveLink('');
  };

  const handleMockSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Mock a submission delay
    setTimeout(() => {
      setIsSubmitting(false);
      closeAssignmentModal();
      // Use native alert or toast for mock success
      alert("✅ Assignment submitted successfully!");
    }, 1200);
  };

  return (
    <motion.div 
      className="student-dashboard-layout"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Welcome Section */}
      <div className="page-header mb-8 flex-col sm:flex-row" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
        <div>
          <h1 className="page-title">Welcome back, {user?.name.split(' ')[0]}!</h1>
          <p className="page-subtitle">You have {assignmentsEndingThisMonth.length} upcoming deadlines this month. Keep it up!</p>
        </div>
        
        {/* Progress Tracker Widget */}
        <div className="card" style={{padding: '1rem', minWidth: '280px', marginTop: '1rem'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center'}}>
            <span style={{fontSize: '13px', fontWeight: 600, color: 'var(--text-main)'}}>Course Completion</span>
            <span style={{fontSize: '13px', fontWeight: 700, color: 'var(--primary)'}}>75%</span>
          </div>
          <div style={{height: '8px', width: '100%', backgroundColor: 'var(--bg-hover)', borderRadius: '4px', overflow: 'hidden'}}>
            <motion.div 
              style={{height: '100%', backgroundColor: 'var(--primary)', borderRadius: '4px'}}
              initial={{ width: 0 }}
              animate={{ width: '75%' }}
              transition={{ duration: 1, delay: 0.2 }}
            ></motion.div>
          </div>
          <p style={{fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px'}}>
            <TrendingUp size={14} className="text-success" /> 5% ahead of schedule
          </p>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Main Feed Column */}
        <motion.div 
          className="main-column"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="card notifications-card mb-8">
            <div className="card-header-flex mb-4">
              <h2 className="section-title m-0"><Bell size={18} className="mr-2" style={{marginRight: '8px'}} /> Recent Notifications</h2>
              <button className="btn btn-ghost" onClick={() => alert("All notifications marked as read!")}>Mark all read</button>
            </div>
            
            <div className="notification-feed">
              {notifications.map(notif => (
                <div key={notif.id} className={`notif-feed-card ${notif.unread ? 'unread' : ''}`}>
                  <div className={`notif-icon-wrapper ${notif.type}`}>
                    {notif.type === 'assignment' && <CalendarIcon size={16} />}
                    {notif.type === 'grade' && <div className="text-success" style={{fontWeight: 600}}>A+</div>}
                    {notif.type === 'system' && <Bell size={16} />}
                  </div>
                  <div className="notif-feed-content">
                    <h4 className="notif-feed-title">{notif.title}</h4>
                    <span className="notif-feed-time">{notif.time}</span>
                  </div>
                  {notif.unread && <div className="notif-unread-dot"></div>}
                </div>
              ))}
            </div>
          </div>

          <div className="card upcoming-deadlines">
            <h2 className="section-title mb-4">Upcoming Deadlines</h2>
            <div className="deadlines-list">
              {assignmentsEndingThisMonth.slice(0, 3).map((assignment, i) => (
                <div key={i} className="deadline-item">
                  <div className="deadline-date-box">
                    <span className="deadline-month">{new Date(assignment.endDate).toLocaleString('default', { month: 'short' })}</span>
                    <span className="deadline-day">{new Date(assignment.endDate).getDate()}</span>
                  </div>
                  <div className="deadline-info">
                    <h4>{assignment.title}</h4>
                    <p>Assignment</p>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => setSelectedAssignment(assignment)}>
                    View
                  </button>
                </div>
              ))}
              {assignmentsEndingThisMonth.length === 0 && (
                <div className="empty-state-mini">
                  <p>No upcoming deadlines this month. Relax!</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Sidebar Column */}
        <motion.div 
          className="side-column"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <div className="card modern-calendar">
            <div className="calendar-header">
              <button className="calendar-nav-btn" onClick={prevMonth}><ChevronLeft size={18} /></button>
              <span className="calendar-month-year">
                {selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </span>
              <button className="calendar-nav-btn" onClick={nextMonth}><ChevronRight size={18} /></button>
            </div>
            
            <div className="calendar-body">
              <div className="calendar-weekdays">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                  <div key={i} className="weekday">{day}</div>
                ))}
              </div>
              
              <div className="calendar-days">
                {padding.map((_, i) => <div key={`pad-${i}`} className="day-cell empty"></div>)}
                
                {days.map(day => {
                  const hasAssignment = assignmentsEndingThisMonth.some(a => new Date(a.endDate).getDate() === day);
                  const isToday = day === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
                  
                  return (
                    <div 
                      key={day} 
                      className={`day-cell ${hasAssignment ? 'has-event' : ''} ${isToday ? 'today' : ''}`}
                      onClick={() => handleDateClick(day)}
                    >
                      <span>{day}</span>
                      {hasAssignment && <div className="event-indicator"></div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Assignment Modal */}
      {selectedAssignment && (
        <div className="modal-overlay" onClick={closeAssignmentModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{submissionMode ? 'Submit Assignment' : 'Assignment Details'}</h2>
              <button className="modal-close" onClick={closeAssignmentModal}>
                <X size={24} />
              </button>
            </div>
            
            {!submissionMode ? (
              <>
                <div className="modal-body">
                  <div className="badge badge-warning mb-4">Deadline: {new Date(selectedAssignment.endDate).toLocaleDateString()}</div>
                  <h3 className="text-lg font-semibold text-main mb-4">{selectedAssignment.title}</h3>
                  <div className="quill-content-display mb-4" dangerouslySetInnerHTML={{ __html: selectedAssignment.description }}></div>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-outline" onClick={closeAssignmentModal}>Close</button>
                  <button className="btn btn-primary" onClick={() => setSubmissionMode(true)}>
                    Start Assignment <ArrowRight size={16} style={{marginLeft: '4px'}} />
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleMockSubmit}>
                <div className="modal-body">
                  <h3 className="text-lg font-semibold text-main mb-4">{selectedAssignment.title}</h3>
                  <div className="input-group">
                    <label className="input-label">GitHub Repository Link *</label>
                    <input 
                      type="url" 
                      className="input-field" 
                      required 
                      placeholder="https://github.com/username/repo"
                      value={githubLink}
                      onChange={e => setGithubLink(e.target.value)}
                    />
                  </div>
                  <div className="input-group mt-4">
                    <label className="input-label">Live Deployment Link (Optional)</label>
                    <input 
                      type="url" 
                      className="input-field" 
                      placeholder="https://my-app.vercel.app"
                      value={liveLink}
                      onChange={e => setLiveLink(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline" onClick={() => setSubmissionMode(false)} disabled={isSubmitting}>Back</button>
                  <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit Work'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StudentDashboard;
