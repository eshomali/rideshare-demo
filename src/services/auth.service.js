const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const config = require('../config/config');

class AuthService {
  async register(userData) {
    const { email, password, name, role } = userData;
    
    // Check if user exists
    const existingUser = await db.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );
    
    if (existingUser.rows.length > 0) {
      throw { type: 'ValidationError', message: 'Email already registered' };
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const result = await db.query(
      'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, name, role',
      [email, hashedPassword, name, role]
    );
    
    return result.rows[0];
  }
  
  async login(email, password) {
    // Find user
    const result = await db.query(
      'SELECT id, email, password, name, role FROM users WHERE email = $1',
      [email]
    );
    
    if (result.rows.length === 0) {
      throw { type: 'UnauthorizedError', message: 'Invalid credentials' };
    }
    
    const user = result.rows[0];
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw { type: 'UnauthorizedError', message: 'Invalid credentials' };
    }
    
    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
    
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    };
  }
}

module.exports = new AuthService();