import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar as CalendarIcon, Bell, ChevronRight, ChevronLeft, ArrowRight, TrendingUp, ExternalLink, Bug, MessageSquare, HelpCircle, Link as LinkIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dbAssignments, setDbAssignments] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/assignments`)
      .then(res => res.json())
      .then(data => setDbAssignments(data))
      .catch(err => console.error("Error fetching assignments:", err));
  }, []);

  const importantLinks = [
    { id: 1, title: 'Report a Bug', icon: <Bug size={18} />, url: 'https://docs.google.com/forms/d/e/1FAIpQLSeqsy79tsfAHampZuWQx1cCRiJCzULw0z4SzJ_D_kpS5wGt4A/viewform?usp=publish-editor', color: '#ef4444' },
    // { id: 2, title: 'Student Help Center', icon: <HelpCircle size={18} />, url: '#', color: 'var(--primary)' },
    // { id: 3, title: 'Community Discord', icon: <MessageSquare size={18} />, url: '#', color: '#5865F2' },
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

  const [selectedDayAssignments, setSelectedDayAssignments] = useState([]);

  const handleDateClick = (day) => {
    const assignments = assignmentsEndingThisMonth.filter(a => {
      const d = new Date(a.endDate);
      return d.getDate() === day;
    });

    setSelectedDayAssignments(assignments);
  };

  const nextMonth = () => {
    setSelectedDate(new Date(year, month + 1, 1));
  };

  const prevMonth = () => {
    setSelectedDate(new Date(year, month - 1, 1));
  };

  return (
    <motion.div
      className="student-dashboard-layout"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Welcome Section */}
      <div className="page-header mb-8 flex-col sm:flex-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Welcome back, {user?.name.split(' ')[0]}!</h1>
          <p className="page-subtitle">You have {assignmentsEndingThisMonth.length} upcoming deadlines this month. Keep it up!</p>
        </div>

        {/* Progress Tracker Widget */}
        <div className="card" style={{ padding: '1rem', minWidth: '280px', marginTop: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)' }}>Course Completion</span>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--primary)' }}>75%</span>
          </div>
          <div style={{ height: '8px', width: '100%', backgroundColor: 'var(--bg-hover)', borderRadius: '4px', overflow: 'hidden' }}>
            <motion.div
              style={{ height: '100%', backgroundColor: 'var(--primary)', borderRadius: '4px' }}
              initial={{ width: 0 }}
              animate={{ width: '75%' }}
              transition={{ duration: 1, delay: 0.2 }}
            ></motion.div>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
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
            <div className="card-header-flex mb-6">
              <h2 className="section-title m-0"><LinkIcon size={18} className="mr-2" style={{ marginRight: '8px' }} /> Important Links</h2>
              <span className="badge badge-outline">Quick Access</span>
            </div>

            <div className="important-links-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {importantLinks.map(link => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="important-link-item"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '1rem',
                    backgroundColor: 'var(--bg-hover)',
                    borderRadius: '12px',
                    textDecoration: 'none',
                    color: 'var(--text-main)',
                    border: `1px solid var(--border-color)`,
                    transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = link.color;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-color)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ color: link.color }}>{link.icon}</div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, margin: 0 }}>{link.title}</h4>
                  </div>
                  <ExternalLink size={14} color="var(--text-muted)" />
                </a>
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
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/student/assignments/${assignment._id}`, { state: { assignment } })}>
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

            {selectedDayAssignments.length > 0 && (
              <motion.div
                className="day-assignments-overlay"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-hover)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: 700 }}>Deadlines for this day:</h4>
                  <button onClick={() => setSelectedDayAssignments([])} style={{ background: 'none', border: 'none', fontSize: '12px', color: 'var(--text-muted)', cursor: 'pointer' }}>Close</button>
                </div>
                {selectedDayAssignments.map(a => (
                  <div
                    key={a._id}
                    className="day-assignment-item"
                    onClick={() => navigate(`/student/assignments/${a._id}`, { state: { assignment: a } })}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: '8px',
                      marginBottom: '6px',
                      cursor: 'pointer',
                      border: '1px solid transparent',
                      transition: '0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>{a.title}</span>
                    <ArrowRight size={14} color="var(--primary)" />
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

    </motion.div>
  );
};

export default StudentDashboard;
