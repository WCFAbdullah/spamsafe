const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/sequelize");

const Report = sequelize.define(
  "Report",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    analysis_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "analyses",
        key: "id",
      },
    },
    report_data: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    report_path: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    report_type: {
      type: DataTypes.ENUM("JSON", "PDF", "HTML", "CSV"),
      defaultValue: "JSON",
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    },
    updated_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    },
  },
  {
    tableName: "reports",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    // No additional indexes to avoid MySQL key limit
  }
);

module.exports = Report;
