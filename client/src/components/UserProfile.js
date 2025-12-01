import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function UserProfile() {
  const [results, setResults] = useState([]);
  const navigate = useNavigate();
  
  // Lấy thông tin từ LocalStorage
  const fullName = localStorage.getItem('fullName');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    // Gọi API lấy lịch sử thi
    axios.get(`http://localhost:5000/api/results/history/${userId}`)
      .then(res => setResults(res.data))
      .catch(err => console.error("Lỗi tải lịch sử:", err));
  }, [userId, navigate]);

  return (
    <div className="container mt-5">
      <div className="row">
        {/* Cột thông tin cá nhân */}
        <div className="col-md-4 mb-4">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">Thông tin cá nhân</h5>
            </div>
            <div className="card-body text-center">
              <div className="mb-3">
                <img 
                  src="https://via.placeholder.com/150" 
                  alt="Avatar" 
                  className="rounded-circle img-thumbnail"
                />
              </div>
              <h4>{fullName}</h4>
              <p className="text-muted">Sinh viên</p>
              <hr />
              <div className="text-start">
                <p><strong>Mã User:</strong> {userId}</p>
                <p><strong>Trạng thái:</strong> Đang hoạt động</p>
              </div>
            </div>
          </div>
        </div>

        {/* Cột lịch sử thi */}
        <div className="col-md-8">
          <div className="card shadow">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">Lịch sử làm bài thi</h5>
            </div>
            <div className="card-body">
              {results.length === 0 ? (
                <p className="text-center text-muted py-3">Bạn chưa làm bài thi nào.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Môn thi</th>
                        <th>Điểm số</th>
                        <th>Ngày thi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((result) => (
                        <tr key={result._id}>
                          <td>{result.subjectId?.name || 'Môn học đã bị xóa'}</td>
                          <td>
                            <span className={`badge ${result.score >= 5 ? 'bg-success' : 'bg-danger'}`}>
                              {result.score} / {result.totalQuestions}
                            </span>
                          </td>
                          <td>{new Date(result.completedAt).toLocaleString('vi-VN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserProfile;