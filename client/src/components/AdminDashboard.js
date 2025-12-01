import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState({});
  const [subjects, setSubjects] = useState([]);
  const [users, setUsers] = useState([]);
  
  // State cho Thêm Môn
  const [newSubject, setNewSubject] = useState({ name: '', code: '', description: '' });
  
  // State cho Quản lý Câu hỏi
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState({
    content: '', 
    options: ['', '', '', ''], 
    correctAnswer: '', 
    level: 'medium'
  });

  useEffect(() => {
    fetchStats();
    fetchSubjects();
    fetchUsers();
  }, []);

  const fetchStats = () => axios.get('http://localhost:5000/api/admin/stats').then(res => setStats(res.data));
  const fetchSubjects = () => axios.get('http://localhost:5000/api/subjects').then(res => setSubjects(res.data));
  const fetchUsers = () => axios.get('http://localhost:5000/api/admin/users').then(res => setUsers(res.data));

  // --- XỬ LÝ MÔN HỌC ---
  const handleAddSubject = async () => {
    if (!newSubject.name || !newSubject.code) {
      alert("Vui lòng nhập Tên môn và Mã môn!");
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/subjects', newSubject);
      alert('Thêm môn thành công'); 
      fetchSubjects(); fetchStats();
      setNewSubject({ name: '', code: '', description: '' });
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  const handleDeleteSubject = async (id) => {
    if(window.confirm('CẢNH BÁO: Xóa môn này sẽ xóa hết câu hỏi của nó. Bạn có chắc chắn không?')) {
      await axios.delete(`http://localhost:5000/api/subjects/${id}`);
      fetchSubjects();
    }
  };

  // --- XỬ LÝ CÂU HỎI ---
  const fetchQuestions = (subId) => {
    setSelectedSubjectId(subId);
    if(subId) axios.get(`http://localhost:5000/api/questions/${subId}`).then(res => setQuestions(res.data));
    else setQuestions([]);
  };

  // --- HÀM QUAN TRỌNG: THÊM CÂU HỎI (ĐÃ CÓ KIỂM TRA) ---
  const handleAddQuestion = async () => {
    // 1. Kiểm tra đã chọn môn chưa
    if(!selectedSubjectId) {
      alert('Vui lòng chọn môn học trước!');
      return;
    }

    // 2. Kiểm tra nội dung câu hỏi và đáp án đúng
    if (!newQuestion.content.trim() || !newQuestion.correctAnswer.trim()) {
      alert('LỖI: Bạn chưa nhập Nội dung câu hỏi hoặc Đáp án đúng!');
      return; // Dừng lại ngay, không gửi Server
    }

    // 3. Kiểm tra xem 4 đáp án có nhập đủ không
    // Hàm .every() trả về true nếu tất cả phần tử đều thỏa mãn điều kiện
    const isOptionsFull = newQuestion.options.every(opt => opt.trim() !== '');
    
    if (!isOptionsFull) {
      alert('LỖI: Vui lòng nhập đầy đủ cả 4 phương án (A, B, C, D)!');
      return; // Dừng lại ngay
    }

    // 4. Kiểm tra xem Đáp án đúng có khớp với 1 trong 4 đáp án không (Tùy chọn, giúp tránh lỗi logic)
    /* if (!newQuestion.options.includes(newQuestion.correctAnswer.trim())) {
       alert('Cảnh báo: Nội dung "Đáp án đúng" không khớp với bất kỳ phương án A,B,C,D nào!');
       // return; // Có thể return hoặc cho phép lưu tùy bạn
    }
    */

    // 5. Nếu mọi thứ OK -> Gửi Server
    try {
      await axios.post('http://localhost:5000/api/questions', { ...newQuestion, subjectId: selectedSubjectId });
      alert('Thêm câu hỏi thành công!'); 
      fetchQuestions(selectedSubjectId);
      // Reset form về trắng
      setNewQuestion({ content: '', options: ['', '', '', ''], correctAnswer: '', level: 'medium' });
    } catch (err) {
      console.error(err);
      alert('Lỗi Server: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDeleteQuestion = async (id) => {
    if(window.confirm('Bạn có chắc muốn xóa câu hỏi này?')) {
      await axios.delete(`http://localhost:5000/api/questions/${id}`);
      fetchQuestions(selectedSubjectId);
    }
  };

  // --- XỬ LÝ NGƯỜI DÙNG ---
  const toggleLockUser = async (id) => {
    await axios.put(`http://localhost:5000/api/admin/users/${id}/lock`);
    fetchUsers();
  };

  return (
    <div className="container mt-4">
      <h2 className="text-danger mb-4">Admin Dashboard</h2>
      
      {/* Menu Tab */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item"><button className={`nav-link ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>Thống kê</button></li>
        <li className="nav-item"><button className={`nav-link ${activeTab === 'subjects' ? 'active' : ''}`} onClick={() => setActiveTab('subjects')}>Quản lý Môn thi</button></li>
        <li className="nav-item"><button className={`nav-link ${activeTab === 'questions' ? 'active' : ''}`} onClick={() => setActiveTab('questions')}>Ngân hàng Câu hỏi</button></li>
        <li className="nav-item"><button className={`nav-link ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>Quản lý Người dùng</button></li>
      </ul>

      {/* 1. TAB THỐNG KÊ */}
      {activeTab === 'stats' && (
        <div>
          <div className="row text-center mb-4">
            <div className="col-md-4"><div className="card p-3 bg-primary text-white"><h3>{stats.userCount || 0}</h3><p>Sinh viên</p></div></div>
            <div className="col-md-4"><div className="card p-3 bg-success text-white"><h3>{stats.subjectCount || 0}</h3><p>Môn thi</p></div></div>
            <div className="col-md-4"><div className="card p-3 bg-warning text-dark"><h3>{stats.resultCount || 0}</h3><p>Lượt thi</p></div></div>
          </div>
          <h4>Bảng xếp hạng (Top 5)</h4>
          <table className="table table-bordered">
            <thead><tr><th>Họ tên</th><th>Môn thi</th><th>Điểm</th></tr></thead>
            <tbody>
              {stats.leaderboard?.map(row => (
                <tr key={row._id}><td>{row.userId?.fullName}</td><td>{row.subjectId?.name}</td><td>{row.score}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. TAB QUẢN LÝ MÔN */}
      {activeTab === 'subjects' && (
        <div>
          <div className="card p-3 mb-3 bg-light">
            <h5>Thêm Môn Mới</h5>
            <div className="row g-2">
              <div className="col-md-3"><input className="form-control" placeholder="Tên môn" value={newSubject.name} onChange={e => setNewSubject({...newSubject, name: e.target.value})}/></div>
              <div className="col-md-2"><input className="form-control" placeholder="Mã môn" value={newSubject.code} onChange={e => setNewSubject({...newSubject, code: e.target.value})}/></div>
              <div className="col-md-5"><input className="form-control" placeholder="Mô tả" value={newSubject.description} onChange={e => setNewSubject({...newSubject, description: e.target.value})}/></div>
              <div className="col-md-2"><button className="btn btn-success w-100" onClick={handleAddSubject}>Thêm</button></div>
            </div>
          </div>
          <table className="table">
            <thead><tr><th>Mã</th><th>Tên</th><th>Hành động</th></tr></thead>
            <tbody>
              {subjects.map(s => (
                <tr key={s._id}><td>{s.code}</td><td>{s.name}</td><td><button className="btn btn-sm btn-danger" onClick={() => handleDeleteSubject(s._id)}>Xóa</button></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. TAB CÂU HỎI */}
      {activeTab === 'questions' && (
        <div>
          <div className="mb-3">
            <select className="form-select" onChange={e => fetchQuestions(e.target.value)}>
              <option value="">-- Chọn môn học để xem câu hỏi --</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          
          {selectedSubjectId && (
            <>
              <div className="card p-3 mb-3 bg-light border-primary">
                <h5 className="text-primary">Thêm Câu Hỏi Mới</h5>
                <label className="form-label fw-bold">Nội dung câu hỏi (*):</label>
                <input className="form-control mb-3" placeholder="Ví dụ: 1 + 1 bằng mấy?" value={newQuestion.content} onChange={e => setNewQuestion({...newQuestion, content: e.target.value})} />
                
                <label className="form-label fw-bold">4 Phương án trả lời (*):</label>
                <div className="row g-2 mb-3">
                  {[0, 1, 2, 3].map(i => (
                    <div className="col-md-3" key={i}>
                      <input className="form-control" placeholder={`Đáp án ${String.fromCharCode(65+i)}`} 
                        value={newQuestion.options[i]} 
                        onChange={e => {
                          const newOps = [...newQuestion.options];
                          newOps[i] = e.target.value;
                          setNewQuestion({...newQuestion, options: newOps});
                        }} 
                      />
                    </div>
                  ))}
                </div>
                
                <label className="form-label fw-bold">Đáp án đúng (Copy y hệt 1 trong 4 đáp án trên vào đây) (*):</label>
                <input className="form-control mb-3" placeholder="Nhập đáp án đúng..." value={newQuestion.correctAnswer} onChange={e => setNewQuestion({...newQuestion, correctAnswer: e.target.value})} />
                
                <button className="btn btn-primary w-100 fw-bold" onClick={handleAddQuestion}>Lưu Câu Hỏi</button>
              </div>

              <hr/>
              <h5>Danh sách câu hỏi hiện có ({questions.length})</h5>
              <div className="table-responsive">
                <table className="table table-hover table-bordered">
                  <thead className="table-light"><tr><th>Câu hỏi</th><th>Đáp án đúng</th><th>Hành động</th></tr></thead>
                  <tbody>
                    {questions.map(q => (
                      <tr key={q._id}>
                        <td>{q.content}
                          <br/><small className="text-muted">A: {q.options[0]} | B: {q.options[1]} | C: {q.options[2]} | D: {q.options[3]}</small>
                        </td>
                        <td className="text-success fw-bold">{q.correctAnswer}</td>
                        <td><button className="btn btn-sm btn-danger" onClick={() => handleDeleteQuestion(q._id)}>Xóa</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* 4. TAB NGƯỜI DÙNG */}
      {activeTab === 'users' && (
        <table className="table table-striped">
          <thead><tr><th>Họ tên</th><th>Username</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}>
                <td>{u.fullName}</td>
                <td>{u.username}</td>
                <td>{u.isLocked ? <span className="badge bg-danger">Đang khóa</span> : <span className="badge bg-success">Hoạt động</span>}</td>
                <td>
                  <button className={`btn btn-sm ${u.isLocked ? 'btn-warning' : 'btn-secondary'}`} onClick={() => toggleLockUser(u._id)}>
                    {u.isLocked ? 'Mở khóa' : 'Khóa'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminDashboard;