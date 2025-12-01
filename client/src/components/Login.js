import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login({ setIsLoggedIn }) {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.userId);
      localStorage.setItem('fullName', res.data.fullName);
      setIsLoggedIn(true);
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="container mt-5" style={{maxWidth: '500px'}}>
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h3 className="text-center mb-0">Login</h3>
        </div>
        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input type="text" className="form-control" name="username" required onChange={handleChange} />
            </div>
            <div className="mb-4">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" name="password" required onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary w-100">Login</button>
          </form>
          <hr className="my-4"/>
          <div className="text-center">
            <button type="button" className="btn btn-outline-success" onClick={() => navigate('/register')}>
              Create New Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;