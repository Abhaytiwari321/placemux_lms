export const mockUsers = [
  {
    id: 'u1',
    name: 'Admin User',
    email: 'admin@placemux.com',
    password: 'password123',
    role: 'admin',
    isActive: true,
  },
  {
    id: 'u2',
    name: 'Jane Instructor',
    email: 'instructor@placemux.com',
    password: 'password123',
    role: 'instructor',
    code: 'INS_001',
    isActive: true,
    permissions: {
      publishAssignments: true,
      publishLectures: true,
      publishResources: true,
      viewStudents: true,
    }
  },
  {
    id: 'u3',
    name: 'John Student',
    email: 'student@placemux.com',
    password: 'password123',
    role: 'student',
    code: 'CTC01_019',
    batch: 'CTC01',
    isActive: true,
  },
  {
    id: 'u4',
    name: 'Inactive Student',
    email: 'inactive@placemux.com',
    password: 'password123',
    role: 'student',
    code: 'CTC01_020',
    batch: 'CTC01',
    isActive: false,
  }
];

export const mockBatches = ['CTC01', 'CTC02', 'CTC03'];

export const mockAssignments = [
  {
    id: 'a1',
    title: 'React Fundamentals Project',
    type: 'assignment',
    description: '<p>Build a simple React to-do list using hooks.</p>',
    batch: 'CTC01',
    startDate: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    endDate: new Date(Date.now() + 86400000 * 5).toISOString(), // 5 days from now
    githubLink: '',
    liveLink: '',
    attachments: [],
    instructorId: 'u2',
  },
  {
    id: 'a2',
    title: 'Advanced CSS Layouts',
    type: 'assignment',
    description: '<p>Create a responsive dashboard using Grid and Flexbox.</p>',
    batch: 'CTC01',
    startDate: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days from now (upcoming)
    endDate: new Date(Date.now() + 86400000 * 10).toISOString(),
    githubLink: '',
    liveLink: '',
    attachments: [],
    instructorId: 'u2',
  }
];

export const mockLectures = [
  {
    id: 'l1',
    title: 'Introduction to React Context',
    type: 'lecture',
    description: '<p>In this lecture, we cover the Context API and state management.</p>',
    batch: 'CTC01',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    instructorId: 'u2',
  }
];

export const mockResources = [
  {
    id: 'r1',
    title: 'JavaScript Cheat Sheet',
    type: 'resource',
    description: 'A comprehensive guide to modern JS.',
    batch: 'CTC01',
    link: 'https://developer.mozilla.org',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    instructorId: 'u2',
  }
];

export const mockSubmissions = [
  {
    id: 's1',
    assignmentId: 'a1',
    studentId: 'u3',
    submissionDate: new Date().toISOString(),
    githubUrl: 'https://github.com/student/repo',
    liveUrl: 'https://student-repo.netlify.app',
    grade: null,
    feedback: '',
  }
];
