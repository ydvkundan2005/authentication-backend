
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

// User registration
export async function signup(req, res, next) {
  try {
    const { full_name, email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await pool.execute(
      `INSERT INTO users (full_name, email, password)
       VALUES (?, ?, ?)`,
      [full_name.trim(), normalizedEmail, hashedPassword]
    );

    const [createdUsers] = await pool.execute(
      `SELECT id, full_name, email, created_at, updated_at
       FROM users
       WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: {
        user: createdUsers[0],
      },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    next(error);
  }
}

// User login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    // Find the registered user.
    const [users] = await pool.execute(
      `SELECT id, full_name, email, password
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [normalizedEmail]
    );

    const user = users[0];

    // Use the same error for unknown emails and incorrect passwords.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Verify the submitted password against the bcrypt hash.
    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Verify JWT configuration.
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret || jwtSecret.length < 32) {
      throw new Error('JWT_SECRET is missing or too short.');
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || '1d';

    // Generate the authentication token.
    const token = jwt.sign(
      {
        sub: String(user.id),
      },
      jwtSecret,
      {
        expiresIn,
        algorithm: 'HS256',
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        token_type: 'Bearer',
        expires_in: expiresIn,
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
