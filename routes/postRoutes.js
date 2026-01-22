const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');

// POST /posts?apiKey=...
router.post('/', async (req, res) => {
  const { userId, content } = req.body;
  const { apiKey } = req.query;

  // Kiểm tra thiếu thông tin
  if (!userId || !content) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ userId và content.' });
  }

  // Kiểm tra apiKey
  if (!apiKey || typeof apiKey !== 'string') {
    return res.status(401).json({ error: 'Thiếu apiKey hoặc apiKey không hợp lệ.' });
  }

  try {
    // Tách apiKey: mern-$userId$-$email$-$randomstring$
    const parts = apiKey.split('-');
    if (parts.length < 4 || parts[0] !== 'mern') {
      return res.status(401).json({ error: 'apiKey không đúng định dạng.' });
    }

    // Loại bỏ $ ở đầu và cuối
    const keyUserId = parts[1].replace(/\$/g, '');
    const keyEmail = parts[2].replace(/\$/g, '');

    console.log('🔍 Debug:', { keyUserId, keyEmail, bodyUserId: userId });

    // Kiểm tra user tồn tại và khớp thông tin
    const user = await User.findOne({ _id: keyUserId, email: keyEmail });
    
    if (!user) {
      console.log('❌ User không tồn tại:', { keyUserId, keyEmail });
      return res.status(403).json({ error: 'Người dùng không tồn tại. Vui lòng đăng nhập lại.' });
    }

    // Kiểm tra userId từ body có khớp với apiKey không
    if (user._id.toString() !== userId) {
      console.log('❌ UserId không khớp:', { apiKeyUserId: user._id.toString(), bodyUserId: userId });
      return res.status(403).json({ error: 'userId từ body không khớp với apiKey.' });
    }

    // Tạo bài post
    const newPost = new Post({ userId, content });
    await newPost.save();

    console.log('✅ Bài post tạo thành công:', newPost._id);
    res.status(201).json({ message: 'Tạo bài viết thành công.', postId: newPost._id });
  } catch (err) {
    console.error('❌ Lỗi khi tạo bài viết:', err);
    res.status(500).json({ error: 'Lỗi máy chủ. Vui lòng thử lại sau.' });
  }
});
n 
// PUT /posts/:id?apiKey=...
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  const { apiKey } = req.query;

  // Kiểm tra thiếu thông tin
  if (!content) {
    return res.status(400).json({ error: 'Vui lòng nhập content để cập nhật.' });
  }

  // Kiểm tra apiKey
  if (!apiKey || typeof apiKey !== 'string') {
    return res.status(401).json({ error: 'Thiếu apiKey hoặc apiKey không hợp lệ.' });
  }

  try {
    // Tách apiKey: mern-$userId$-$email$-$randomstring$
    const parts = apiKey.split('-');
    if (parts.length < 4 || parts[0] !== 'mern') {
      return res.status(401).json({ error: 'apiKey không đúng định dạng.' });
    }

    // Loại bỏ $ ở đầu và cuối
    const keyUserId = parts[1].replace(/\$/g, '');
    const keyEmail = parts[2].replace(/\$/g, '');

    // Kiểm tra user tồn tại
    const user = await User.findOne({ _id: keyUserId, email: keyEmail });
    if (!user) {
      return res.status(403).json({ error: 'apiKey không xác thực được người dùng.' });
    }

    // Tìm bài post
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: 'Bài post không tồn tại.' });
    }

    // Kiểm tra quyền: chỉ owner mới được cập nhật
    if (post.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Không có quyền cập nhật bài post này.' });
    }

    // Cập nhật bài post
    post.content = content;
    post.updatedAt = new Date();
    await post.save();

    res.status(200).json({ message: 'Cập nhật bài viết thành công.', post });
  } catch (err) {
    console.error('❌ Lỗi khi cập nhật bài viết:', err);
    res.status(500).json({ error: 'Lỗi máy chủ. Vui lòng thử lại sau.' });
  }
});

module.exports = router;