const { User, Role, Permission, UserRole, RolePermission } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

class UserController {
  // Get all users with pagination and filtering
  async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 10, search, status, role } = req.query;
      const offset = (page - 1) * limit;

      const whereClause = {};
      if (search) {
        whereClause[Op.or] = [
          { username: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ];
      }
      if (status) {
        whereClause.status = status;
      }

      const includeClause = [
        {
          model: Role,
          as: 'roles',
          through: { attributes: [] },
          include: [
            {
              model: Permission,
              as: 'permissions',
              through: { attributes: [] }
            }
          ]
        }
      ];

      if (role) {
        includeClause[0].where = { role_name: role };
      }

      const { count, rows: users } = await User.findAndCountAll({
        where: whereClause,
        include: includeClause,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      res.json({
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({
        error: 'Failed to fetch users',
        message: 'Internal server error'
      });
    }
  }

  // Get user by ID
  async getUserById(req, res) {
    try {
      const { userId } = req.params;

      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: 'roles',
            through: { attributes: [] },
            include: [
              {
                model: Permission,
                as: 'permissions',
                through: { attributes: [] }
              }
            ]
          }
        ]
      });

      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User not found'
        });
      }

      res.json(user);
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({
        error: 'Failed to fetch user',
        message: 'Internal server error'
      });
    }
  }

  // Create new user
  async createUser(req, res) {
    try {
      const { username, email, password, roleIds, status } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({
        where: {
          [Op.or]: [{ email }, { username }]
        }
      });

      if (existingUser) {
        return res.status(400).json({
          error: 'User already exists',
          message: 'User with this email or username already exists'
        });
      }

      // Create user
      const user = await User.create({
        username,
        email,
        password_hash: password,
        status: status || 'Active',
        created_by: req.user.id
      });

      // Assign roles if provided
      if (roleIds && roleIds.length > 0) {
        await user.setRoles(roleIds);
      }

      // Fetch user with roles
      const userWithRoles = await User.findByPk(user.id, {
        include: [
          {
            model: Role,
            as: 'roles',
            through: { attributes: [] }
          }
        ]
      });

      res.status(201).json({
        message: 'User created successfully',
        user: userWithRoles
      });
    } catch (error) {
      console.error('Create user error:', error);
      res.status(500).json({
        error: 'Failed to create user',
        message: 'Internal server error'
      });
    }
  }

  // Update user
  async updateUser(req, res) {
    try {
      const { userId } = req.params;
      const { username, email, status, roleIds } = req.body;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User not found'
        });
      }

      // Check if email/username is already taken by another user
      if (email || username) {
        const existingUser = await User.findOne({
          where: {
            [Op.or]: [
              email ? { email } : null,
              username ? { username } : null
            ].filter(Boolean),
            id: { [Op.ne]: userId }
          }
        });

        if (existingUser) {
          return res.status(400).json({
            error: 'User already exists',
            message: 'User with this email or username already exists'
          });
        }
      }

      // Update user
      await user.update({
        ...(username && { username }),
        ...(email && { email }),
        ...(status && { status }),
        updated_by: req.user.id
      });

      // Update roles if provided
      if (roleIds) {
        await user.setRoles(roleIds);
      }

      // Fetch updated user with roles
      const updatedUser = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: 'roles',
            through: { attributes: [] }
          }
        ]
      });

      res.json({
        message: 'User updated successfully',
        user: updatedUser
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({
        error: 'Failed to update user',
        message: 'Internal server error'
      });
    }
  }

  // Delete user
  async deleteUser(req, res) {
    try {
      const { userId } = req.params;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User not found'
        });
      }

      // Prevent self-deletion
      if (parseInt(userId) === req.user.id) {
        return res.status(400).json({
          error: 'Cannot delete self',
          message: 'You cannot delete your own account'
        });
      }

      await user.destroy();

      res.json({
        message: 'User deleted successfully'
      });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({
        error: 'Failed to delete user',
        message: 'Internal server error'
      });
    }
  }

  // Reset user password
  async resetPassword(req, res) {
    try {
      const { userId } = req.params;
      const { newPassword } = req.body;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User not found'
        });
      }

      await user.update({
        password_hash: newPassword,
        updated_by: req.user.id
      });

      res.json({
        message: 'Password reset successfully'
      });
    } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({
        error: 'Failed to reset password',
        message: 'Internal server error'
      });
    }
  }

  // Unlock user account
  async unlockAccount(req, res) {
    try {
      const { userId } = req.params;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User not found'
        });
      }

      await user.update({
        status: 'Active',
        failed_login_attempts: 0,
        updated_by: req.user.id
      });

      res.json({
        message: 'Account unlocked successfully'
      });
    } catch (error) {
      console.error('Unlock account error:', error);
      res.status(500).json({
        error: 'Failed to unlock account',
        message: 'Internal server error'
      });
    }
  }

  // Get user statistics
  async getUserStats(req, res) {
    try {
      const totalUsers = await User.count();
      const activeUsers = await User.count({ where: { status: 'Active' } });
      const inactiveUsers = await User.count({ where: { status: 'Inactive' } });
      const suspendedUsers = await User.count({ where: { status: 'Suspended' } });

      const recentUsers = await User.count({
        where: {
          created_at: {
            [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        }
      });

      res.json({
        totalUsers,
        activeUsers,
        inactiveUsers,
        suspendedUsers,
        recentUsers
      });
    } catch (error) {
      console.error('Get user stats error:', error);
      res.status(500).json({
        error: 'Failed to fetch user statistics',
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new UserController(); 