const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id:       { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  username: { type: DataTypes.STRING(50), unique: true, allowNull: false },
  password: { type: DataTypes.STRING(255), allowNull: false },
  hoTen:    { type: DataTypes.STRING(100), allowNull: false },
  email:    { type: DataTypes.STRING(100) },
  role:     { type: DataTypes.ENUM('admin', 'hr', 'employee'), defaultValue: 'employee' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'users' });

module.exports = User;
