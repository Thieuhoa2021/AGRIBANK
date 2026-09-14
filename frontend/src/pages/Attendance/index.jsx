import { useState, useEffect } from 'react';
import {
  Card, Table, Select, Button, Tag, DatePicker, Space,
  Typography, Statistic, Row, Col, Modal, Form, Input, message,
} from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../../services/api';
import { PHONG_BAN, statusColor } from '../../utils/format';

const { Title, Text } = Typography;

const LOAI_OPTIONS = ['Đi làm','Nghỉ phép','Nghỉ ốm','Nghỉ lễ','Công tác','Vắng'];
const loaiColor = { 'Đi làm':'green','Nghỉ phép':'blue','Nghỉ ốm':'orange','Nghỉ lễ':'purple','Công tác':'cyan','Vắng':'red' };

export default function AttendancePage() {
  const [data,      setData]      = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [month,     setMonth]     = useState(dayjs());
  const [phongBan,  setPhongBan]  = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form]      = Form.useForm();

  const fetch = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/attendance', {
        params: { thang: month.month() + 1, nam: month.year(), phongBan },
      });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [month, phongBan]);

  const handleCheckin = async (values) => {
    try {
      await api.post('/attendance', {
        ...values,
        ngay: values.ngay?.format('YYYY-MM-DD') || dayjs().format('YYYY-MM-DD'),
      });
      message.success('Chấm công thành công');
      setModalOpen(false);
      form.resetFields();
      fetch();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi');
    }
  };

  const columns = [
    { title: 'Ngày', dataIndex: 'ngay', key: 'ngay', width: 110,
      render: v => dayjs(v).format('DD/MM/YYYY'), },
    {
      title: 'Nhân viên', key: 'nv', width: 200,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.employee?.hoTen}</div>
          <div style={{ fontSize: 12, color: '#888' }}>{r.employee?.maNhanVien} · {r.employee?.phongBan}</div>
        </div>
      ),
    },
    { title: 'Giờ vào', dataIndex: 'gioVao', key: 'gv', width: 90, render: v => v || '—' },
    { title: 'Giờ ra',  dataIndex: 'gioRa',  key: 'gr', width: 90, render: v => v || '—' },
    { title: 'Số giờ',  dataIndex: 'soGio',  key: 'sg', width: 80, render: v => v ? `${v}h` : '—' },
    {
      title: 'Loại', dataIndex: 'loai', key: 'loai', width: 120,
      render: v => <Tag color={loaiColor[v]}>{v}</Tag>,
    },
    { title: 'Ghi chú', dataIndex: 'ghiChu', key: 'gc', render: v => v || '—' },
  ];

  // Summary stats
  const diLam   = data.filter(d => d.loai === 'Đi làm').length;
  const nghi    = data.filter(d => d.loai !== 'Đi làm' && d.loai !== 'Nghỉ lễ').length;
  const ngayLe  = data.filter(d => d.loai === 'Nghỉ lễ').length;

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>Quản lý Chấm công</div>
          <Text type="secondary">Tháng {month.format('MM/YYYY')}</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetch}>Làm mới</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}
            style={{ background: 'linear-gradient(135deg, #003d7a, #006b3c)', border: 'none' }}>
            Chấm công
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {[
          { label: 'Tổng lượt đi làm',  value: diLam,  color: '#006b3c' },
          { label: 'Nghỉ phép/ốm/vắng', value: nghi,   color: '#f5a623' },
          { label: 'Ngày lễ',           value: ngayLe, color: '#003d7a' },
          { label: 'Tổng bản ghi',      value: data.length, color: '#666' },
        ].map((s, i) => (
          <Col xs={12} lg={6} key={i}>
            <Card className="stat-card" style={{ borderTop: `4px solid ${s.color}` }}>
              <Statistic title={s.label} value={s.value}
                valueStyle={{ color: s.color, fontWeight: 700 }} suffix="lượt" />
            </Card>
          </Col>
        ))}
      </Row>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
        <Space wrap>
          <DatePicker.MonthPicker
            value={month} onChange={v => setMonth(v || dayjs())}
            format="MM/YYYY" placeholder="Chọn tháng"
          />
          <Select
            placeholder="Phòng ban" allowClear style={{ width: 180 }}
            options={PHONG_BAN.map(v => ({ label: v, value: v }))}
            onChange={setPhongBan}
          />
        </Space>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <Table
          columns={columns} dataSource={data} loading={loading}
          rowKey="id" scroll={{ x: 800 }}
          pagination={{ pageSize: 20, showTotal: t => `Tổng ${t} bản ghi` }}
        />
      </Card>

      <Modal
        title="Chấm công nhân viên"
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        onOk={() => form.submit()}
        okText="Lưu" cancelText="Hủy"
        okButtonProps={{ style: { background: '#003d7a', border: 'none' } }}
      >
        <Form form={form} layout="vertical" onFinish={handleCheckin}>
          <Form.Item label="Mã nhân viên" name="employeeId" rules={[{ required: true }]}>
            <Input placeholder="Nhập ID nhân viên (số)" type="number" />
          </Form.Item>
          <Form.Item label="Ngày" name="ngay" initialValue={dayjs()}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Giờ vào" name="gioVao">
                <Input placeholder="07:30" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Giờ ra" name="gioRa">
                <Input placeholder="17:00" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="Loại" name="loai" initialValue="Đi làm">
            <Select options={LOAI_OPTIONS.map(v => ({ label: v, value: v }))} />
          </Form.Item>
          <Form.Item label="Ghi chú" name="ghiChu">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
