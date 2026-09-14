const Salary   = require('../models/Salary');
const Employee = require('../models/Employee');
const ExcelJS  = require('exceljs');

exports.getAll = async (req, res) => {
  try {
    const { thang, nam, trangThai } = req.query;
    const where = {};
    if (thang)     where.thang     = parseInt(thang);
    if (nam)       where.nam       = parseInt(nam);
    if (trangThai) where.trangThai = trangThai;

    const records = await Salary.findAll({
      where,
      include: [{ model: Employee, as: 'employee', attributes: ['maNhanVien', 'hoTen', 'phongBan', 'chiNhanh', 'chucVu'] }],
      order: [['nam', 'DESC'], ['thang', 'DESC']],
    });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.generate = async (req, res) => {
  try {
    const { thang, nam } = req.body;
    const employees = await Employee.findAll({ where: { trangThai: 'Đang làm' } });

    const created = [];
    for (const emp of employees) {
      const existing = await Salary.findOne({ where: { employeeId: emp.id, thang, nam } });
      if (existing) continue;

      const luongCoBan = Number(emp.luongCoBan) || 0;
      const phuCap     = Number(emp.phuCap)     || 0;
      const bhxh  = Math.round(luongCoBan * 0.08);
      const bhyt  = Math.round(luongCoBan * 0.015);
      const tncn  = Math.max(0, Math.round((luongCoBan + phuCap - 11000000) * 0.1));
      const luongThucNhan = luongCoBan + phuCap - bhxh - bhyt - tncn;

      const sal = await Salary.create({
        employeeId: emp.id, thang, nam,
        luongCoBan, phuCap, bhxh, bhyt, tncn,
        luongThucNhan: Math.max(0, luongThucNhan),
        soNgayLam: 22,
      });
      created.push(sal);
    }

    res.json({ success: true, message: `Đã tạo bảng lương tháng ${thang}/${nam} cho ${created.length} nhân viên` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const record = await Salary.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi' });

    const { luongCoBan, phuCap, thuong, khauTru, soNgayLam, trangThai, ghiChu } = req.body;
    const lb   = Number(luongCoBan) || Number(record.luongCoBan);
    const pc   = Number(phuCap)     || Number(record.phuCap);
    const th   = Number(thuong)     || Number(record.thuong);
    const kt   = Number(khauTru)    || Number(record.khauTru);
    const bhxh = Math.round(lb * 0.08);
    const bhyt = Math.round(lb * 0.015);
    const tncn = Math.max(0, Math.round((lb + pc - 11000000) * 0.1));
    const luongThucNhan = lb + pc + th - kt - bhxh - bhyt - tncn;

    await record.update({ luongCoBan: lb, phuCap: pc, thuong: th, khauTru: kt,
      bhxh, bhyt, tncn, soNgayLam: soNgayLam || record.soNgayLam,
      luongThucNhan: Math.max(0, luongThucNhan), trangThai, ghiChu });

    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.exportExcel = async (req, res) => {
  try {
    const { thang, nam } = req.query;
    const records = await Salary.findAll({
      where: { thang: parseInt(thang), nam: parseInt(nam) },
      include: [{ model: Employee, as: 'employee', attributes: ['maNhanVien', 'hoTen', 'phongBan', 'chucVu', 'chiNhanh'] }],
      order: [[{ model: Employee, as: 'employee' }, 'phongBan', 'ASC']],
    });

    const workbook = new ExcelJS.Workbook();
    const sheet    = workbook.addWorksheet(`Lương T${thang}-${nam}`);

    const title = sheet.addRow([`BẢNG LƯƠNG THÁNG ${thang}/${nam} - AGRIBANK`]);
    title.font = { bold: true, size: 13 };
    sheet.addRow([]);

    const hdr = sheet.addRow(['STT', 'Mã NV', 'Họ tên', 'Phòng ban', 'Chức vụ',
      'Lương CB', 'Phụ cấp', 'Thưởng', 'BHXH', 'BHYT', 'TNCN', 'Khấu trừ', 'Thực nhận', 'Ngày công']);
    hdr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    hdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF003366' } };

    records.forEach((r, i) => {
      sheet.addRow([i + 1, r.employee.maNhanVien, r.employee.hoTen, r.employee.phongBan,
        r.employee.chucVu, Number(r.luongCoBan), Number(r.phuCap), Number(r.thuong),
        Number(r.bhxh), Number(r.bhyt), Number(r.tncn), Number(r.khauTru),
        Number(r.luongThucNhan), Number(r.soNgayLam)]);
    });

    sheet.columns = [
      {width:6},{width:12},{width:28},{width:22},{width:22},
      {width:16},{width:14},{width:14},{width:14},{width:12},{width:14},{width:14},{width:18},{width:12},
    ];

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=bang-luong-t${thang}-${nam}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
