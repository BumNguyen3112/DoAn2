const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  fullName: { type: String, required: true },
  role: { type: String, default: 'student', enum: ['student', 'admin'] },
  isLocked: { type: Boolean, default: false }, // Trường mới để khóa tài khoản
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);