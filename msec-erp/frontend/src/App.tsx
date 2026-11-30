import React, { Suspense, lazy } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BrandingProvider } from './context/BrandingContext';
import { ToastProvider } from './context/ToastContext';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';

// Performance-optimized dynamic code splitting for sub-pages
const AlumniDirectoryPage = lazy(() => import('./pages/AlumniDirectoryPage').then(m => ({ default: m.AlumniDirectoryPage })));
const GlobalMapPage = lazy(() => import('./pages/GlobalMapPage').then(m => ({ default: m.GlobalMapPage })));
const CollaboratePage = lazy(() => import('./pages/CollaboratePage').then(m => ({ default: m.CollaboratePage })));
const EventsPage = lazy(() => import('./pages/EventsPage').then(m => ({ default: m.EventsPage })));
const BatchCommunitiesPage = lazy(() => import('./pages/BatchCommunitiesPage').then(m => ({ default: m.BatchCommunitiesPage })));
const SocialWallPage = lazy(() => import('./pages/SocialWallPage').then(m => ({ default: m.SocialWallPage })));
const CustomizeAdminPage = lazy(() => import('./pages/CustomizeAdminPage').then(m => ({ default: m.CustomizeAdminPage })));
const AdminConsolePage = lazy(() => import('./pages/AdminConsolePage').then(m => ({ default: m.AdminConsolePage })));
const AdminRoutePage = lazy(() => import('./pages/AdminRoutePage').then(m => ({ default: m.AdminRoutePage })));
const CommunityHubPage = lazy(() => import('./pages/CommunityHubPage').then(m => ({ default: m.CommunityHubPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const ParentNotificationsPage = lazy(() => import('./pages/ParentNotificationsPage').then(m => ({ default: m.ParentNotificationsPage })));
const InboxPage = lazy(() => import('./pages/InboxPage').then(m => ({ default: m.InboxPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

import { WelcomeScreen } from './components/WelcomeScreen';
import { RoleGuard } from './components/RoleGuard';
import { ErrorBoundary } from './components/ErrorBoundary';

// Clean Liquid Glass lightweight route fallback loader
const RouteLoader: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 space-y-4 page-switch-enter">
    <div className="w-10 h-10 rounded-full p-2 bg-gradient-to-br from-white/80 to-sky-100/60 backdrop-blur-xl border border-white/90 shadow-[0_8px_24px_rgba(99,102,241,0.22)] flex items-center justify-center">
      <div className="w-6 h-6 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
    <span className="text-xs font-semibold text-indigo-700 tracking-wide">Loading module...</span>
  </div>
);

// In Electron / file protocol, HashRouter avoids file:// 404 routing issues; BrowserRouter is used on web
const isElectron =
  typeof window !== 'undefined' &&
  (window.location.protocol === 'file:' ||
    Boolean((window as any).electronAPI) ||
    navigator.userAgent.toLowerCase().includes('electron'));

const RouterComponent = isElectron ? HashRouter : BrowserRouter;

// Root handler: displays Public Landing Page when logged out, Dashboard when logged in
const RootHandler: React.FC = () => {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent">
        <div className="w-10 h-10 rounded-full p-2 bg-white/60 backdrop-blur-xl border border-white/90 shadow-[0_8px_24px_rgba(244,114,182,0.3)] flex items-center justify-center">
          <div className="w-6 h-6 border-3 border-[#BE185D] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="page-switch-enter">
        <LandingPage />
      </div>
    );
  }

  return (
    <Layout>
      <DashboardPage />
    </Layout>
  );
};

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent">
        <div className="w-10 h-10 rounded-full p-2 bg-white/60 backdrop-blur-xl border border-white/90 shadow-[0_8px_24px_rgba(244,114,182,0.3)] flex items-center justify-center">
          <div className="w-6 h-6 border-3 border-[#BE185D] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/?login=true" replace />;
  }

  return <>{children}</>;
};

// Notifications Dispatcher: Unified MSGI Community Alerts view across roles
const NotificationsRouteDispatcher: React.FC = () => {
  return <ParentNotificationsPage />;
};

export function App() {
  const [showWelcome, setShowWelcome] = React.useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined' && (window.location.pathname.startsWith('/admin') || window.location.pathname === '//admin')) {
        return false;
      }
      return !sessionStorage.getItem('msec_welcome_shown');
    } catch {
      return false;
    }
  });

  return (
    <AuthProvider>
      <BrandingProvider>
        <ToastProvider>
        {showWelcome && (
          <WelcomeScreen
            variant="intro"
            schoolName="Meenakshi Sundararajan Engineering College"
            onComplete={() => setShowWelcome(false)}
          />
        )}
        <ErrorBoundary>
        <RouterComponent>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
            {/* Root Route: Landing Page if guest, Dashboard if authenticated */}
            <Route path="/" element={<RootHandler />} />

            {/* Dedicated /admin and //admin Route (Password: 123) */}
            <Route path="/admin" element={<AdminRoutePage />} />
            <Route path="//admin" element={<AdminRoutePage />} />

            {/* Keep login on root URL / */}
            <Route path="/login" element={<Navigate to="/?login=true" replace />} />
            <Route path="/standalone-login" element={<Navigate to="/?login=true" replace />} />

            {/* Public Reconnect Route redirects cleanly */}
            <Route path="/admission-enquiry" element={<Navigate to="/#contact" replace />} />

            {/* Authenticated Dashboard Shell for MSGI Alumni & Community Connect */}
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/alumni-directory" element={<AlumniDirectoryPage />} />
              <Route path="/global-map" element={<GlobalMapPage />} />
              <Route path="/collaborate" element={<CollaboratePage />} />
              <Route path="/hub/:section" element={<CommunityHubPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/batches" element={<BatchCommunitiesPage />} />
              <Route path="/social-wall" element={<SocialWallPage />} />
              <Route path="/notifications" element={<NotificationsRouteDispatcher />} />
              <Route path="/parent-notifications" element={<ParentNotificationsPage />} />
              <Route path="/inbox" element={<InboxPage />} />
              <Route
                path="/analytics"
                element={
                  <RoleGuard allowedPortals={['staff']} allowedRoles={['super_admin', 'school_admin', 'principal', 'admin', 'coordinator', 'office_staff']}>
                    <AdminConsolePage />
                  </RoleGuard>
                }
              />

              {/* Unused K-12 ERP Routes cleanly redirected to Community Home */}
              <Route path="/students" element={<Navigate to="/alumni-directory" replace />} />
              <Route path="/parents" element={<Navigate to="/alumni-directory" replace />} />
              <Route path="/academic" element={<Navigate to="/" replace />} />
              <Route path="/attendance" element={<Navigate to="/" replace />} />
              <Route path="/timetable" element={<Navigate to="/" replace />} />
              <Route path="/examinations" element={<Navigate to="/" replace />} />
              <Route path="/fees" element={<Navigate to="/" replace />} />
              <Route path="/transport" element={<Navigate to="/global-map" replace />} />
              <Route path="/career" element={<Navigate to="/collaborate" replace />} />
              <Route path="/staff-attendance" element={<Navigate to="/" replace />} />
              <Route path="/treasury" element={<Navigate to="/" replace />} />
              <Route path="/tuitions" element={<Navigate to="/collaborate" replace />} />
              <Route path="/tuition-recommendations" element={<Navigate to="/collaborate" replace />} />
              <Route path="/coordinators" element={<Navigate to="/" replace />} />
              <Route path="/rewards" element={<Navigate to="/" replace />} />
              <Route path="/student/rewards" element={<Navigate to="/" replace />} />
              <Route path="/admin/rewards" element={<Navigate to="/" replace />} />
              <Route path="/reports" element={<Navigate to="/" replace />} />
              <Route path="/enquiry" element={<Navigate to="/" replace />} />
              <Route path="/approvals" element={<Navigate to="/" replace />} />
              <Route path="/homework" element={<Navigate to="/" replace />} />
              <Route path="/library" element={<Navigate to="/" replace />} />
              <Route path="/hostel" element={<Navigate to="/" replace />} />
              <Route path="/payroll" element={<Navigate to="/" replace />} />
              <Route path="/inventory" element={<Navigate to="/" replace />} />
              <Route path="/billing" element={<Navigate to="/" replace />} />
              <Route path="/scholarships" element={<Navigate to="/" replace />} />
              <Route path="/visitors" element={<Navigate to="/" replace />} />
              <Route path="/helpdesk" element={<Navigate to="/inbox" replace />} />

              {/* Super Admin Dedicated Administration Hub */}
              <Route
                path="/admin/customize"
                element={
                  <RoleGuard allowedPortals={['staff']} allowedRoles={['super_admin']} restrictedMessage="Access Restricted: System Customization is exclusively reserved for the Super Administrator.">
                    <CustomizeAdminPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/roles-users"
                element={
                  <RoleGuard allowedPortals={['staff']} allowedRoles={['super_admin', 'admin', 'coordinator', 'office_staff']} restrictedMessage="Access Restricted: User Account & Role administration is reserved for Administrators.">
                    <AdminConsolePage />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/integrations"
                element={
                  <RoleGuard allowedPortals={['staff']} allowedRoles={['super_admin', 'admin', 'coordinator', 'office_staff']} restrictedMessage="Access Restricted: Integration gateways are reserved for Administrators.">
                    <AdminConsolePage />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <RoleGuard allowedPortals={['staff']} allowedRoles={['super_admin', 'admin', 'coordinator', 'office_staff']} restrictedMessage="Access Restricted: Institutional settings are reserved for Administrators.">
                    <AdminConsolePage />
                  </RoleGuard>
                }
              />
            </Route>

            {/* 404 Catch-All */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouterComponent>
      </ErrorBoundary>
        </ToastProvider>
      </BrandingProvider>
    </AuthProvider>
  );
}

export default App;
