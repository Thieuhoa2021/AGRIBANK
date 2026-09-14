const { Op } = require('sequelize');
const ExcelJS = require('exceljs');
const Employee = require('../models/Employee');

exports.getAll = async (req, res) => {
  try {
    const { phongBan, chiNhanh, trangThai, search, page = 1, limit = 20 } = req.query;
    const where = {};

    if (phongBan)  where.phongBan  = phongBan;
    if (chiNhanh)  where.chiNhanh  = chiNhanh;
    if (trangThai) where.trangThai = trangThai;
    if (search) {
      where[Op.or] = [
        { hoTen:      { [Op.like]: `%${search}%` } },
        { maNhanVien: { [Op.like]: `%${search}%` } },
        { soDienThoai:{ [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Employee.findAndCountAll({
      where, order: [['hoTen', 'ASC']], limit: parseInt(limit), offset,
    });

    res.json({ success: true, data: rows, total: count, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const emp = await Employee.findByPk(req.params.id);
    if (!emp) return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên' });
    res.json({ success: true, data: emp });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const emp = await Employee.create(req.body);
    res.status(201).json({ success: true, data: emp, message: 'Thêm nhân viên thành công' });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError')
      return res.status(400).json({ success: false, message: 'Mã nhân viên đã tồn tại' });
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const emp = await Employee.findByPk(req.params.id);
    if (!emp) return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên' });
    await emp.update(req.body);
    res.json({ success: true, data: emp, message: 'Cập nhật thành công' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const emp = await Employee.findByPk(req.params.id);
    if (!emp) return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên' });
    await emp.update({ trangThai: 'Nghỉ việc' });
    res.json({ success: true, message: 'Đã cập nhật trạng thái nghỉ việc' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const total    = await Employee.count();
    const active   = await Employee.count({ where: { trangThai: 'Đang làm' } });
    const inactive = await Employee.count({ where: { trangThai: 'Nghỉ việc' } });
    const thai     = await Employee.count({ where: { trangThai: 'Thai sản' } });

    const byDept = await Employee.findAll({
      attributes: ['phongBan', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'soNguoi']],
      where: { trangThai: 'Đang làm' },
      group: ['phongBan'],
      order: [[require('sequelize').literal('soNguoi'), 'DESC']],
    });

    res.json({ success: true, data: { total, active, inactive, thai, byDept } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.exportExcel = async (req, res) => {
  try {
    const employees = await Employee.findAll({ order: [['phongBan', 'ASC'], ['hoTen', 'ASC']] });
    const workbook  = new ExcelJS.Workbook();
    const sheet     = workbook.addWorksheet('Danh sách nhân viên');

    sheet.addRow(['AGRIBANK - DANH SÁCH NHÂN VIÊN']).font = { bold: true, size: 14 };
    sheet.addRow([]);

    const header = sheet.addRow(['Mã NV', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'CMND/CCCD',
      'Điện thoại', 'Phòng ban', 'Chức vụ', 'Chi nhánh', 'Ngày vào làm', 'Lương CB', 'Trạng thái']);
    header.font = { bold: true };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF003366' } };
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };

    sheet.columns = [
      { key: 'maNhanVien',  width: 12 },
      { key: 'hoTen',       width: 28 },
      { key: 'ngaySinh',    width: 14 },
      { key: 'gioiTinh',    width: 10 },
      { key: 'cmnd',        width: 15 },
      { key: 'soDienThoai', width: 15 },
      { key: 'phongBan',    width: 22 },
      { key: 'chucVu',      width: 22 },
      { key: 'chiNhanh',    width: 20 },
      { key: 'ngayVaoLam',  width: 14 },
      { key: 'luongCoBan',  width: 16 },
      { key: 'trangThai',   width: 15 },
    ];

    employees.forEach(e => {
      sheet.addRow({
        maNhanVien: e.maNhanVien, hoTen: e.hoTen, ngaySinh: e.ngaySinh,
        gioiTinh: e.gioiTinh, cmnd: e.cmnd, soDienThoai: e.soDienThoai,
        phongBan: e.phongBan, chucVu: e.chucVu, chiNhanh: e.chiNhanh,
        ngayVaoLam: e.ngayVaoLam, luongCoBan: Number(e.luongCoBan), trangThai: e.trangThai,
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=danh-sach-nhan-vien.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
