import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DreamsPage } from './pages/DreamsPage';
import { DreamDetailPage } from './pages/DreamDetailPage';
import { CreateDreamPage } from './pages/CreateDreamPage';

function App() {
  const { token } = useAuthStore();

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/dreams" replace /> : <LoginPage />}
      />
      <Route
        path="/signup"
        element={token ? <Navigate to="/dreams" replace /> : <SignupPage />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dreams" replace />} />
        <Route path="dreams" element={<DreamsPage />} />
        <Route path="dreams/new" element={<CreateDreamPage />} />
        <Route path="dreams/:id" element={<DreamDetailPage />} />
      </Route>
    </Routes>
  );
}

export default App;
