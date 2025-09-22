const express = require('express');
const { authenticateToken, checkPermission } = require('../middleware/auth');
const userController = require('../controllers/userController');

const router = express.Router();

// Get all users (admin only)
router.get('/', authenticateToken, checkPermission('manage_users'), userController.getAllUsers);

// Get user by ID (admin only)
router.get('/:userId', authenticateToken, checkPermission('manage_users'), userController.getUserById);

// Create new user (admin only)
router.post('/', authenticateToken, checkPermission('manage_users'), userController.createUser);

// Update user (admin only)
router.put('/:userId', authenticateToken, checkPermission('manage_users'), userController.updateUser);

// Delete user (admin only)
router.delete('/:userId', authenticateToken, checkPermission('manage_users'), userController.deleteUser);

// Get all roles (admin only)
router.get('/roles/all', authenticateToken, checkPermission('manage_roles'), async (req, res) => {
  try {
    const { Role } = require('../models');
    const roles = await Role.findAll({
      order: [['role_name', 'ASC']]
    });
    res.json(roles);
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json({
      error: 'Failed to fetch roles',
      message: 'Internal server error'
    });
  }
});

// Get all permissions (admin only)
router.get('/permissions/all', authenticateToken, checkPermission('manage_roles'), async (req, res) => {
  try {
    const { Permission } = require('../models');
    const permissions = await Permission.findAll({
      order: [['permission_name', 'ASC']]
    });
    res.json(permissions);
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({
      error: 'Failed to fetch permissions',
      message: 'Internal server error'
    });
  }
});

// Get user statistics (admin only)
router.get('/stats/overview', authenticateToken, checkPermission('view_analytics'), userController.getUserStats);

// Reset user password (admin only)
router.post('/:userId/reset-password', authenticateToken, checkPermission('manage_users'), userController.resetPassword);

// Unlock user account (admin only)
router.post('/:userId/unlock', authenticateToken, checkPermission('manage_users'), userController.unlockAccount);

module.exports = router; 