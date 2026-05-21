const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const db = require('./db');
const { authenticateToken, SECRET_KEY } = require('./middleware');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Task Manager API Running');
});

// REGISTER

app.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  db.run(
    `
    INSERT INTO users (username, email, password)
    VALUES (?, ?, ?)
  `,
    [username, email, hashedPassword],
    function (err) {
      if (err) {
        return res.status(400).json({
          message: 'User already exists'
        });
      }

      res.json({
        message: 'User registered successfully'
      });
    }
  );
});

// LOGIN

app.post('/login', (req, res) => {
  const { email, password } = req.body;

  db.get(
    `
    SELECT * FROM users WHERE email = ?
  `,
    [email],
    async (err, user) => {
      if (!user) {
        return res.status(400).json({
          message: 'User not found'
        });
      }

      const validPassword = await bcrypt.compare(
        password,
        user.password
      );

      if (!validPassword) {
        return res.status(400).json({
          message: 'Invalid password'
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email
        },
        SECRET_KEY,
        { expiresIn: '1d' }
      );

      res.json({ token });
    }
  );
});

// CREATE TASK

app.post('/tasks', authenticateToken, (req, res) => {
  const { title, description, status, priority } = req.body;

  db.run(
    `
    INSERT INTO tasks
    (title, description, status, priority, userId)
    VALUES (?, ?, ?, ?, ?)
  `,
    [
      title,
      description,
      status,
      priority,
      req.user.id
    ],
    function (err) {
      if (err) {
        return res.status(500).json({
          message: err.message
        });
      }

      res.json({
        message: 'Task created successfully'
      });
    }
  );
});

// GET TASKS

app.get('/tasks', authenticateToken, (req, res) => {
  db.all(
    `
    SELECT * FROM tasks WHERE userId = ?
  `,
    [req.user.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: err.message
        });
      }

      res.json(rows);
    }
  );
});

// EDIT TASK

app.put('/tasks/:id', authenticateToken, (req, res) => {
  const { title, description, status, priority } = req.body;

  db.run(
    `
    UPDATE tasks
    SET title = ?, description = ?, status = ?, priority = ?
    WHERE id = ? AND userId = ?
    `,
    [title, description, status, priority, req.params.id, req.user.id],
    function (err) {
      if (err) {
        return res.status(500).json({
          message: err.message
        });
      }

      res.json({
        message: 'Task updated successfully'
      });
    }
  );
});

// DELETE TASK

app.delete('/tasks/:id', authenticateToken, (req, res) => {
  db.run(
    `
    DELETE FROM tasks
    WHERE id = ? AND userId = ?
  `,
    [req.params.id, req.user.id],
    function (err) {
      if (err) {
        return res.status(500).json({
          message: err.message
        });
      }

      res.json({
        message: 'Task deleted'
      });
    }
  );
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});