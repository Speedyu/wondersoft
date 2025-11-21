import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { useWebSocketStore } from './stores/websocketStore';
import { useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './components/layout/DashboardLayout';
import WorkstationsPage from './pages/WorkstationsPage';
import QueuePage from './pages/QueuePage';
import LogsPage from './pages/LogsPage';
import ScreenshotsPage from './pages/ScreenshotsPage';
import { ToastContainer } from './components/ui/ToastContainer';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const connect = useWebSocketStore((state) => state.connect);
  const disconnect = useWebSocketStore((state) => state.disconnect);

  useEffect(() => {
    if (isAuthenticated && token) {
      connect(token);
    } else {
      disconnect();
    }
  }, [isAuthenticated, token, connect, disconnect]);

  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/workstations" replace />} />
          <Route path="workstations" element={<WorkstationsPage />} />
          <Route path="queue" element={<QueuePage />} />
          <Route path="logs" element={<LogsPage />} />
          <Route path="screenshots" element={<ScreenshotsPage />} />
        </Route>
      </Routes>
      <ToastContainer />
    </>
  );
}

export default App;
