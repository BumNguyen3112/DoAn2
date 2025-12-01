import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function QuizPage() {
  const { subjectId } = useParams(); 
  const navigate = useNavigate(); 
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Bạn cần đăng nhập để làm bài thi!");
      navigate('/login');
      return;
    }

    axios.get(`http://localhost:5000/api/questions/${subjectId}`)
      .then(res => {
        setQuestions(res.data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Lỗi tải câu hỏi:", err);
        setIsLoading(false);
      });
  }, [subjectId, navigate]);

  const handleAnswerOptionClick = (selectedOption) => {
    if (selectedOption === questions[currentQuestion].correctAnswer) {
      setScore(score + 1);
    }

    const nextQuestion = currentQuestion + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion);
    } else {
      setShowScore(true);
    }
  };

  
  useEffect(() => {
    if (showScore) {
      saveResult();
    }
    
  }, [showScore]);

  
  const saveResult = async () => {
    const userId = localStorage.getItem('userId');
    
    if (!userId) return; 

    try {
      await axios.post('http://localhost:5000/api/results', {
        userId: userId,
        subjectId: subjectId,
        score: score,
        totalQuestions: questions.length
      });
      console.log("Đã lưu kết quả thi thành công!");
    } catch (err) {
      console.error("Lỗi khi lưu kết quả:", err);
      alert("Có lỗi xảy ra khi lưu điểm số.");
    }
  };

  
  if (isLoading) {
    return <div className="text-center mt-5"><div className="spinner-border text-primary"></div><p>Đang tải câu hỏi...</p></div>;
  }

  if (questions.length === 0) {
    return (
      <div className="container mt-5 text-center">
        <h3>Chưa có câu hỏi nào cho môn này.</h3>
        <button onClick={() => navigate('/')} className="btn btn-primary mt-3">Quay lại trang chủ</button>
      </div>
    );
  }

  return (
    <div className='container mt-5'>
      {showScore ? (
        <div className='card text-center shadow-lg p-3 mb-5 bg-body rounded'>
          <div className="card-body">
            <h2 className='card-title text-success'>Hoàn thành bài thi!</h2>
            <div className='display-1 fw-bold my-4'>
              {score} / {questions.length}
            </div>
            <p className="lead">Điểm số của bạn đã được lưu vào hệ thống.</p>
            <button onClick={() => navigate('/')} className="btn btn-primary btn-lg">
              Quay về Danh sách môn
            </button>
          </div>
        </div>
      ) : (
        <div className="card shadow">
          <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
            <span className="h5 mb-0">Câu hỏi {currentQuestion + 1} / {questions.length}</span>
            <span className="badge bg-warning text-dark">Đang thi</span>
          </div>
          <div className="card-body">
            <h4 className="card-title mb-4 py-3 border-bottom">
              {questions[currentQuestion].content}
            </h4>
            
            <div className="d-grid gap-3">
              {questions[currentQuestion].options.map((option, index) => (
                <button 
                  key={index} 
                  className="btn btn-outline-secondary text-start p-3 fs-5" 
                  onClick={() => handleAnswerOptionClick(option)}
                  style={{transition: 'all 0.2s'}}
                >
                  <span className="fw-bold me-2">{String.fromCharCode(65 + index)}.</span> 
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuizPage;