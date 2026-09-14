const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Attendance = sequelize.define('Attendance', {
  id:         { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  employeeId: { type: DataTypes.INTEGER, allowNull: false },
  ngay:       { type: DataTypes.DATEONLY, allowNull: false },
  gioVao:     { type: DataTypes.STRING(5) },
  gioRa:      { type: DataTypes.STRING(5) },
  loai:       { type: DataTypes.ENUM('Đi làm', 'Nghỉ phép', 'Nghỉ ốm', 'Nghỉ lễ', 'Công tác', 'Vắng'), defaultValue: 'Đi làm' },
  soGio:      { type: DataTypes.DECIMAL(4, 1), defaultValue: 8 },
  ghiChu:     { type: DataTypes.TEXT },
}, { tableName: 'attendance' });

module.exports = Attendance;
