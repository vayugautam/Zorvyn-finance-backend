const db = require('../db/database');

function getAllUsers(req, res, next) {
  try {
    const { status } = req.query;

    let users;
    if (status) {
      users = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE status = ?')
                .all(status);
    } else {
      users = db.prepare('SELECT id, name, email, role, status, created_at FROM users')
                .all();
    }

    res.json({
      success: true,
      data: users,
      message: 'Users retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
}

function getUserById(req, res, next) {
  try {
    const { id } = req.params;
    const user = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user,
      message: 'User retrieved successfully'
    });
  } catch (err) {
    next(err);
  }
}

function updateUserRole(req, res, next) {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const validRoles = ['viewer', 'analyst', 'admin'];
    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
      });
    }

    const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'User not found'
      });
    }

    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    const updatedUser = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(id);

    res.json({
      success: true,
      data: updatedUser,
      message: 'User role updated successfully'
    });
  } catch (err) {
    next(err);
  }
}

function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['active', 'inactive'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'User not found'
      });
    }

    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, id);
    const updatedUser = db.prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?').get(id);

    res.json({
      success: true,
      data: updatedUser,
      message: 'User status updated successfully'
    });
  } catch (err) {
    next(err);
  }
}

function deleteUser(req, res, next) {
  try {
    const { id } = req.params;

    const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'User not found'
      });
    }

    db.prepare('DELETE FROM users WHERE id = ?').run(id);

    res.json({
      success: true,
      data: null,
      message: 'User deleted successfully'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  deleteUser
};
