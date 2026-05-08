import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import DashboardLayout from "./layouts/DashboardLayout";

// Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentLearn from "./pages/student/StudentLearn";
import StudentAssignments from "./pages/student/StudentAssignments";
import StudentAssignmentView from "./pages/student/StudentAssignmentView";
import StudentLectureView from "./pages/student/StudentLectureView";
import StudentResourceView from "./pages/student/StudentResourceView";
import StudentProfile from "./pages/student/StudentProfile";

// Instructor Pages
import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import InstructorStudents from "./pages/instructor/InstructorStudents";
import InstructorAssignments from "./pages/instructor/InstructorAssignments";
import InstructorLectures from "./pages/instructor/InstructorLectures";
import CreateLecture from "./pages/instructor/CreateLecture";
import CreateAssignment from "./pages/instructor/CreateAssignment";
import EditAssignment from "./pages/instructor/EditAssignment";
import ViewSubmissions from "./pages/instructor/ViewSubmissions";
import InstructorProfile from "./pages/instructor/InstructorProfile";
import CreateGroupTask from "./pages/instructor/CreateGroupTask";
import EditGroupTask from "./pages/instructor/EditGroupTask";
import ViewGroupTaskSubmissions from "./pages/instructor/ViewGroupTaskSubmissions";
import InstructorResources from "./pages/instructor/InstructorResources";
import CreateResource from "./pages/instructor/CreateResource";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import EditUser from "./pages/admin/EditUser";
import AdminManage from "./pages/admin/AdminManage";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminProfile from "./pages/admin/AdminProfile";

// Shared Pages
import GroupTasks from "./pages/shared/GroupTasks";
import GroupTaskDetail from "./pages/shared/GroupTaskDetail";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
        }}
      />
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <DashboardLayout role="student" />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="learn" element={<StudentLearn />} />
            <Route path="group-tasks/:id" element={<GroupTaskDetail />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="assignments/:id" element={<StudentAssignmentView />} />
            <Route path="lectures/:id" element={<StudentLectureView />} />
            <Route path="resources/:id" element={<StudentResourceView />} />
            <Route path="profile" element={<StudentProfile />} />
          </Route>

          {/* Instructor Routes */}
          <Route
            path="/instructor"
            element={
              <ProtectedRoute allowedRoles={["instructor"]}>
                <DashboardLayout role="instructor" />
              </ProtectedRoute>
            }
          >
            <Route index element={<InstructorDashboard />} />
            <Route path="students" element={<InstructorStudents />} />
            <Route path="assignments" element={<InstructorAssignments />} />
            <Route path="group-tasks" element={<GroupTasks />} />
            <Route path="group-tasks/:id" element={<GroupTaskDetail />} />
            <Route path="group-tasks/:id/submissions" element={<ViewGroupTaskSubmissions />} />
            <Route path="group-tasks/edit/:id" element={<EditGroupTask />} />
            <Route path="create-group-task" element={<CreateGroupTask />} />
            <Route path="assignments/create" element={<CreateAssignment />} />
            <Route path="assignments/edit/:id" element={<EditAssignment />} />
            <Route path="assignments/view/:id" element={<StudentAssignmentView />} />
            <Route path="assignments/:id/submissions" element={<ViewSubmissions />} />
            <Route path="lectures" element={<InstructorLectures />} />
            <Route path="lectures/create" element={<CreateLecture />} />
            <Route path="lectures/edit/:id" element={<CreateLecture />} />
            <Route path="resources" element={<InstructorResources />} />
            <Route path="resources/create" element={<CreateResource />} />
            <Route path="resources/edit/:id" element={<CreateResource />} />
            <Route path="profile" element={<InstructorProfile />} />
          </Route>

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <DashboardLayout role="admin" />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="users/edit/:id" element={<EditUser />} />
            <Route path="manage" element={<AdminManage />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
