// client/src/components/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Dashboard() {
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    // Gọi API lấy danh sách môn từ Server
    axios.get('http://localhost:5000/api/subjects')
      .then(res => setSubjects(res.data))
      .catch(err => console.log(err));
  }, []);

  return (
    <div className="container mt-4">
      <h2 className="mb-4 text-center">Danh sách môn thi CNTT</h2>
      
      {/* Nút tạo dữ liệu mẫu */}
      <div className="text-center mb-4">
          <button 
            onClick={() => axios.post('http://localhost:5000/api/seed').then(() => alert('Đã tạo dữ liệu mẫu! Hãy reload lại trang.'))} 
            className="btn btn-warning"
          >
            Tạo dữ liệu mẫu (Nhấn 1 lần nếu chưa có dữ liệu)
          </button>
      </div>

      <div className="row">
        {subjects.map(sub => (
          <div key={sub._id} className="col-md-4 mb-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">{sub.name}</h5>
                <p className="card-text text-muted">Mã môn: {sub.code}</p>
                <Link to={`/quiz/${sub._id}`} className="btn btn-primary w-100">Bắt đầu thi</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;