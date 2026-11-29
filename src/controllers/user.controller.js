import pool from '../config/database.js';

// GET /api/users/profile
export async function getProfile(req, res, next) {
  try {
    const [users] = await pool.execute(
      `SELECT id, full_name, email, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully.',
      data: {
        user: users[0],
      },
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/users/profile
export async function updateProfile(req, res, next) {
  try {
    const { full_name } = req.body;

    await pool.execute(
      'UPDATE users SET full_name = ? WHERE id = ?',
      [full_name.trim(), req.user.id]
    );

    const [users] = await pool.execute(
      `SELECT id, full_name, email, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        user: users[0],
      },
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/users/profile
export async function deleteProfile(req, res, next) {
  try {
    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User account deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
