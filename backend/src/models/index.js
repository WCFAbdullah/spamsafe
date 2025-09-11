const User = require('./User');
const Role = require('./Role');
const Permission = require('./Permission');
const Analysis = require('./Analysis');
const Report = require('./Report');
const UserRole = require('./UserRole');
const RolePermission = require('./RolePermission');

// User - Role (Many-to-Many through UserRole)
User.belongsToMany(Role, {
  through: UserRole,
  foreignKey: 'user_id',
  otherKey: 'role_id',
  as: 'roles'
});

Role.belongsToMany(User, {
  through: UserRole,
  foreignKey: 'role_id',
  otherKey: 'user_id',
  as: 'users'
});

// Role - Permission (Many-to-Many through RolePermission)
Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: 'role_id',
  otherKey: 'permission_id',
  as: 'permissions'
});

Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: 'permission_id',
  otherKey: 'role_id',
  as: 'roles'
});

// User - Analysis (One-to-Many)
User.hasMany(Analysis, {
  foreignKey: 'user_id',
  as: 'analyses'
});

Analysis.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Analysis - Report (One-to-One)
Analysis.hasOne(Report, {
  foreignKey: 'analysis_id',
  as: 'report'
});

Report.belongsTo(Analysis, {
  foreignKey: 'analysis_id',
  as: 'analysis'
});

// Self-referential associations for created_by/updated_by
User.hasMany(User, {
  foreignKey: 'created_by',
  as: 'createdUsers'
});

User.hasMany(User, {
  foreignKey: 'updated_by',
  as: 'updatedUsers'
});

User.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

User.belongsTo(User, {
  foreignKey: 'updated_by',
  as: 'updater'
});

// Similar associations for other models
Role.hasMany(Role, {
  foreignKey: 'created_by',
  as: 'createdRoles'
});

Role.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

Permission.hasMany(Permission, {
  foreignKey: 'created_by',
  as: 'createdPermissions'
});

Permission.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

Analysis.hasMany(Analysis, {
  foreignKey: 'created_by',
  as: 'createdAnalyses'
});

Analysis.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

Report.hasMany(Report, {
  foreignKey: 'created_by',
  as: 'createdReports'
});

Report.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

module.exports = {
  User,
  Role,
  Permission,
  Analysis,
  Report,
  UserRole,
  RolePermission
}; 