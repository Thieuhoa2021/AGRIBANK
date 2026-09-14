import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message, Space, Divider } from 'antd';
import { UserOutlined, LockOutlined, BankOutlined } from '@ant-design/icons';
import { setCredentials } from '../../store/authSlice';
import api from '../../services/api';

const { Title, Text } = Typography;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const token    = useSelector(s => s.auth.token);

  if (token) return <Navigate to="/dashboard" replace />;

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', values);
      dispatch(setCredentials({ token: data.token, user: data.user }));
      message.success(`Chào mừng ${data.user.hoTen}!`);
    } catch (err) {
      message.error(err.response?.data?.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #003d7a 0%, #005c28 50%, #006b3c 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Decorative circles */}
      {[{size:300,top:-80,left:-80,op:0.06},{size:200,bottom:-50,right:-50,op:0.08},{size:150,top:'40%',right:80,op:0.05}].map((c,i) => (
        <div key={i} style={{
          position:'absolute', width:c.size, height:c.size, borderRadius:'50%',
          border:'2px solid rgba(255,255,255,0.3)', opacity:c.op,
          top:c.top, bottom:c.bottom, left:c.left, right:c.right,
        }} />
      ))}

      <Card
        style={{ width: 420, borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', border: 'none' }}
        bodyStyle={{ padding: '40px 48px' }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #003d7a, #006b3c)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: 32,
          }}>🌾</div>
          <Title level={3} style={{ margin: 0, color: '#003d7a', fontWeight: 800 }}>AGRIBANK</Title>
          <Text type="secondary" style={{ fontSize: 13 }}>Hệ thống Quản lý Nhân sự</Text>
        </div>

        <Divider style={{ margin: '0 0 24px' }} />

        <Form layout="vertical" onFinish={onFinish} autoComplete="off">
          <Form.Item name="username" rules={[{ required: true, message: 'Nhập tài khoản' }]}>
            <Input
              prefix={<UserOutlined style={{ color: '#003d7a' }} />}
              placeholder="Tài khoản" size="large"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item name="password" rules={[{ required: true, message: 'Nhập mật khẩu' }]}>
            <Input.Password
              prefix={<LockOutlined style={{ color: '#003d7a' }} />}
              placeholder="Mật khẩu" size="large"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Button
            type="primary" htmlType="submit" block size="large" loading={loading}
            style={{
              borderRadius: 8, height: 48, fontWeight: 700, fontSize: 15,
              background: 'linear-gradient(135deg, #003d7a, #006b3c)',
              border: 'none', marginTop: 8,
            }}
          >
            Đăng nhập
          </Button>
        </Form>

        <Divider style={{ margin: '24px 0 16px' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>Tài khoản demo</Text>
        </Divider>

        <div style={{ background: '#f8f9fa', borderRadius: 8, padding: 12 }}>
          {[
            { role: 'Quản trị viên', user: 'admin',    pass: 'admin123' },
            { role: 'Nhân sự',       user: 'hr',       pass: 'hr123456' },
            { role: 'Nhân viên',     user: 'nhanvien', pass: 'nv123456' },
          ].map(a => (
            <div key={a.user} style={{ fontSize: 12, color: '#666', marginBottom: 4, display:'flex', justifyContent:'space-between' }}>
              <Text type="secondary">{a.role}:</Text>
              <Text code style={{ fontSize: 11 }}>{a.user} / {a.pass}</Text>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
