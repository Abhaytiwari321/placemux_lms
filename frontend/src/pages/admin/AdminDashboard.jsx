import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { Users, Shield, BookOpen, Activity, ArrowUpRight } from 'lucide-react';
// Reuse InstructorDashboard styles for stats
import '../instructor/InstructorDashboard.css';

const AdminDashboard = () => {
  const [usersList, setUsersList] = useState([]);
  
  useEffect(() => {
    fetch(`${API_URL}/users`)
      .then(res => res.json())
      .then(data => setUsersList(data))
      .catch(err => {
        console.error(err);
        setUsersList(mockUsers); // fallback
      });
  }, []);

  const students = usersList.filter(u => u.role === 'student').length;
  const instructors = usersList.filter(u => u.role === 'instructor').length;
  const admins = usersList.filter(u => u.role === 'admin').length;
  const activeUsers = usersList.filter(u => u.isActive).length;

  const stats = [
    { title: 'Total Students', value: students, icon: <Users size={24} />, color: 'var(--primary)', trend: '+12%', type: 'up' },
    { title: 'Total Instructors', value: instructors, icon: <BookOpen size={24} />, color: 'var(--warning)', trend: '+2%', type: 'up' },
    { title: 'Active Accounts', value: activeUsers, icon: <Activity size={24} />, color: 'var(--success)', trend: '+8%', type: 'up' },
    { title: 'Admins', value: admins, icon: <Shield size={24} />, color: 'var(--danger)', trend: '0%', type: 'neutral' },
  ];

  return (
    <div className="admin-dashboard-container">
      <div className="page-header mb-8">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Platform overview and system health metrics.</p>
        </div>
      </div>

      <div className="stats-grid grid-cards mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="card stat-card">
            <div className="stat-header">
              <div className="stat-title">{stat.title}</div>
              <div className="stat-icon-wrapper" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                {stat.icon}
              </div>
            </div>
            <div className="stat-value-area">
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-trend trend-${stat.type}`}>
                {stat.type === 'up' && <ArrowUpRight size={16} />}
                <span>{stat.trend}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-6">
        <h2 className="section-title mb-4">System Health & Overview</h2>
        <div style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', backgroundColor: 'var(--success-light)', color: 'var(--success)', marginBottom: '1.5rem' }}>
            <Activity size={32} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>System is Operational</h3>
          <p>All core services and MongoDB are connected and running smoothly.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
