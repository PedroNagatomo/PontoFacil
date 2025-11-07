const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TimeRecord = sequelize.define('TimeRecord', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('entry', 'lunch_start', 'lunch_end', 'exit'),
    allowNull: false
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'timerecords' // Nome explícito da tabela
});

module.exports = TimeRecord;