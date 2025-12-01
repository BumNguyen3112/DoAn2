import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminLogin({ setIsLoggedIn }) {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', formData);
      
      if (res.data.role !== 'admin') {
        alert("Bạn không có quyền truy cập trang quản trị!");
        return;
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.userId);
      localStorage.setItem('fullName', res.data.fullName);
      localStorage.setItem('role', res.data.role);

      setIsLoggedIn(true);
      alert('Xin chào Admin!');
      navigate('/admin'); 
    } catch (err) {
      alert(err.response?.data?.message || 'Đăng nhập thất bại');
    }
  };

  return (
    <div className="container mt-5" style={{maxWidth: '500px'}}>
      <div className="card shadow border-danger">
        <div className="card-header bg-danger text-white">
          <h3 className="text-center mb-0">Đăng nhập QUẢN TRỊ VIÊN</h3>
        </div>
        <div className="card-body p-4">
          <div className="alert alert-warning text-center">
            <strong>Tài khoản mặc định:</strong><br/>
            User: <code>admin</code> | Pass: <code>123456</code>
            <br/>(Cần bấm nút "Tạo dữ liệu mẫu" ở trang chủ để kích hoạt tài khoản này trước)
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Tên đăng nhập:</label>
              <input type="text" className="form-control" 
                value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} required />
            </div>
            <div className="mb-4">
              <label className="form-label">Mật khẩu:</label>
              <input type="password" className="form-control" 
                value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
            </div>
            <button type="submit" className="btn btn-danger w-100">Vào trang quản trị</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;