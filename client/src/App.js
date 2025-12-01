import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

import Dashboard from './components/Dashboard';
import QuizPage from './components/QuizPage';
import Login from './components/Login';
import Register from './components/Register';
import UserProfile from './components/UserProfile';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const userRole = localStorage.getItem('role'); 

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
  };

  return (
    <Router>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4 shadow-sm">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">IT Quiz App</Link>
          <div className="collapse navbar-collapse" id="navbarNav">
            <div className="ms-auto d-flex align-items-center">
              {isLoggedIn ? (
                <>
                  <span className="navbar-text me-3 text-light">
                    Xin chào, <strong>{localStorage.getItem('fullName')}</strong>
                  </span>
                  {userRole === 'admin' && (
                    <Link to="/admin" className="btn btn-danger btn-sm me-2">Trang Quản trị</Link>
                  )}
                  {userRole === 'student' && (
                    <Link to="/profile" className="btn btn-outline-info btn-sm me-2">Hồ sơ</Link>
                  )}
                  <button onClick={handleLogout} className="btn btn-outline-light btn-sm">Đăng xuất</button>
                </>
              ) : (
                <div>
                  <Link to="/login" className="btn btn-outline-light btn-sm me-2">Đăng nhập</Link>
                  <Link to="/admin-login" className="btn btn-outline-danger btn-sm me-2">Admin</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-login" element={<AdminLogin setIsLoggedIn={setIsLoggedIn} />} />
        
        {/* Route cho Admin (Bảo vệ) */}
        <Route path="/admin" element={isLoggedIn && userRole === 'admin' ? <AdminDashboard /> : <Navigate to="/admin-login" />} />

        {/* Route cho Student */}
        <Route path="/" element={isLoggedIn ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/quiz/:subjectId" element={isLoggedIn ? <QuizPage /> : <Navigate to="/login" />} />
        <Route path="/profile" element={isLoggedIn ? <UserProfile /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;