const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LeaveRequest = sequelize.define('LeaveRequest', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  employeeId:  { type: DataTypes.INTEGER, allowNull: false },
  loaiNghi:    { type: DataTypes.ENUM('Nghỉ phép năm', 'Nghỉ ốm', 'Nghỉ thai sản', 'Nghỉ không lương', 'Nghỉ bù'), defaultValue: 'Nghỉ phép năm' },
  ngayBatDau:  { type: DataTypes.DATEONLY, allowNull: false },
  ngayKetThuc: { type: DataTypes.DATEONLY, allowNull: false },
  soNgay:      { type: DataTypes.DECIMAL(4, 1), allowNull: false },
  lyDo:        { type: DataTypes.TEXT },
  trangThai:   { type: DataTypes.ENUM('Chờ duyệt', 'Đã duyệt', 'Từ chối'), defaultValue: 'Chờ duyệt' },
  nguoiDuyet:  { type: DataTypes.STRING(100) },
  ghiChuDuyet: { type: DataTypes.TEXT },
}, { tableName: 'leave_requests' });

module.exports = LeaveRequest;
