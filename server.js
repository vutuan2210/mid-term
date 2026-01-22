const express = require('express');
const mongoose = require('mongoose');
const postRoutes = require('./routes/postRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

// Middleware để parse JSON từ request
app.use(express.json());

// Kết nối MongoDB
mongoose.connect('mongodb+srv://vuminhtuanv006_db_user:tuan123@cluster0.eb4dvr2.mongodb.net/?appName=Cluster0')

.then(() => console.log('✅ MongoDB connected'))
.catch((err) => console.error('❌ MongoDB connection error:', err));

// Sử dụng routes
app.use('/users', userRoutes);
app.use('/posts', postRoutes);


// Route kiểm tra server
app.get('/', (req, res) => {
  res.send('🚀 API is running...');
});

// Khởi động server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🌐 Server is running on http://localhost:${PORT}`);
});