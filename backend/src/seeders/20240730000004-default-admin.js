"use strict";

const bcrypt = require("bcryptjs");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create default admin user
    await queryInterface.bulkInsert(
      "users",
      [
        {
          username: "admin",
          email: "admin@spamsafe.com",
          password_hash: await bcrypt.hash("admin123", 12),
          status: "Active",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );

    // Get admin user ID and admin role ID
    const adminUser = await queryInterface.sequelize.query(
      "SELECT id FROM users WHERE username = ?",
      {
        replacements: ["admin"],
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    const adminUserId = adminUser[0].id;
    const adminRole = await queryInterface.sequelize.query(
      "SELECT id FROM roles WHERE role_name = ?",
      {
        replacements: ["admin"],
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    if (adminRole.length > 0) {
      // Assign admin role to admin user
      await queryInterface.bulkInsert(
        "user_roles",
        [
          {
            user_id: adminUserId,
            role_id: adminRole[0].id,
            created_at: new Date(),
          },
        ],
        {}
      );
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove admin user
    await queryInterface.bulkDelete("users", { username: "admin" }, {});
  },
};
