const { testConnection, initializeDatabase } = require('./database');
const { hashPassword, generateToken } = require('../middleware/auth');
const { pool } = require('./database');

async function initializeSystem() {
  try {
    console.log('🚀 Initializing SpamSafe Analyzer system...');

    // Test database connection
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('❌ Database connection failed. Please check your configuration.');
      process.exit(1);
    }

    // Initialize database tables
    await initializeDatabase();

    // Create default admin user if it doesn't exist
    await createDefaultAdmin();

    console.log('✅ System initialization completed successfully!');
    console.log('📝 Default admin credentials:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   ⚠️  Please change the default password after first login!');

  } catch (error) {
    console.error('❌ System initialization failed:', error);
    process.exit(1);
  }
}

async function createDefaultAdmin() {
  try {
    // Check if admin user already exists
    const [existingAdmins] = await pool.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      ['admin', 'admin@spamsafe.local']
    );

    if (existingAdmins.length > 0) {
      console.log('ℹ️  Admin user already exists, skipping creation.');
      return;
    }

    // Create admin user
    const passwordHash = await hashPassword('admin123');
    
    const [userResult] = await pool.execute(
      'INSERT INTO users (username, email, password_hash, status) VALUES (?, ?, ?, ?)',
      ['admin', 'admin@spamsafe.local', passwordHash, 'Active']
    );

    const adminUserId = userResult.insertId;

    // Get admin role
    const [roleResult] = await pool.execute(
      'SELECT id FROM roles WHERE role_name = ?',
      ['admin']
    );

    if (roleResult.length > 0) {
      // Assign admin role
      await pool.execute(
        'INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)',
        [adminUserId, roleResult[0].id]
      );
    }

    console.log('✅ Default admin user created successfully.');

  } catch (error) {
    console.error('❌ Failed to create default admin user:', error);
    throw error;
  }
}

// Run initialization if this file is executed directly
if (require.main === module) {
  initializeSystem()
    .then(() => {
      console.log('🎉 SpamSafe Analyzer is ready to use!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Initialization failed:', error);
      process.exit(1);
    });
}

module.exports = {
  initializeSystem,
  createDefaultAdmin,
}; 