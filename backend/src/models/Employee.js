const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Employee = sequelize.define('Employee', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  maNhanVien:  { type: DataTypes.STRING(20), unique: true, allowNull: false },
  hoTen:       { type: DataTypes.STRING(100), allowNull: false },
  ngaySinh:    { type: DataTypes.DATEONLY },
  gioiTinh:    { type: DataTypes.ENUM('Nam', 'Nữ', 'Khác'), defaultValue: 'Nam' },
  cmnd:        { type: DataTypes.STRING(12) },
  soDienThoai: { type: DataTypes.STRING(15) },
  email:       { type: DataTypes.STRING(100) },
  diaChi:      { type: DataTypes.TEXT },
  phongBan:    { type: DataTypes.STRING(100) },
  chucVu:      { type: DataTypes.STRING(100) },
  chiNhanh:    { type: DataTypes.STRING(100) },
  trinhDo:     { type: DataTypes.STRING(50) },
  ngayVaoLam:  { type: DataTypes.DATEONLY },
  loaiHopDong: { type: DataTypes.STRING(50), defaultValue: 'Chính thức' },
  luongCoBan:  { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  phuCap:      { type: DataTypes.DECIMAL(15, 0), defaultValue: 0 },
  trangThai:   { type: DataTypes.ENUM('Đang làm', 'Nghỉ việc', 'Thai sản', 'Nghỉ phép dài hạn'), defaultValue: 'Đang làm' },
  ghiChu:      { type: DataTypes.TEXT },
}, { tableName: 'employees' });

module.exports = Employee;
