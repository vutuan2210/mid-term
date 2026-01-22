const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');


// POST /users/register
router.post('/register', async (req, res) => {
  const { userName, email, password } = req.body;

  // Kiểm tra thiếu thông tin
  if (!userName || !email || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ userName, email và password.' });
  }

  try {
    // Kiểm tra email đã tồn tại
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email đã được sử dụng.' });
    }

    // Tạo người dùng mới
    const newUser = new User({ userName, email, password });
    await newUser.save();

    res.status(201).json({ message: 'Đăng ký thành công.', userId: newUser._id });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi máy chủ. Vui lòng thử lại sau.' });
  }
});


// POST /users/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // Kiểm tra thiếu thông tin
  if (!email || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ email và password.' });
  }

  try {
    // Tìm user theo email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Email không tồn tại.' });
    }

    // So sánh mật khẩu (hiện tại chưa mã hóa)
    if (user.password !== password) {
      return res.status(401).json({ error: 'Mật khẩu không đúng.' });
    }

    // Tạo apiKey
    const randomString = uuidv4();
    const apiKey = `mern-${user._id}-${user.email}-${randomString}`;

    res.status(200).json({ message: 'Đăng nhập thành công.', apiKey });
  } catch (err) {
    console.error('❌ Lỗi khi đăng nhập:', err);
    res.status(500).json({ error: 'Lỗi máy chủ. Vui lòng thử lại sau.' });
  }
});

module.exports = router;
