"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert(
      "roles",
      [
        {
          role_name: "admin",
          description: "Administrator with full system access",
          module: "System",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          role_name: "analyst",
          description:
            "Security analyst with analysis and reporting permissions",
          module: "Analysis",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          role_name: "user",
          description: "Regular user with basic analysis permissions",
          module: "Analysis",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          role_name: "viewer",
          description: "Read-only user with limited access",
          module: "Reports",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("roles", null, {});
  },
};
