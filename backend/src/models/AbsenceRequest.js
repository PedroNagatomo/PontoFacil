const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AbsenceRequest = sequelize.define(
  "AbsenceRequest",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
    },
    type: {
      type: DataTypes.ENUM("sick_leave", "vacation", "personal", "other"),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "approved", "rejected"),
      defaultValue: "pending",
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    document: {
      type: DataTypes.STRING,
      allowNull: true, // URL ou caminho do arquivo
    },
    adminNotes: {
      type: DataTypes.TEXT,
      allowNull: true, // Observações do admin ao aprovar/recusar
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    approvedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "Users",
        key: "id",
      },
    },
  },
  {
    tableName: "absencerequests",
  }
);

module.exports = AbsenceRequest;
