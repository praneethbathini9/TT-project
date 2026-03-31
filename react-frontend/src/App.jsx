import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RegisterStudent from './pages/RegisterStudent';
import FaceCapture from './pages/FaceCapture';
import LiveAttendance from './pages/LiveAttendance';

function ProtectedRoute({ children }) {
  const isAdmin = sessionStorage.getItem("adminLoggedIn") === "true";
  return isAdmin ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        
        {/* Protected Admin Routes */}
        <Route path="/*" element={
          <ProtectedRoute>
            <div className="flex h-screen overflow-hidden bg-slate-50">
              <Sidebar />
              <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
                <main>
                  <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/register-student" element={<RegisterStudent />} />
                      <Route path="/face-capture/:id" element={<FaceCapture />} />
                      <Route path="/attendance" element={<LiveAttendance />} />
                    </Routes>
                  </div>
                </main>
              </div>
            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  )
}

export default App;
