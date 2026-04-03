const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_dev_secret';

function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ success: false, data: null, message: "Name is required" });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
        return res.status(400).json({ success: false, data: null, message: "Valid email is required" });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ success: false, data: null, message: "Password must be at least 6 characters" });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ success: false, data: null, message: 'Email already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    
    const result = db.prepare(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
    ).run(name, email, hashedPassword);

    const user = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      success: true,
      data: { token, user },
      message: 'User registered successfully'
    });
  } catch (err) {
    next(err);
  }
}

function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, data: null, message: "Email and password are required" });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ success: false, data: null, message: 'Invalid credentials' });
    }

    const valid = bcrypt.compareSync(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, data: null, message: 'Invalid credentials' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
         success: false,
         data: null,
         message: 'Account is inactive'
      });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          created_at: user.created_at,
        }
      },
      message: 'Login successful'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
