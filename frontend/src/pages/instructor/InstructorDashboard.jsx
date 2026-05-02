import { useState, useEffect } from 'react';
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
  const [activeModal, setActiveModal] = useState(null); // 'assignment', 'lecture', 'resource'
  const [selectedBatch, setSelectedBatch] = useState('');
  const [expandedSections, setExpandedSections] = useState({ links: false, attachments: false });
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateError, setDateError] = useState('');
  const [title, setTitle] = useState('');
  const [githubLink, setGithubLink] = useState('');
  const [liveLink, setLiveLink] = useState('');
  const [otherLink, setOtherLink] = useState('');
  const [requireGithub, setRequireGithub] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [batches, setBatches] = useState([]);
  const [studentsCount, setStudentsCount] = useState(0);

  useEffect(() => {
    // Fetch students count
    fetch('http://localhost:5000/api/users?role=student')
      .then(res => res.json())
      .then(data => setStudentsCount(data.length))
      .catch(err => console.error(err));

    // Fetch batches
    fetch('http://localhost:5000/api/batches')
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
  
  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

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

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!description || description === '<p><br></p>') {
      alert('Description is required!');
      return;
    }
    setDateError('');

    try {
      if (activeModal === 'assignment') {
        if (new Date(endDate) <= new Date(startDate)) {
          setDateError('Invalid Date: End Date must be after Start Date.');
          return;
        }

        let uploadedVideoUrl = '';
        if (videoFile) {
          setUploadingVideo(true);
          const formData = new FormData();
          formData.append('video', videoFile);
          
          const uploadRes = await fetch('http://localhost:5000/api/upload/video', {
            method: 'POST',
            body: formData,
          });
          
          if (!uploadRes.ok) {
            setUploadingVideo(false);
            throw new Error('Failed to upload video to Cloudinary');
          }
          
          const uploadData = await uploadRes.json();
          uploadedVideoUrl = uploadData.url;
          setUploadingVideo(false);
        }

        const response = await fetch('http://localhost:5000/api/assignments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, description, batch: selectedBatch, startDate, endDate, githubLink, liveLink, otherLink, requireGithub, videoUrl: uploadedVideoUrl })
        });
        if (!response.ok) throw new Error('Failed to create assignment');
      }

      alert(`Successfully published ${activeModal} to batch ${selectedBatch}!`);
      setActiveModal(null);
      setTitle('');
      setDescription('');
      setStartDate('');
      setEndDate('');
      setGithubLink('');
      setLiveLink('');
      setOtherLink('');
      setRequireGithub(false);
      setVideoFile(null);
    } catch (err) {
      alert('Error connecting to backend: ' + err.message);
    }
  };

  return (
    <motion.div 
      className="instructor-dashboard"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name.split(' ')[0]}</h1>
          <p className="page-subtitle">Here's what's happening in your batches today.</p>
        </div>
      </div>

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
            <button className="btn btn-outline" style={{justifyContent: 'flex-start', padding: '1rem', borderStyle: 'dashed'}} onClick={() => setActiveModal('assignment')}>
              <div style={{backgroundColor: 'var(--primary-50)', padding: '0.5rem', borderRadius: '8px', marginRight: '1rem'}}>
                <FileText size={20} color="var(--primary)" />
              </div>
              <div style={{textAlign: 'left'}}>
                <div style={{fontWeight: 600, color: 'var(--text-main)', fontSize: '14px'}}>Create New Assignment</div>
                <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>Upload videos and set deadlines</div>
              </div>
            </button>
            
            <button className="btn btn-outline" style={{justifyContent: 'flex-start', padding: '1rem', borderStyle: 'dashed'}} onClick={() => alert('Opening feedback system...')}>
              <div style={{backgroundColor: 'var(--warning-light)', padding: '0.5rem', borderRadius: '8px', marginRight: '1rem'}}>
                <CheckCircle size={20} color="var(--warning)" />
              </div>
              <div style={{textAlign: 'left'}}>
                <div style={{fontWeight: 600, color: 'var(--text-main)', fontSize: '14px'}}>Grade Pending Submissions</div>
                <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>12 submissions require your feedback</div>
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

      {/* Publish Modals */}
      {activeModal && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New {activeModal.charAt(0).toUpperCase() + activeModal.slice(1)}</h2>
              <button className="modal-close" onClick={() => setActiveModal(null)}>
                <ChevronDown size={24} />
              </button>
            </div>
            
            <form onSubmit={handlePublish}>
              <div className="modal-body">
                <div className="input-group">
                  <label className="input-label">Select Batch *</label>
                  <select 
                    className="input-field" 
                    required 
                    value={selectedBatch} 
                    onChange={e => setSelectedBatch(e.target.value)}
                  >
                    <option value="">-- Choose Batch --</option>
                    {batches.map(b => <option key={b._id} value={b.name}>{b.name}</option>)}
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Title *</label>
                  <input type="text" className="input-field" required placeholder="E.g., React Context API Project" value={title} onChange={e => setTitle(e.target.value)} />
                </div>

                <div className="input-group">
                  <label className="input-label">Description *</label>
                  <textarea 
                    className="input-field" 
                    rows="5" 
                    required 
                    placeholder="Enter details..." 
                    value={description} 
                    onChange={e => setDescription(e.target.value)} 
                    style={{ resize: 'vertical' }}
                  />
                </div>

                {activeModal === 'assignment' && (
                  <>
                    <div className="grid-2 mt-4">
                      <div className="input-group">
                        <label className="input-label">Start Date *</label>
                        <input type="date" className="input-field" required value={startDate} onChange={e => {setStartDate(e.target.value); setDateError('');}} />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Due Date *</label>
                        <input type="date" className="input-field" required value={endDate} onChange={e => {setEndDate(e.target.value); setDateError('');}} />
                      </div>
                    </div>
                    {dateError && <div className="error-text mb-2">{dateError}</div>}

                    <div className="form-section mt-4">
                      <button type="button" className="form-section-header" onClick={() => toggleSection('links')}>
                        <span>Submission Links</span>
                        {expandedSections.links ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      </button>
                      {expandedSections.links && (
                        <div className="form-section-content">
                          <div className="input-group">
                            <label className="input-label">GitHub Repository Link</label>
                            <input type="url" className="input-field" placeholder="https://github.com/..." value={githubLink} onChange={e => setGithubLink(e.target.value)} />
                          </div>
                          <div className="input-group">
                            <label className="input-label">Live Demo Link</label>
                            <input type="url" className="input-field" placeholder="https://..." value={liveLink} onChange={e => setLiveLink(e.target.value)} />
                          </div>
                          <div className="checkbox-group">
                            <input type="checkbox" id="req-git" checked={requireGithub} onChange={e => setRequireGithub(e.target.checked)} /> 
                            <label htmlFor="req-git">Require GitHub repository submission</label>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="form-section mt-4">
                      <button type="button" className="form-section-header" onClick={() => toggleSection('attachments')}>
                        <span>Video Lesson (Cloudinary)</span>
                        {expandedSections.attachments ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      </button>
                      {expandedSections.attachments && (
                        <div className="form-section-content">
                          <div className="file-upload-zone">
                            <UploadCloud size={32} className="upload-icon" />
                            <p className="upload-title">Click to select video</p>
                            <p className="upload-subtitle">{videoFile ? videoFile.name : 'MP4, MOV, AVI up to 100MB'}</p>
                            <input 
                              type="file" 
                              className="file-input-hidden" 
                              accept="video/*" 
                              onChange={(e) => setVideoFile(e.target.files[0])}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setActiveModal(null)} disabled={uploadingVideo}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={uploadingVideo}>
                  {uploadingVideo ? 'Uploading Video...' : 'Publish Content'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default InstructorDashboard;
