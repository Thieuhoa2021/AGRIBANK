const { Op, fn, col, literal } = require('sequelize');
const Employee     = require('../models/Employee');
const Attendance   = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');
const Salary       = require('../models/Salary');

exports.getStats = async (req, res) => {
  try {
    const today     = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().getMonth() + 1;
    const thisYear  = new Date().getFullYear();

    const [totalEmp, activeEmp, todayAttend, pendingLeave] = await Promise.all([
      Employee.count(),
      Employee.count({ where: { trangThai: 'Đang làm' } }),
      Attendance.count({ where: { ngay: today, loai: 'Đi làm' } }),
      LeaveRequest.count({ where: { trangThai: 'Chờ duyệt' } }),
    ]);

    const byDept = await Employee.findAll({
      attributes: ['phongBan', [fn('COUNT', col('id')), 'count']],
      where: { trangThai: 'Đang làm' },
      group: ['phongBan'],
      order: [[literal('count'), 'DESC']],
    });

    const byBranch = await Employee.findAll({
      attributes: ['chiNhanh', [fn('COUNT', col('id')), 'count']],
      where: { trangThai: 'Đang làm' },
      group: ['chiNhanh'],
      order: [[literal('count'), 'DESC']],
    });

    const salaryStats = await Salary.findAll({
      where: { thang: thisMonth, nam: thisYear },
      attributes: [
        [fn('SUM', col('luongThucNhan')), 'tongLuong'],
        [fn('AVG', col('luongThucNhan')), 'trungBinhLuong'],
        [fn('COUNT', col('id')), 'soNhanVien'],
      ],
    });

    const recentLeaves = await LeaveRequest.findAll({
      where: { trangThai: 'Chờ duyệt' },
      include: [{ model: Employee, as: 'employee', attributes: ['hoTen', 'phongBan'] }],
      limit: 5,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        totalEmp, activeEmp, todayAttend, pendingLeave,
        byDept:   byDept.map(d => ({ name: d.phongBan || 'Chưa phân', value: parseInt(d.dataValues.count) })),
        byBranch: byBranch.map(b => ({ name: b.chiNhanh || 'Chưa phân', value: parseInt(b.dataValues.count) })),
        salary: salaryStats[0]?.dataValues || {},
        recentLeaves,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
