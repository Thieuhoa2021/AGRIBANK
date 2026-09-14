require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const bcrypt     = require('bcryptjs');
const sequelize  = require('../config/database');
const User       = require('../models/User');
const Employee   = require('../models/Employee');
const Attendance = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');
const Salary     = require('../models/Salary');

const PHONG_BAN = ['Ban Giám đốc', 'Phòng Tín dụng', 'Phòng Kế toán', 'Phòng CNTT', 'Phòng Hành chính', 'Phòng Kinh doanh'];
const CHI_NHANH = ['Hội sở chính', 'CN Hà Nội', 'CN TP.HCM', 'CN Đà Nẵng', 'CN Cần Thơ'];
const CHUC_VU   = ['Giám đốc', 'Trưởng phòng', 'Phó phòng', 'Chuyên viên', 'Nhân viên', 'Thực tập sinh'];
const HO       = ['Nguyễn','Trần','Lê','Phạm','Hoàng','Huỳnh','Vũ','Đặng','Bùi','Đỗ','Hồ','Ngô'];
const TEN      = ['Văn An','Thị Bình','Minh Châu','Quốc Dũng','Thị Hoa','Trung Hiếu','Thị Lan','Đức Mạnh','Thị Ngọc','Quang Phong','Thị Quỳnh','Anh Tuấn','Thị Uyên','Minh Việt','Thị Xuân'];

function randFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function padZ(n)       { return String(n).padStart(2, '0'); }

async function run() {
  try {
    await sequelize.sync({ force: true });
    console.log('Database đã được khởi tạo lại.');

    // Tạo users
    const adminPwd = await bcrypt.hash('admin123', 10);
    const hrPwd    = await bcrypt.hash('hr123456', 10);
    await User.bulkCreate([
      { username: 'admin',    password: adminPwd, hoTen: 'Quản trị viên',       email: 'admin@agribank.vn',    role: 'admin' },
      { username: 'hr',       password: hrPwd,    hoTen: 'Phòng Nhân sự',        email: 'hr@agribank.vn',       role: 'hr'    },
      { username: 'nhanvien', password: await bcrypt.hash('nv123456', 10), hoTen: 'Nhân viên Demo', email: 'nv@agribank.vn', role: 'employee' },
    ]);
    console.log('✅ Đã tạo 3 tài khoản: admin/admin123 | hr/hr123456 | nhanvien/nv123456');

    // Tạo 25 nhân viên
    const employees = [];
    const today = new Date();
    for (let i = 1; i <= 25; i++) {
      const ho      = randFrom(HO);
      const ten     = randFrom(TEN);
      const pb      = randFrom(PHONG_BAN);
      const cn      = randFrom(CHI_NHANH);
      const cv      = pb === 'Ban Giám đốc' ? 'Giám đốc' : randFrom(CHUC_VU.slice(1));
      const luong   = cv === 'Giám đốc' ? 35000000 : cv === 'Trưởng phòng' ? 25000000 :
                      cv === 'Phó phòng' ? 20000000 : cv === 'Chuyên viên' ? 15000000 : 10000000;
      const nam     = randInt(1985, 2000);
      const thang   = randInt(1, 12);
      const ngay    = randInt(1, 28);
      const vaoLamNam = randInt(2010, 2023);

      employees.push({
        maNhanVien:  `AGB${String(i).padStart(4, '0')}`,
        hoTen:       `${ho} ${ten}`,
        ngaySinh:    `${nam}-${padZ(thang)}-${padZ(ngay)}`,
        gioiTinh:    ten.includes('Thị') ? 'Nữ' : 'Nam',
        cmnd:        `0${randInt(10, 99)}${randInt(10000000, 99999999)}`,
        soDienThoai: `09${randInt(10000000, 99999999)}`,
        email:       `${ho.toLowerCase()}.${i}@agribank.vn`,
        diaChi:      `${randInt(1, 99)} đường ${randFrom(['Lê Lợi', 'Nguyễn Huệ', 'Trần Phú', 'Đinh Tiên Hoàng'])}, ${cn}`,
        phongBan:    pb,
        chucVu:      cv,
        chiNhanh:    cn,
        trinhDo:     randFrom(['Đại học', 'Thạc sĩ', 'Cao đẳng']),
        ngayVaoLam:  `${vaoLamNam}-${padZ(randInt(1, 12))}-01`,
        loaiHopDong: 'Chính thức',
        luongCoBan:  luong,
        phuCap:      randFrom([500000, 1000000, 1500000, 2000000]),
        trangThai:   i <= 22 ? 'Đang làm' : i === 23 ? 'Thai sản' : i === 24 ? 'Nghỉ phép dài hạn' : 'Nghỉ việc',
      });
    }
    const empList = await Employee.bulkCreate(employees);
    console.log(`✅ Đã tạo ${empList.length} nhân viên`);

    // Tạo chấm công tháng hiện tại (đang làm)
    const activeEmps = empList.filter((_, i) => i < 22);
    const month = today.getMonth() + 1;
    const year  = today.getFullYear();
    const daysInMonth = new Date(year, month, 0).getDate();
    const currentDay  = today.getDate();
    const attendances = [];

    for (const emp of activeEmps) {
      for (let d = 1; d <= Math.min(daysInMonth, currentDay); d++) {
        const date = new Date(year, month - 1, d);
        const dow  = date.getDay();
        if (dow === 0 || dow === 6) continue; // Bỏ cuối tuần

        const rand = Math.random();
        const loai = rand < 0.88 ? 'Đi làm' : rand < 0.93 ? 'Nghỉ phép' : rand < 0.97 ? 'Nghỉ ốm' : 'Vắng';
        attendances.push({
          employeeId: emp.id,
          ngay:    `${year}-${padZ(month)}-${padZ(d)}`,
          gioVao:  loai === 'Đi làm' ? `0${randInt(7, 8)}:${randFrom(['00','15','30','45'])}` : null,
          gioRa:   loai === 'Đi làm' ? `1${randInt(6, 8)}:${randFrom(['00','15','30'])}` : null,
          loai,
          soGio:   loai === 'Đi làm' ? 8 : 0,
        });
      }
    }
    await Attendance.bulkCreate(attendances);
    console.log(`✅ Đã tạo ${attendances.length} bản ghi chấm công`);

    // Tạo đơn xin nghỉ
    const leaveTypes = ['Nghỉ phép năm', 'Nghỉ ốm', 'Nghỉ không lương'];
    const leaveStatuses = ['Chờ duyệt', 'Đã duyệt', 'Từ chối'];
    const leaves = [];
    for (let i = 0; i < 12; i++) {
      const emp   = randFrom(activeEmps);
      const start = randInt(1, 20);
      const dur   = randFrom([1, 2, 3]);
      leaves.push({
        employeeId:  emp.id,
        loaiNghi:    randFrom(leaveTypes),
        ngayBatDau:  `${year}-${padZ(month)}-${padZ(start)}`,
        ngayKetThuc: `${year}-${padZ(month)}-${padZ(Math.min(start + dur - 1, 28))}`,
        soNgay:      dur,
        lyDo:        randFrom(['Việc gia đình', 'Khám sức khỏe', 'Du lịch', 'Việc cá nhân', 'Bệnh']),
        trangThai:   randFrom(leaveStatuses),
      });
    }
    await LeaveRequest.bulkCreate(leaves);
    console.log(`✅ Đã tạo ${leaves.length} đơn xin nghỉ`);

    // Tạo bảng lương tháng trước
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear  = month === 1 ? year - 1 : year;
    const salaries  = [];
    for (const emp of activeEmps) {
      const lb   = Number(emp.luongCoBan);
      const pc   = Number(emp.phuCap);
      const bhxh = Math.round(lb * 0.08);
      const bhyt = Math.round(lb * 0.015);
      const tncn = Math.max(0, Math.round((lb + pc - 11000000) * 0.1));
      salaries.push({
        employeeId: emp.id, thang: prevMonth, nam: prevYear,
        luongCoBan: lb, phuCap: pc, thuong: randFrom([0, 0, 0, 500000, 1000000]),
        bhxh, bhyt, tncn, soNgayLam: randInt(20, 22),
        luongThucNhan: Math.max(0, lb + pc - bhxh - bhyt - tncn),
        trangThai: 'Đã thanh toán',
      });
    }
    await Salary.bulkCreate(salaries);
    console.log(`✅ Đã tạo bảng lương tháng ${prevMonth}/${prevYear}`);

    console.log('\n🎉 Seed dữ liệu hoàn tất!\n');
    console.log('📋 Tài khoản đăng nhập:');
    console.log('   admin    / admin123  (Quản trị viên)');
    console.log('   hr       / hr123456  (Nhân sự)');
    console.log('   nhanvien / nv123456  (Nhân viên)\n');
  } catch (err) {
    console.error('Lỗi seed:', err);
  }
}

module.exports = { run };

if (require.main === module) {
  run().then(() => process.exit(0));
}
