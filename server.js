const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT) || 3306,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize Database Table
async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();
    
    // Create tasks table if it doesn't exist
    await connection.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Database table initialized');
    connection.release();
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
}

// Initialize on startup
initializeDatabase();

// Routes - CRUD Operations

// GET all tasks
app.get('/api/tasks', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM tasks ORDER BY createdAt DESC'
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single task
app.get('/api/tasks/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM tasks WHERE id = ?',
      [req.params.id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// CREATE task
app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description, completed } = req.body;
    
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }
    
    const [result] = await pool.query(
      'INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)',
      [title.trim(), description || '', completed || false]
    );
    
    const [newTask] = await pool.query(
      'SELECT * FROM tasks WHERE id = ?',
      [result.insertId]
    );
    
    res.status(201).json({ success: true, data: newTask[0] });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// UPDATE task
app.put('/api/tasks/:id', async (req, res) => {
  try {
    const { title, description, completed } = req.body;
    const taskId = req.params.id;
    
    // Check if task exists
    const [existing] = await pool.query(
      'SELECT * FROM tasks WHERE id = ?',
      [taskId]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    
    // Update task
    await pool.query(
      'UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ?',
      [
        title !== undefined ? title : existing[0].title,
        description !== undefined ? description : existing[0].description,
        completed !== undefined ? completed : existing[0].completed,
        taskId
      ]
    );
    
    // Get updated task
    const [updated] = await pool.query(
      'SELECT * FROM tasks WHERE id = ?',
      [taskId]
    );
    
    res.json({ success: true, data: updated[0] });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE task
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const taskId = req.params.id;
    
    // Check if task exists
    const [existing] = await pool.query(
      'SELECT * FROM tasks WHERE id = ?',
      [taskId]
    );
    
    if (existing.length === 0) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    
    await pool.query('DELETE FROM tasks WHERE id = ?', [taskId]);
    
    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    // Test database connection
    await pool.query('SELECT 1');
    res.json({ success: true, message: 'API is running and database is connected!' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database connection failed: ' + error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Using MySQL database: ${process.env.DB_NAME}`);
});