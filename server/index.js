const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Subject = require('./models/Subject');
const Question = require('./models/Question');
const User = require('./models/User');
const Result = require('./models/Result');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://127.0.0.1:27017/it_quiz_app')
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.log('MongoDB connection error:', err));


app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, fullName } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword, fullName });
    await newUser.save();
    res.status(201).json({ message: 'Đăng ký thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: 'Sai thông tin đăng nhập' });

    if (user.isLocked) return res.status(403).json({ message: 'Tài khoản của bạn đã bị khóa.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Sai thông tin đăng nhập' });

    const token = jwt.sign({ id: user._id, role: user.role }, 'secret_key', { expiresIn: '1h' });
    res.json({ token, userId: user._id, fullName: user.fullName, role: user.role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/seed', async (req, res) => {
  try {
    const adminExist = await User.findOne({ username: 'admin' });
    if (!adminExist) {
      const hashedAdminPass = await bcrypt.hash('123456', 10);
      await User.create({
        username: 'admin',
        password: hashedAdminPass,
        fullName: 'Administrator',
        role: 'admin'
      });
      console.log('Admin account created: admin / 123456');
    }

    const countSubjects = await Subject.countDocuments();
    if (countSubjects === 0) {
        const subject = await Subject.create({ name: 'Mạng máy tính', code: 'MMT01', description: 'Kiến thức cơ bản mạng' });
        await Question.create([
            { subjectId: subject._id, content: 'IP là viết tắt của?', options: ['Internet Protocol', 'Intranet Protocol', 'Internal Protocol', 'Internet Provider'], correctAnswer: 'Internet Protocol' },
            { subjectId: subject._id, content: 'HTTP chạy ở cổng nào?', options: ['21', '80', '443', '25'], correctAnswer: '80' }
        ]);
    }

    res.json({ message: 'Dữ liệu mẫu và Admin đã sẵn sàng.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/subjects', async (req, res) => {
  const subjects = await Subject.find();
  res.json(subjects);
});
app.post('/api/subjects', async (req, res) => {
  try {
    const newSubject = new Subject(req.body);
    await newSubject.save();
    res.status(201).json(newSubject);
  } catch (err) { res.status(500).json({ error: err.message }); }
});
app.delete('/api/subjects/:id', async (req, res) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    await Question.deleteMany({ subjectId: req.params.id }); 
    res.json({ message: 'Đã xóa môn học' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/questions/:subjectId', async (req, res) => {
  const questions = await Question.find({ subjectId: req.params.subjectId });
  res.json(questions);
});
app.post('/api/questions', async (req, res) => {
  try {
    const newQ = new Question(req.body);
    await newQ.save();
    res.status(201).json(newQ);
  } catch (err) { res.status(500).json({ error: err.message }); }
});
app.delete('/api/questions/:id', async (req, res) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: 'Đã xóa câu hỏi' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/admin/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'student' }).select('-password'); // Chỉ lấy student, ẩn pass
    res.json(users);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/admin/users/:id/lock', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isLocked = !user.isLocked; // Đảo trạng thái khóa
    await user.save();
    res.json(user);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/admin/stats', async (req, res) => {
  try {
    const userCount = await User.countDocuments({ role: 'student' });
    const subjectCount = await Subject.countDocuments();
    const resultCount = await Result.countDocuments();
    
    const leaderboard = await Result.find()
      .sort({ score: -1 })
      .limit(5)
      .populate('userId', 'fullName')
      .populate('subjectId', 'name');

    res.json({ userCount, subjectCount, resultCount, leaderboard });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/results', async (req, res) => {
  try {
    const { userId, subjectId, score, totalQuestions } = req.body;
    const newResult = new Result({ userId, subjectId, score, totalQuestions });
    await newResult.save();
    res.status(201).json(newResult);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/results/history/:userId', async (req, res) => {
  const results = await Result.find({ userId: req.params.userId }).populate('subjectId', 'name').sort({ completedAt: -1 });
  res.json(results);
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});