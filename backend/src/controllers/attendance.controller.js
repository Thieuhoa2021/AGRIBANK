const { Op } = require('sequelize');
const Attendance = require('../models/Attendance');
const Employee   = require('../models/Employee');

exports.getByMonth = async (req, res) => {
  try {
    const { thang, nam, employeeId, phongBan } = req.query;
    const month = parseInt(thang) || new Date().getMonth() + 1;
    const year  = parseInt(nam)   || new Date().getFullYear();

    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate   = new Date(year, month, 0).toISOString().split('T')[0];

    const where = { ngay: { [Op.between]: [startDate, endDate] } };
    if (employeeId) where.employeeId = employeeId;

    const records = await Attendance.findAll({
      where,
      include: [{
        model: Employee, as: 'employee',
        attributes: ['id', 'maNhanVien', 'hoTen', 'phongBan', 'chiNhanh'],
        where: phongBan ? { phongBan } : {},
      }],
      order: [['ngay', 'ASC']],
    });

    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.checkin = async (req, res) => {
  try {
    const { employeeId, ngay, gioVao, gioRa, loai, ghiChu } = req.body;
    const today = ngay || new Date().toISOString().split('T')[0];

    const [record, created] = await Attendance.findOrCreate({
      where: { employeeId, ngay: today },
      defaults: { employeeId, ngay: today, gioVao, gioRa, loai: loai || 'Đi làm', ghiChu },
    });

    if (!created) await record.update({ gioVao, gioRa, loai, ghiChu });

    res.json({ success: true, data: record, message: created ? 'Đã chấm công' : 'Đã cập nhật' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const record = await Attendance.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi' });
    await record.update(req.body);
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSummary = async (req, res) => {
  try {
    const { thang, nam } = req.query;
    const month = parseInt(thang) || new Date().getMonth() + 1;
    const year  = parseInt(nam)   || new Date().getFullYear();

    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate   = new Date(year, month, 0).toISOString().split('T')[0];

    const employees = await Employee.findAll({ where: { trangThai: 'Đang làm' } });
    const allRecords = await Attendance.findAll({
      where: { ngay: { [Op.between]: [startDate, endDate] } },
    });

    const summary = employees.map(emp => {
      const recs     = allRecords.filter(r => r.employeeId === emp.id);
      const diLam    = recs.filter(r => r.loai === 'Đi làm').length;
      const nghiPhep = recs.filter(r => r.loai === 'Nghỉ phép').length;
      const nghiOm   = recs.filter(r => r.loai === 'Nghỉ ốm').length;
      const vang     = recs.filter(r => r.loai === 'Vắng').length;
      return { ...emp.toJSON(), diLam, nghiPhep, nghiOm, vang, tongNgayLam: diLam };
    });

    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
