'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('reports', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      analysis_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'analyses',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      report_data: {
        type: Sequelize.JSON,
        allowNull: false
      },
      report_path: {
        type: Sequelize.STRING(500),
        allowNull: true
      },
      report_type: {
        type: Sequelize.ENUM('JSON', 'PDF', 'HTML', 'CSV'),
        defaultValue: 'JSON'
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

    // No additional indexes to avoid MySQL key limit
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('reports');
  }
}; 