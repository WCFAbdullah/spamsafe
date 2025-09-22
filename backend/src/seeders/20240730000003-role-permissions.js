'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Get role and permission IDs
    const roles = await queryInterface.sequelize.query(
      'SELECT id, role_name FROM roles',
      { type: Sequelize.QueryTypes.SELECT }
    );
    
    const permissions = await queryInterface.sequelize.query(
      'SELECT id, permission_name FROM permissions',
      { type: Sequelize.QueryTypes.SELECT }
    );

    const roleMap = {};
    const permissionMap = {};
    
    roles.forEach(role => {
      roleMap[role.role_name] = role.id;
    });
    
    permissions.forEach(permission => {
      permissionMap[permission.permission_name] = permission.id;
    });

    const rolePermissions = [];

    // Admin role - all permissions
    Object.values(permissionMap).forEach(permissionId => {
      rolePermissions.push({
        role_id: roleMap['admin'],
        permission_id: permissionId,
        created_at: new Date()
      });
    });

    // Analyst role - analysis and reporting permissions
    const analystPermissions = [
      'analyze_url',
      'view_analyses',
      'view_reports',
      'export_reports',
      'view_analytics'
    ];
    
    analystPermissions.forEach(permissionName => {
      rolePermissions.push({
        role_id: roleMap['analyst'],
        permission_id: permissionMap[permissionName],
        created_at: new Date()
      });
    });

    // User role - basic analysis permissions
    const userPermissions = [
      'analyze_url',
      'view_analyses',
      'view_reports'
    ];
    
    userPermissions.forEach(permissionName => {
      rolePermissions.push({
        role_id: roleMap['user'],
        permission_id: permissionMap[permissionName],
        created_at: new Date()
      });
    });

    // Viewer role - read-only permissions
    const viewerPermissions = [
      'view_reports',
      'view_analytics'
    ];
    
    viewerPermissions.forEach(permissionName => {
      rolePermissions.push({
        role_id: roleMap['viewer'],
        permission_id: permissionMap[permissionName],
        created_at: new Date()
      });
    });

    await queryInterface.bulkInsert('role_permissions', rolePermissions, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('role_permissions', null, {});
  }
}; 