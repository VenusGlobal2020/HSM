import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { FullPageSpinner } from './components/ui/Feedback';
import Login from './pages/auth/Login';
import Layout from './layout/Layout';
import NotFound from './pages/NotFound';
import MasterUsersPage from './pages/master/MasterUsersPage';
import SuperUsersPage from './pages/super-admin/SuperUsersPage';
import BaseUsersPage from './pages/base-admin/BaseUsers';
import NotifyNumbersPage from './pages/base-admin/NotifyNumbersPage';
import HSListPage from './pages/hs/HSListPage';
import HSDetailPage from './pages/hs/HSDetailPage';
import ViewAdminPage from './pages/view-admin.js/ViewAdminUserPage';
import MarkAttendancePage from './pages/view-admin.js/MarkAttendance';
import MyAttendancePage from './pages/view-admin.js/MyAttendance';
import AttendancePage from './pages/view-admin.js/AttendanceList';
import UserInfoForm from './pages/common/UserInfoForm';
import ProfilePage from './pages/common/ProfilePage';
import UserInfoPage from './pages/common/UserInfoPage';
import UsersPage from './pages/master/UsersPage';
import HsForm from './pages/hs/HsForm';
import DossierForm from './pages/hs/DossierForm';
import EditDossierPage from './pages/hs/EditDossier';
import DossierHistoryPage from './pages/hs/DossierHistoryPage';
import HsAttendance from './pages/hs/HsAttendance';
import AllHsPage from './pages/hs/AllHs';
import ViewHsDetailedPage from './pages/hs/ViewHsDetailedPage';
import HSMapView from './pages/HomeMapplsPage';
import FaceSearch from './pages/HSFace/FaceSearch';

// Gates a route behind login. Waits for the initial session check
// (`loading`) before deciding to redirect, so a valid session is never
// bounced to /login just because the /auth/me request hasn't resolved yet.
function PrivateRoute({ children }) {
  const { user, token, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (!user || !token) return <Navigate to="/login" replace />;
  if (!user?.is_verified) return <Navigate to="/user-info/form" replace />;

  return children;
}

// Keeps already-logged-in users off the login screen.
function PublicRoute({ children }) {
  const { user, token, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (user && token) return <Navigate to="/" replace />;

  return children;
}

// Restricts a route to a specific set of roles. Backend authorization is
// always the real security boundary - this just keeps the UI from showing
// a page (and the confusing 403s that follow) to a role that was never
// meant to reach it.
function RoleRoute({ roles, children }) {
  const { user } = useAuth();
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

// Requires login, but - unlike PrivateRoute - does not require the
// profile to already be verified, since this route's whole purpose is to
// let a freshly-logged-in user submit that profile.
function RequireLogin({ children }) {
  const { user, token, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (!user || !token) return <Navigate to="/login" replace />;

  return children;
}

const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <PublicRoute>
        <Login />
      </PublicRoute>
    ),
  },
  {
    path: "/user-info/form",
    element: (
      <RequireLogin>
        <UserInfoForm />
      </RequireLogin>
    ),
  },
  {
    path: "/",
    element: (
      <PrivateRoute>
        <Layout />
      </PrivateRoute>
    ),
    children: [
      { index: true, element: <HSMapView /> },
      {
        path: "/master/users",
        element: <RoleRoute roles={["master"]}><MasterUsersPage /></RoleRoute>,
      },
      {
        path: "/super-admin/users",
        element: <RoleRoute roles={["super_admin"]}><SuperUsersPage /></RoleRoute>,
      },
      {
        path: "/base-admin/users",
        element: <RoleRoute roles={["base_admin"]}><BaseUsersPage /></RoleRoute>,
      },
      {
        path: "/base-admin/notify-numbers",
        element: <RoleRoute roles={["base_admin"]}><NotifyNumbersPage /></RoleRoute>,
      },
      {
        path: "/hs/hs-form-page",
        element: <RoleRoute roles={["base_admin", "admin"]}><HsForm /></RoleRoute>,
      },
      { path: "/hs/hs-record-list", element: <HSListPage /> },
      { path: "/hs/hs-detail-page/:id", element: <HSDetailPage /> },
      {
        path: "/nigrahni/users-page",
        element: <RoleRoute roles={["admin", "super_admin"]}><ViewAdminPage /></RoleRoute>,
      },
      { path: "/attendance/attendance-mark/:hs_id", element: <MarkAttendancePage /> },
      { path: "/attendance/my-attendance", element: <MyAttendancePage /> },
      { path: "/attendance/get-attendance", element: <AttendancePage /> },
      { path: "/user-info/profile-page", element: <ProfilePage /> },
      { path: "/user-info/profile-page-user-watch/:id", element: <UserInfoPage /> },
      {
        path: "/master/all-users/page",
        element: <RoleRoute roles={["master", "master_admin"]}><UsersPage /></RoleRoute>,
      },
      { path: "/hs/dossier/create-form/:hs_id/:hs_no", element: <DossierForm /> },
      { path: "/hs/dossier/update/:id", element: <EditDossierPage /> },
      { path: "/hs/dossier/history/:id", element: <DossierHistoryPage /> },
      { path: "/hs/attendance/:id", element: <HsAttendance /> },
      { path: "/hs/list-all", element: <AllHsPage /> },
      { path: "/hs/hs-view-detail-page/:id", element: <ViewHsDetailedPage /> },
      { path: "/face-search", element: <FaceSearch /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
