import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AppLayout      from './components/Layout/AppLayout';
import LoginPage      from './pages/Login';
import Dashboard      from './pages/Dashboard';
import EmployeeList   from './pages/Employees/EmployeeList';
import EmployeeForm   from './pages/Employees/EmployeeForm';
import AttendancePage from './pages/Attendance';
import LeavePage      from './pages/Leave';
import SalaryPage     from './pages/Salary';

function PrivateRoute({ children }) {
  const token = useSelector(s => s.auth.token);
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route index              element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"   element={<Dashboard />} />
          <Route path="employees"   element={<EmployeeList />} />
          <Route path="employees/new"    element={<EmployeeForm />} />
          <Route path="employees/:id"    element={<EmployeeForm />} />
          <Route path="attendance"  element={<AttendancePage />} />
          <Route path="leaves"      element={<LeavePage />} />
          <Route path="salary"      element={<SalaryPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </HashRouter>
  );
}
