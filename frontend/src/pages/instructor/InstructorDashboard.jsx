import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Plus, Video, FileText, Link as LinkIcon, Users, 
  CheckCircle, ChevronDown, ChevronRight, TrendingUp, 
  TrendingDown, UploadCloud, ArrowRight, BarChart2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import './InstructorDashboard.css';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);
  const [studentsCount, setStudentsCount] = useState(0);

  useEffect(() => {
    // Fetch students count
    fetch(`${API_URL}/users?role=student`)
      .then(res => res.json())
      .then(data => setStudentsCount(data.length))
      .catch(err => console.error(err));

    // Fetch batches
    fetch(`${API_URL}/batches`)
      .then(res => res.json())
      .then(data => setBatches(data))
      .catch(err => console.error(err));
  }, []);

  const analyticsData = [
    { name: 'Batch 1', submitted: 45, late: 5 },
    { name: 'Batch 2', submitted: 38, late: 12 },
    { name: 'Batch 3', submitted: 55, late: 2 },
    { name: 'Batch 4', submitted: 40, late: 8 },
  ];

  const stats = [
    { title: 'Total Students', value: studentsCount, icon: <Users size={24} />, color: 'var(--primary)', trend: '+12%', isPositive: true },
    { title: 'Active Assignments', value: '8', icon: <FileText size={24} />, color: 'var(--warning)', trend: '+2', isPositive: true },
    { title: 'Submissions to Review', value: '12', icon: <CheckCircle size={24} />, color: 'var(--danger)', trend: '-5', isPositive: false },
  ];

  // Removing the generic quickActions array since we'll build custom cards for each.

  const recentSubmissions = [
    { id: 1, name: 'John Student', avatar: 'J', assignment: 'React Fundamentals Project', time: '2 hours ago', status: 'Pending' },
    { id: 2, name: 'Alice Doe', avatar: 'A', assignment: 'Advanced CSS Layouts', time: '5 hours ago', status: 'Reviewed' },
    { id: 3, name: 'Mike Smith', avatar: 'M', assignment: 'Node.js API Development', time: '1 day ago', status: 'Pending' },
  ];



  return (
    <motion.div 
      className="instructor-dashboard"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >


      <div className="stats-grid grid-cards mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="card stat-card">
            <div className="stat-card-header">
              <div className="stat-icon-wrapper" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                {stat.icon}
              </div>
              <div className={`stat-trend ${stat.isPositive ? 'positive' : 'negative'}`}>
                {stat.isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                <span>{stat.trend}</span>
              </div>
            </div>
            <div className="stat-details">
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-title">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-8" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Analytics Chart */}
        <div className="card">
          <div className="card-header-flex mb-4">
            <h2 className="section-title m-0"><BarChart2 size={18} className="mr-2" style={{marginRight: '8px', verticalAlign: 'middle'}}/> Submission Analytics</h2>
            <button className="btn btn-ghost btn-sm">This Week</button>
          </div>
          <div style={{ width: '100%', height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                  itemStyle={{ color: 'var(--text-main)', fontSize: '13px' }}
                />
                <Bar dataKey="submitted" stackId="a" fill="var(--success)" radius={[0, 0, 4, 4]} name="On Time" />
                <Bar dataKey="late" stackId="a" fill="var(--warning)" radius={[4, 4, 0, 0]} name="Late" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions Restored */}
        <div className="card">
          <h2 className="section-title mb-4">Quick Actions</h2>
          <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
            <button className="btn btn-outline" style={{justifyContent: 'flex-start', padding: '1rem', borderStyle: 'dashed'}} onClick={() => navigate('/instructor/assignments/create')}>
              <div style={{backgroundColor: 'var(--primary-50)', padding: '0.5rem', borderRadius: '8px', marginRight: '1rem'}}>
                <FileText size={20} color="var(--primary)" />
              </div>
              <div style={{textAlign: 'left'}}>
                <div style={{fontWeight: 600, color: 'var(--text-main)', fontSize: '14px'}}>Create New Assignment</div>
                <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>Upload videos and set deadlines</div>
              </div>
            </button>
            
            <button className="btn btn-outline" style={{justifyContent: 'flex-start', padding: '1rem', borderStyle: 'dashed'}} onClick={() => navigate('/instructor/lectures/create')}>
              <div style={{backgroundColor: 'var(--warning-light)', padding: '0.5rem', borderRadius: '8px', marginRight: '1rem'}}>
                <Video size={20} color="var(--warning)" />
              </div>
              <div style={{textAlign: 'left'}}>
                <div style={{fontWeight: 600, color: 'var(--text-main)', fontSize: '14px'}}>Create New Lecture</div>
                <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>Videos, links, and scheduled content</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="card recent-activity">
        <div className="card-header-flex mb-4">
          <h2 className="section-title m-0">Recent Submissions</h2>
          <button className="btn btn-ghost" onClick={() => alert("Viewing all submissions...")}>View All</button>
        </div>
        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Assignment</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentSubmissions.map(sub => (
                <tr key={sub.id}>
                  <td>
                    <div className="table-user">
                      <div className="table-avatar">{sub.avatar}</div>
                      <span>{sub.name}</span>
                    </div>
                  </td>
                  <td><span className="font-medium text-main">{sub.assignment}</span></td>
                  <td>{sub.time}</td>
                  <td>
                    <span className={`badge ${sub.status === 'Reviewed' ? 'badge-success' : 'badge-warning'}`}>
                      {sub.status}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => alert(`Reviewing submission by ${sub.name}...`)}>
                      Review <ArrowRight size={14} style={{marginLeft: '4px'}} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>


    </motion.div>
  );
};

export default InstructorDashboard;
