"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert(
      "permissions",
      [
        // User Management
        {
          permission_name: "manage_users",
          description: "Create, update, and delete users",
          module: "User Management",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          permission_name: "view_users",
          description: "View user information",
          module: "User Management",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          permission_name: "manage_roles",
          description: "Create, update, and delete roles",
          module: "Role Management",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          permission_name: "view_roles",
          description: "View role information",
          module: "Role Management",
          created_at: new Date(),
          updated_at: new Date(),
        },
        // Analysis
        {
          permission_name: "analyze_url",
          description: "Analyze URLs for threats",
          module: "Analysis",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          permission_name: "view_analyses",
          description: "View analysis results",
          module: "Analysis",
          created_at: new Date(),
          updated_at: new Date(),
        },
        // Reports
        {
          permission_name: "view_reports",
          description: "View analysis reports",
          module: "Reports",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          permission_name: "export_reports",
          description: "Export reports in various formats",
          module: "Reports",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          permission_name: "manage_reports",
          description: "Create, update, and delete reports",
          module: "Reports",
          created_at: new Date(),
          updated_at: new Date(),
        },
        // Analytics
        {
          permission_name: "view_analytics",
          description: "View system analytics and statistics",
          module: "Analytics",
          created_at: new Date(),
          updated_at: new Date(),
        },
        // System
        {
          permission_name: "manage_system",
          description: "Manage system settings and configuration",
          module: "System",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("permissions", null, {});
  },
};
