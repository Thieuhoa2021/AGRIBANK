import { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Typography, List, Tag, Spin, Avatar, Badge } from 'antd';
import {
  TeamOutlined, UserOutlined, CheckCircleOutlined,
  FileTextOutlined, ArrowUpOutlined,
} from '@ant-design/icons';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '../../services/api';
import { formatMoney, statusColor } from '../../utils/format';

const { Title, Text } = Typography;

const COLORS = ['#003d7a','#006b3c','#f5a623','#e74c3c','#9b59b6','#1abc9c'];

function StatCard({ title, value, suffix, icon: Icon, color, prefix }) {
  return (
    <Card className="stat-card" style={{ borderTop: `4px solid ${color}` }}>
      <Statistic
        title={<Text style={{ fontWeight: 600, color: '#555' }}>{title}</Text>}
        value={value}
        prefix={prefix || <Icon style={{ color, fontSize: 28 }} />}
        suffix={suffix}
        valueStyle={{ color, fontWeight: 700 }}
      />
    </Card>
  );
}

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(({ data }) => {
      setStats(data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign:'center', padding: 80 }}><Spin size="large" /></div>;
  if (!stats)  return null;

  return (
    <div>
      <div className="page-header" style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
        <span style={{ fontSize: 28 }}>🌾</span>
        <div>
          <Title level={4} style={{ margin: 0 }}>Tổng quan Nhân sự</Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam
          </Text>
        </div>
      </div>

      {/* Stat cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard title="Tổng nhân viên"    value={stats.totalEmp}     icon={TeamOutlined}         color="#003d7a" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard title="Đang làm việc"     value={stats.activeEmp}    icon={CheckCircleOutlined}  color="#006b3c" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard title="Chấm công hôm nay" value={stats.todayAttend}  icon={UserOutlined}         color="#f5a623" suffix="người" />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard title="Đơn nghỉ chờ duyệt" value={stats.pendingLeave} icon={FileTextOutlined}   color="#e74c3c" />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* Pie chart - phòng ban */}
        <Col xs={24} lg={10}>
          <Card title="Nhân viên theo Phòng ban" bordered={false}
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={stats.byDept} cx="50%" cy="50%" outerRadius={90}
                  dataKey="value" nameKey="name" label={({ name, value }) => `${name}: ${value}`}>
                  {stats.byDept.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => `${v} người`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Bar chart - chi nhánh */}
        <Col xs={24} lg={14}>
          <Card title="Nhân viên theo Chi nhánh" bordered={false}
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.byBranch} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip formatter={(v) => [`${v} người`, 'Số nhân viên']} />
                <Bar dataKey="value" name="Nhân viên" radius={[4, 4, 0, 0]}>
                  {stats.byBranch.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* Salary summary */}
        <Col xs={24} lg={10}>
          <Card title="Thống kê Lương tháng này" bordered={false}
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="Tổng lương thực nhận"
                  value={Math.round(stats.salary?.tongLuong || 0)}
                  formatter={v => formatMoney(v)}
                  valueStyle={{ fontSize: 16, color: '#006b3c', fontWeight: 700 }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Lương trung bình"
                  value={Math.round(stats.salary?.trungBinhLuong || 0)}
                  formatter={v => formatMoney(v)}
                  valueStyle={{ fontSize: 16, color: '#003d7a', fontWeight: 700 }}
                />
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Recent leaves */}
        <Col xs={24} lg={14}>
          <Card title={
            <span>Đơn nghỉ phép chờ duyệt <Badge count={stats.recentLeaves?.length} /></span>
          } bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <List
              dataSource={stats.recentLeaves || []}
              locale={{ emptyText: 'Không có đơn nào chờ duyệt' }}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar style={{ background: '#003d7a' }}>{item.employee?.hoTen?.[0]}</Avatar>}
                    title={<span style={{ fontWeight: 600 }}>{item.employee?.hoTen}</span>}
                    description={
                      <span style={{ fontSize: 12, color: '#888' }}>
                        {item.loaiNghi} · {item.ngayBatDau} → {item.ngayKetThuc} ({item.soNgay} ngày)
                        · {item.employee?.phongBan}
                      </span>
                    }
                  />
                  <Tag color="gold">Chờ duyệt</Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
