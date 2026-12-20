const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const taskRoutes = require('./routes/taskRoutes');

// Load environment variables from server/.env
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/tasks', taskRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('TaskFlow Backend is running!');
});

// Connect to MongoDB
const connectDB = async () => {
  try {
    console.log(
      'MongoDB URI:',
      process.env.MONGO_URI ? 'Found' : 'Missing'
    );

    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected successfully!');

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
  }
};

connectDB();
