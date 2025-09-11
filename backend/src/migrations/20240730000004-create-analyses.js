'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('analyses', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      file_name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      file_path: {
        type: Sequelize.STRING(500),
        allowNull: false
      },
      file_size: {
        type: Sequelize.BIGINT,
        allowNull: true
      },
      file_type: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      file_hash: {
        type: Sequelize.STRING(64),
        allowNull: true
      },
      original_filename: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('Pending', 'Processing', 'Completed', 'Failed', 'Cancelled'),
        defaultValue: 'Pending'
      },
      threat_type: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      severity: {
        type: Sequelize.ENUM('Low', 'Medium', 'High', 'Critical'),
        defaultValue: 'Low'
      },
      confidence_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      report_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      sandbox_output: {
        type: Sequelize.JSON,
        allowNull: true
      },
      api_results: {
        type: Sequelize.JSON,
        allowNull: true
      },
      static_analysis: {
        type: Sequelize.JSON,
        allowNull: true
      },
      dynamic_analysis: {
        type: Sequelize.JSON,
        allowNull: true
      },
      metadata_analysis: {
        type: Sequelize.JSON,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      updated_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add indexes for better performance
    await queryInterface.addIndex('analyses', ['file_hash']);
    await queryInterface.addIndex('analyses', ['file_type']);
    await queryInterface.addIndex('analyses', ['status']);
    await queryInterface.addIndex('analyses', ['user_id']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('analyses');
  }
}; 