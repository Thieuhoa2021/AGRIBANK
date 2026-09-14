const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Salary = sequelize.define('Salary', {
  id:           { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  employeeId:   { type: DataTypes.INTEGER, allowNull: false },
  thang:        { type: DataTypes.INTEGER, allowNull: false },
  nam:          { type: DataTypes.INTEGER, allowNull: false },
  luongCoBan:   { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  phuCap:       { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  thuong:       { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  khauTru:      { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  bhxh:         { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  bhyt:         { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  tncn:         { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  soNgayLam:    { type: DataTypes.DECIMAL(4, 1), defaultValue: 22 },
  luongThucNhan:{ type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  trangThai:    { type: DataTypes.ENUM('Chờ duyệt', 'Đã duyệt', 'Đã thanh toán'), defaultValue: 'Chờ duyệt' },
  ghiChu:       { type: DataTypes.TEXT },
}, { tableName: 'salaries' });

module.exports = Salary;
