const LeaveRequest = require('../models/LeaveRequest');
const Employee     = require('../models/Employee');

exports.getAll = async (req, res) => {
  try {
    const { trangThai, employeeId } = req.query;
    const where = {};
    if (trangThai)  where.trangThai  = trangThai;
    if (employeeId) where.employeeId = employeeId;

    const records = await LeaveRequest.findAll({
      where,
      include: [{ model: Employee, as: 'employee', attributes: ['maNhanVien', 'hoTen', 'phongBan', 'chiNhanh'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const record = await LeaveRequest.create(req.body);
    res.status(201).json({ success: true, data: record, message: 'Gửi đơn xin nghỉ thành công' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.approve = async (req, res) => {
  try {
    const record = await LeaveRequest.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Không tìm thấy đơn' });

    const { trangThai, ghiChuDuyet } = req.body;
    await record.update({ trangThai, ghiChuDuyet, nguoiDuyet: req.user.hoTen });
    res.json({ success: true, data: record, message: `Đã ${trangThai === 'Đã duyệt' ? 'duyệt' : 'từ chối'} đơn` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const record = await LeaveRequest.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Không tìm thấy đơn' });
    if (record.trangThai !== 'Chờ duyệt')
      return res.status(400).json({ success: false, message: 'Chỉ có thể xóa đơn đang chờ duyệt' });
    await record.destroy();
    res.json({ success: true, message: 'Đã xóa đơn xin nghỉ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
