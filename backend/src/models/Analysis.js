const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/sequelize");

const Analysis = sequelize.define(
  "Analysis",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    },
    file_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    file_path: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    file_size: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    file_type: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    file_hash: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    original_filename: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(
        "Pending",
        "Processing",
        "Completed",
        "Failed",
        "Cancelled"
      ),
      defaultValue: "Pending",
    },
    threat_type: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    severity: {
      type: DataTypes.ENUM("Low", "Medium", "High", "Critical"),
      allowNull: true,
    },
    confidence_score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 100,
      },
    },
    report_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "reports",
        key: "id",
      },
    },
    sandbox_output: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    api_results: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    static_analysis: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    dynamic_analysis: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    metadata_analysis: {
      type: DataTypes.JSON,
      allowNull: true,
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
    tableName: "analyses",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      {
        fields: ["file_hash"],
      },
      {
        fields: ["file_type"],
      },
      {
        fields: ["status"],
      },
      {
        fields: ["user_id"],
      },
    ],
  }
);

module.exports = Analysis;
