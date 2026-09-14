require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const sequelize  = require('./config/database');
const Employee   = require('./models/Employee');
const Attendance = require('./models/Attendance');
const LeaveRequest = require('./models/LeaveRequest');
const Salary     = require('./models/Salary');
const User       = require('./models/User');

// Associations
Employee.hasMany(Attendance,   { foreignKey: 'employeeId', as: 'attendance' });
Attendance.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });

Employee.hasMany(LeaveRequest,   { foreignKey: 'employeeId', as: 'leaves' });
LeaveRequest.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });

Employee.hasMany(Salary,   { foreignKey: 'employeeId', as: 'salaries' });
Salary.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' });

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',       require('./routes/auth.routes'));
app.use('/api/employees',  require('./routes/employee.routes'));
app.use('/api/attendance', require('./routes/attendance.routes'));
app.use('/api/leaves',     require('./routes/leave.routes'));
app.use('/api/salary',     require('./routes/salary.routes'));
app.use('/api/dashboard',  require('./routes/dashboard.routes'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', time: new Date() }));

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: false }).then(async () => {
  const count = await User.count();
  if (count === 0) {
    console.log('Database trống, chạy seed...');
    require('./seeders/seed').run();
  }
  app.listen(PORT, () => {
    console.log(`\n✅ Agribank HRM Backend đang chạy tại http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health\n`);
  });
}).catch(err => {
  console.error('Lỗi kết nối database:', err);
  process.exit(1);
});
