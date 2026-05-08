import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, PlayCircle, FileText, Link as LinkIcon, Filter, ArrowRight, Video, Star, Target } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';
import FilterBar from '../../components/ui/FilterBar';
import './StudentLearn.css';

const StudentLearn = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const { user } = useAuth();
  const [dbAssignments, setDbAssignments] = useState([]);
  const [dbLectures, setDbLectures] = useState([]);
  const [dbResources, setDbResources] = useState([]);
  const [dbGroupTasks, setDbGroupTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignRes, lectRes, resRes, subRes, groupRes] = await Promise.all([
          apiFetch('/assignments?fields=title,description,startDate,endDate'),
          apiFetch('/lectures?fields=title,description,type,openDate,publishToAll,batches,batch'),
          apiFetch('/resources?fields=title,description,url,createdAt'),
          apiFetch(`/submissions/student/${user?.id}?fields=assignmentId,grade`),
          apiFetch('/group-tasks?fields=title,description,startDate,endDate,groupName')
        ]);

        const [assignJson, lectJson, resJson, subJson, groupJson] = await Promise.all([
          assignRes.json(),
          lectRes.json(),
          resRes.json(),
          subRes.json(),
          groupRes.json()
        ]);

        setDbAssignments(assignJson.data || []);
        setDbLectures(lectJson.data || []);
        setDbResources(resJson.data || []);
        setSubmissions(subJson.data || []);
        setDbGroupTasks(groupJson.data || []);
      } catch (err) {
        console.error("Error fetching content:", err);
      }
    };

    fetchData();
  }, [user]);

  const getSubmissionForAssignment = (assignmentId) => {
    return submissions.find(s => s.assignmentId === assignmentId);
  };

  // Combine and sort all content by date (newest first)
  const allContent = [
    ...dbAssignments.map(a => {
      const sub = getSubmissionForAssignment(a._id);
      return {
        ...a,
        type: 'assignment',
        date: a.startDate,
        submission: sub,
        tags: []
      };
    }),
    ...dbLectures
      .filter(l => l.publishToAll || (l.batches && l.batches.includes(user?.batch)))
      .map(l => ({ ...l, type: 'lecture', date: l.openDate || l.createdAt, tags: [] })),
    ...dbResources.map(r => ({ ...r, type: 'resource', date: r.createdAt, tags: ['Reading', 'Material'] })),
    ...dbGroupTasks.map(gt => ({ ...gt, type: 'group-task', date: gt.startDate, tags: ['Group', 'Collaborative'] }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const filteredContent = allContent.filter(item => {
    // Filter by tab
    if (activeTab !== 'all' && item.type !== activeTab) return false;

    // Filter by search
    if (searchQuery && !item.title?.toLowerCase().includes(searchQuery.toLowerCase())) return false;

    // Filter by date
    if (filterDate) {
      const selectedDate = new Date(filterDate).toDateString();
      const itemDate = new Date(item.date).toDateString();
      if (selectedDate !== itemDate) return false;
    }

    return true;
  });

  const getIconForType = (type) => {
    switch (type) {
      case 'lecture': return <Video size={24} />;
      case 'assignment': return <FileText size={24} />;
      case 'resource': return <LinkIcon size={24} />;
      case 'group-task': return <Target size={24} />;
      default: return <FileText size={24} />;
    }
  };

  const stripHtml = (html) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html || "";
    return tmp.textContent || tmp.innerText || "";
  };

  return (
    <div className="learn-container">

      <FilterBar 
        searchTerm={searchQuery}
        setSearchTerm={setSearchQuery}
        filterBatch={null}
        setFilterBatch={null}
        batches={[]}
        filterDate={filterDate}
        setFilterDate={setFilterDate}
        placeholder="Search lectures, assignments, etc..."
      />

      <div className="tabs-modern mb-8">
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
        <button
          className={`chip ${activeTab === 'group-task' ? 'active' : ''}`}
          onClick={() => setActiveTab('group-task')}
        >
          Group Tasks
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
                  <span className={`badge ${item.type === 'lecture' ? 'badge-primary' : item.type === 'assignment' ? 'badge-warning' : item.type === 'group-task' ? 'badge-group' : 'badge-success'}`}>
                    {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                  </span>
                  <span className="card-date">{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>

                <h3 className="card-item-title">{item.title}</h3>
                <div className="card-item-desc">
                  {stripHtml(item.description).substring(0, 120)}
                  {stripHtml(item.description).length > 120 ? '...' : ''}
                </div>

                <div className="card-mini-tags">
                  {item.tags.map(tag => (
                    <span key={tag} className="mini-tag">{tag}</span>
                  ))}
                  {item.type === 'assignment' && item.submission && (
                    <span className="mini-tag" style={{
                      backgroundColor: item.submission.grade ? 'rgba(34, 197, 94, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                      color: item.submission.grade ? '#15803d' : 'var(--primary)',
                      border: `1px solid ${item.submission.grade ? '#22c55e' : 'var(--primary-50)'}`,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontWeight: 700
                    }}>
                      {item.submission.grade ? (
                        <>
                          <Star size={12} fill="currentColor" />
                          Grade: {item.submission.grade}/10
                        </>
                      ) : 'Submitted'}
                    </span>
                  )}
                </div>
              </div>

              <div className="card-action-area">
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    if (item.type === 'assignment') {
                      navigate(`/student/assignments/${item._id}`, { state: { assignment: item } });
                    } else if (item.type === 'group-task') {
                      navigate(`/student/group-tasks/${item._id}`);
                    } else if (item.type === 'lecture') {
                      const openDate = new Date(item.openDate || item.date);
                      const now = new Date();

                      // Normalize dates to ignore time for more intuitive "today" comparison
                      const openDateOnly = new Date(openDate.getFullYear(), openDate.getMonth(), openDate.getDate());
                      const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

                      if (todayOnly < openDateOnly) {
                        toast(`Not opened yet! This lecture scheduled for ${openDate.toLocaleDateString(undefined, { dateStyle: 'long' })}`, {
                          icon: '⚠️',
                          style: {
                            borderRadius: '10px',
                            background: '#fff7ed',
                            color: '#9a3412',
                            border: '1px solid #fed7aa',
                            fontWeight: '600'
                          }
                        });
                      } else {
                        navigate(`/student/lectures/${item._id}`);
                      }
                    } else if (item.type === 'resource') {
                      navigate(`/student/resources/${item._id}`);
                    } else {
                      window.open(item.url || '#', '_blank');
                    }
                  }}
                  style={{
                    opacity: (item.type === 'lecture' && new Date(new Date(item.openDate || item.date).getFullYear(), new Date(item.openDate || item.date).getMonth(), new Date(item.openDate || item.date).getDate()) > new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) ? 0.7 : 1
                  }}
                >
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
