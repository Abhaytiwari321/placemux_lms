import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, PlayCircle, FileText, Link as LinkIcon, Filter, ArrowRight, Video } from 'lucide-react';
import './StudentLearn.css';

const StudentLearn = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dbAssignments, setDbAssignments] = useState([]);
  const [dbLectures, setDbLectures] = useState([]);
  const [dbResources, setDbResources] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/assignments')
      .then(res => res.json())
      .then(data => setDbAssignments(data))
      .catch(err => console.error("Error fetching assignments:", err));

    fetch('http://localhost:5000/api/lectures')
      .then(res => res.json())
      .then(data => setDbLectures(data))
      .catch(err => console.error("Error fetching lectures:", err));

    fetch('http://localhost:5000/api/resources')
      .then(res => res.json())
      .then(data => setDbResources(data))
      .catch(err => console.error("Error fetching resources:", err));
  }, []);

  // Combine and sort all content by date (newest first)
  const allContent = [
    ...dbAssignments.map(a => ({ ...a, type: 'assignment', date: a.startDate, tags: ['Required', 'Graded'] })),
    ...dbLectures.map(l => ({ ...l, type: 'lecture', date: l.createdAt, tags: ['Video', 'Lecture'] })),
    ...dbResources.map(r => ({ ...r, type: 'resource', date: r.createdAt, tags: ['Reading', 'Material'] }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const filteredContent = allContent.filter(item => {
    // Filter by tab
    if (activeTab !== 'all' && item.type !== activeTab) return false;

    // Filter by search
    if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;

    return true;
  });

  const getIconForType = (type) => {
    switch (type) {
      case 'lecture': return <Video size={24} />;
      case 'assignment': return <FileText size={24} />;
      case 'resource': return <LinkIcon size={24} />;
      default: return <FileText size={24} />;
    }
  };

  return (
    <div className="learn-container">
      <div className="learn-controls-wrapper mb-6">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
        <button className="btn btn-outline filter-btn" onClick={() => alert("Advanced filtering options coming soon.")}>
          <Filter size={18} />
          <span>Filters</span>
        </button>
      </div>

      <div className="filter-chips mb-8">
        <button
          className={`chip ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Content
        </button>
        <button
          className={`chip ${activeTab === 'lecture' ? 'active' : ''}`}
          onClick={() => setActiveTab('lecture')}
        >
          Lectures
        </button>
        <button
          className={`chip ${activeTab === 'assignment' ? 'active' : ''}`}
          onClick={() => setActiveTab('assignment')}
        >
          Assignments
        </button>
        <button
          className={`chip ${activeTab === 'resource' ? 'active' : ''}`}
          onClick={() => setActiveTab('resource')}
        >
          Resources
        </button>
      </div>

      <div className="content-list">
        {filteredContent.length === 0 ? (
          <div className="empty-state-modern">
            <div className="empty-icon-wrap"><Search size={32} /></div>
            <h3>No content found</h3>
            <p>We couldn't find anything matching your search criteria.</p>
            <button className="btn btn-primary mt-4" onClick={() => { setSearchQuery(''); setActiveTab('all'); }}>Clear Filters</button>
          </div>
        ) : (
          filteredContent.map((item, idx) => (
            <div key={`${item.type}-${idx}`} className="horizontal-content-card">
              <div className={`card-thumbnail ${item.type}`}>
                {getIconForType(item.type)}
              </div>

              <div className="card-main-info">
                <div className="card-tags-row">
                  <span className={`badge ${item.type === 'lecture' ? 'badge-primary' : item.type === 'assignment' ? 'badge-warning' : 'badge-success'}`}>
                    {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                  </span>
                  <span className="card-date">{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>

                <h3 className="card-item-title">{item.title}</h3>
                <div
                  className="card-item-desc"
                  dangerouslySetInnerHTML={{ __html: item.description.substring(0, 120) + (item.description.length > 120 ? '...' : '') }}
                ></div>

                <div className="card-mini-tags">
                  {item.tags.map(tag => (
                    <span key={tag} className="mini-tag">{tag}</span>
                  ))}
                </div>
              </div>

              <div className="card-action-area">
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    if (item.type === 'assignment') {
                      navigate(`/student/assignments/${item._id}`, { state: { assignment: item } });
                    } else if (item.type === 'lecture') {
                      alert(`Watching lecture: ${item.title}`);
                    } else {
                      window.open(item.url || '#', '_blank');
                    }
                  }}
                >
                  {item.type === 'lecture' ? 'Watch' : item.type === 'assignment' ? 'View Task' : 'Open Link'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentLearn;
