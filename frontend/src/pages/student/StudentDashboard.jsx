import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar as CalendarIcon, Bell, ChevronRight, ChevronLeft, ArrowRight, TrendingUp, ExternalLink, Bug, MessageSquare, HelpCircle, Link as LinkIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dbAssignments, setDbAssignments] = useState([]);
  const [dbGroupTasks, setDbGroupTasks] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignRes, groupRes] = await Promise.all([
          apiFetch('/assignments'),
          apiFetch('/group-tasks')
        ]);
        const assignJson = await assignRes.json();
        const groupJson = await groupRes.json();
        setDbAssignments(assignJson.data || []);
        setDbGroupTasks(groupJson.data || []);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      }
    };
    fetchData();
  }, []);

  const importantLinks = [
    { id: 1, title: 'Report a Bug', icon: <Bug size={18} />, url: 'https://docs.google.com/forms/d/e/1FAIpQLSeqsy79tsfAHampZuWQx1cCRiJCzULw0z4SzJ_D_kpS5wGt4A/viewform?usp=publish-editor', color: '#ef4444' },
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

  // Unified deadlines
  const allDeadlines = [
    ...dbAssignments.map(a => ({ ...a, type: 'assignment', deadline: a.endDate })),
    ...dbGroupTasks.map(gt => ({ ...gt, type: 'group-task', deadline: gt.endDate }))
  ];

  const deadlinesThisMonth = allDeadlines.filter(item => {
    if (!item.deadline) return false;
    const d = new Date(item.deadline);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const [selectedDayDeadlines, setSelectedDayDeadlines] = useState([]);

  const handleDateClick = (day) => {
    const deadlines = deadlinesThisMonth.filter(item => {
      const d = new Date(item.deadline);
      return d.getDate() === day;
    });

    setSelectedDayDeadlines(deadlines);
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
              {deadlinesThisMonth.slice(0, 5).sort((a,b) => new Date(a.deadline) - new Date(b.deadline)).map((item, i) => (
                <div key={i} className="deadline-item">
                  <div className="deadline-date-box">
                    <span className="deadline-month">{new Date(item.deadline).toLocaleString('default', { month: 'short' })}</span>
                    <span className="deadline-day">{new Date(item.deadline).getDate()}</span>
                  </div>
                  <div className="deadline-info">
                    <h4>{item.title}</h4>
                    <p style={{ 
                      color: item.type === 'assignment' ? '#f59e0b' : '#10b981',
                      fontWeight: 700,
                      fontSize: '11px',
                      textTransform: 'uppercase'
                    }}>{item.type.replace('-', ' ')}</p>
                  </div>
                  <button 
                    className="btn btn-outline btn-sm" 
                    onClick={() => navigate(item.type === 'assignment' ? `/student/assignments/${item._id}` : `/student/group-tasks/${item._id}`, { state: item.type === 'assignment' ? { assignment: item } : {} })}
                  >
                    View
                  </button>
                </div>
              ))}
              {deadlinesThisMonth.length === 0 && (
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
                  const hasEvent = deadlinesThisMonth.some(item => new Date(item.deadline).getDate() === day);
                  const isToday = day === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
                  const dayDeadlines = deadlinesThisMonth.filter(item => new Date(item.deadline).getDate() === day);
                  const hasGroupTask = dayDeadlines.some(d => d.type === 'group-task');

                  return (
                    <div
                      key={day}
                      className={`day-cell ${hasEvent ? 'has-event' : ''} ${isToday ? 'today' : ''}`}
                      onClick={() => handleDateClick(day)}
                    >
                      <span>{day}</span>
                      {hasEvent && <div className="event-indicator" style={{ backgroundColor: hasGroupTask ? '#10b981' : 'var(--primary)' }}></div>}
                    </div>
                  );
                })}
              </div>
            </div>

            {selectedDayDeadlines.length > 0 && (
              <motion.div
                className="day-assignments-overlay"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-hover)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: 700 }}>Deadlines for this day:</h4>
                  <button onClick={() => setSelectedDayDeadlines([])} style={{ background: 'none', border: 'none', fontSize: '12px', color: 'var(--text-muted)', cursor: 'pointer' }}>Close</button>
                </div>
                {selectedDayDeadlines.map(item => (
                  <div
                    key={item._id}
                    className="day-assignment-item"
                    onClick={() => navigate(item.type === 'assignment' ? `/student/assignments/${item._id}` : `/student/group-tasks/${item._id}`, { state: item.type === 'assignment' ? { assignment: item } : {} })}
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
                    onMouseOver={(e) => e.currentTarget.style.borderColor = item.type === 'assignment' ? '#f59e0b' : '#10b981'}
                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600 }}>{item.title}</span>
                      <span style={{ fontSize: '10px', color: item.type === 'assignment' ? '#f59e0b' : '#10b981', fontWeight: 700 }}>{item.type.toUpperCase()}</span>
                    </div>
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
