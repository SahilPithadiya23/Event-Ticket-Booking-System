import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router';

import HomePage from './pages/home/HomePage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import MyBookings from './pages/bookings/MyBookings';

import { getAuthSession } from './utils/authStorage';

function ProtectedRoute({ children }) {
  const session = getAuthSession();

  if (!session?.token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;