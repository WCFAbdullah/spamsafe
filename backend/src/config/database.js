require("dotenv").config();

module.exports = {
  development: {
    username: process.env.DB_USER || "spamsafe_user",
    password: process.env.DB_PASSWORD || "spamsafe_password",
    database: process.env.DB_NAME || "spamsafe_db",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    logging: console.log,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    dialectOptions: {
      // Increase sort buffer size to handle complex queries
      connectTimeout: 60000,
      acquireTimeout: 60000,
      timeout: 60000,
      // Set MySQL session variables
      init: {
        SET: {
          'sort_buffer_size': '2097152', // 2MB
          'join_buffer_size': '2097152', // 2MB
          'read_buffer_size': '1048576', // 1MB
          'read_rnd_buffer_size': '2097152', // 2MB
        }
      }
    },
    define: {
      timestamps: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  test: {
    username: process.env.DB_USER || "spamsafe_user",
    password: process.env.DB_PASSWORD || "spamsafe_password",
    database: process.env.DB_NAME_TEST || "spamsafe_test_db",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    dialectOptions: {
      // Increase sort buffer size to handle complex queries
      connectTimeout: 60000,
      acquireTimeout: 60000,
      timeout: 60000,
      // Set MySQL session variables
      init: {
        SET: {
          'sort_buffer_size': '4194304', // 4MB for production
          'join_buffer_size': '4194304', // 4MB for production
          'read_buffer_size': '2097152', // 2MB for production
          'read_rnd_buffer_size': '4194304', // 4MB for production
        }
      }
    },
    define: {
      timestamps: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
};
