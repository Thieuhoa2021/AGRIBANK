import { useState, useEffect } from 'react';
import {
  Table, Button, Tag, Space, Card, Select, Typography,
  Statistic, Row, Col, message, Popconfirm, Modal, Form, InputNumber,
} from 'antd';
import { DownloadOutlined, ThunderboltOutlined, ReloadOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { formatMoney, statusColor } from '../../utils/format';

const { Text } = Typography;

export default function SalaryPage() {
  const [data,      setData]      = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [month,     setMonth]     = useState(dayjs().month() + 1);
  const [year,      setYear]      = useState(dayjs().year());
  const [editRec,   setEditRec]   = useState(null);
  const [form]      = Form.useForm();
  const user        = useSelector(s => s.auth.user);
  const canEdit     = user?.role === 'admin' || user?.role === 'hr';

  const fetch = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/salary', { params: { thang: month, nam: year } });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [month, year]);

  const handleGenerate = async () => {
    try {
      const { data: res } = await api.post('/salary/generate', { thang: month, nam: year });
      message.success(res.message);
      fetch();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi');
    }
  };

  const handleSave = async (values) => {
    try {
      await api.put(`/salary/${editRec.id}`, values);
      message.success('Cập nhật bảng lương thành công');
      setEditRec(null);
      fetch();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi');
    }
  };

  const totalPay = data.reduce((s, r) => s + Number(r.luongThucNhan), 0);
  const avgPay   = data.length ? Math.round(totalPay / data.length) : 0;
  const pending  = data.filter(d => d.trangThai === 'Chờ duyệt').length;

  const columns = [
    {
      title: 'Nhân viên', key: 'nv', fixed: 'left', width: 200,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.employee?.hoTen}</div>
          <div style={{ fontSize: 12, color: '#888' }}>{r.employee?.maNhanVien} · {r.employee?.phongBan}</div>
        </div>
      ),
    },
    { title: 'Chức vụ', key: 'cv', width: 130, render: (_, r) => r.employee?.chucVu },
    {
      title: 'Lương CB', dataIndex: 'luongCoBan', key: 'lcb', width: 130,
      render: v => <span style={{ color: '#003d7a' }}>{formatMoney(v)}</span>,
    },
    {
      title: 'Phụ cấp', dataIndex: 'phuCap', key: 'pc', width: 110,
      render: v => formatMoney(v),
    },
    {
      title: 'Thưởng', dataIndex: 'thuong', key: 'th', width: 110,
      render: v => v > 0 ? <span style={{ color: '#006b3c' }}>{formatMoney(v)}</span> : '—',
    },
    {
      title: 'BHXH+BHYT', key: 'bh', width: 130,
      render: (_, r) => <span style={{ color: '#e74c3c' }}>{formatMoney(Number(r.bhxh) + Number(r.bhyt))}</span>,
    },
    {
      title: 'TNCN', dataIndex: 'tncn', key: 'tncn', width: 110,
      render: v => v > 0 ? <span style={{ color: '#e74c3c' }}>{formatMoney(v)}</span> : '—',
    },
    {
      title: 'Thực nhận', dataIndex: 'luongThucNhan', key: 'ltn', width: 140, fixed: 'right',
      render: v => <span style={{ color: '#006b3c', fontWeight: 700, fontSize: 14 }}>{formatMoney(v)}</span>,
    },
    { title: 'Ngày công', dataIndex: 'soNgayLam', key: 'snl', width: 90, render: v => `${v} ngày` },
    {
      title: 'Trạng thái', dataIndex: 'trangThai', key: 'tt', width: 120,
      render: v => <Tag color={statusColor[v]}>{v}</Tag>,
    },
    {
      title: 'Thao tác', key: 'act', width: 80, fixed: 'right',
      render: (_, r) => canEdit && (
        <Button size="small" icon={<EditOutlined />}
          onClick={() => { setEditRec(r); form.setFieldsValue(r); }}>
          Sửa
        </Button>
      ),
    },
  ];

  const months = Array.from({ length: 12 }, (_, i) => ({ label: `Tháng ${i + 1}`, value: i + 1 }));
  const years  = Array.from({ length: 5 },  (_, i) => {
    const y = dayjs().year() - i;
    return { label: `Năm ${y}`, value: y };
  });

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>Bảng lương Tháng {month}/{year}</div>
          <Text type="secondary">{data.length} nhân viên · {pending} chờ duyệt</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetch}>Làm mới</Button>
          <Button icon={<DownloadOutlined />}
            onClick={() => window.open(`/api/salary/export/excel?thang=${month}&nam=${year}`)}>
            Xuất Excel
          </Button>
          {canEdit && (
            <Popconfirm
              title={`Tạo bảng lương tháng ${month}/${year}?`}
              description="Chỉ tạo cho nhân viên chưa có bảng lương tháng này."
              onConfirm={handleGenerate} okText="Tạo" cancelText="Hủy">
              <Button type="primary" icon={<ThunderboltOutlined />}
                style={{ background: 'linear-gradient(135deg, #003d7a, #006b3c)', border: 'none' }}>
                Tạo bảng lương
              </Button>
            </Popconfirm>
          )}
        </Space>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {[
          { label: 'Tổng lương thực nhận', value: totalPay, money: true, color: '#006b3c' },
          { label: 'Lương trung bình',      value: avgPay,  money: true, color: '#003d7a' },
          { label: 'Số nhân viên',          value: data.length, suffix: 'người', color: '#f5a623' },
          { label: 'Chờ duyệt',             value: pending, suffix: 'phiếu', color: '#e74c3c' },
        ].map((s, i) => (
          <Col xs={12} lg={6} key={i}>
            <Card className="stat-card" style={{ borderTop: `4px solid ${s.color}` }}>
              <div style={{ fontSize: 13, color: '#666', marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: s.money ? 16 : 28, fontWeight: 700, color: s.color }}>
                {s.money ? formatMoney(s.value) : s.value}
                {s.suffix && <span style={{ fontSize: 14, fontWeight: 400 }}> {s.suffix}</span>}
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 12 }}>
        <Space>
          <Select value={month} onChange={setMonth} options={months} style={{ width: 120 }} />
          <Select value={year}  onChange={setYear}  options={years}  style={{ width: 100 }} />
        </Space>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <Table columns={columns} dataSource={data} loading={loading} rowKey="id"
          scroll={{ x: 1400 }} pagination={{ pageSize: 15, showTotal: t => `Tổng ${t} phiếu lương` }} />
      </Card>

      <Modal title="Chỉnh sửa phiếu lương" open={!!editRec}
        onCancel={() => setEditRec(null)} onOk={() => form.submit()}
        okText="Lưu" cancelText="Hủy"
        okButtonProps={{ style: { background: '#003d7a', border: 'none' } }}>
        <Form form={form} layout="vertical" onFinish={handleSave} style={{ marginTop: 16 }}>
          {[
            { label: 'Lương cơ bản', name: 'luongCoBan' },
            { label: 'Phụ cấp',      name: 'phuCap' },
            { label: 'Thưởng',       name: 'thuong' },
            { label: 'Khấu trừ khác',name: 'khauTru' },
          ].map(f => (
            <Form.Item key={f.name} label={f.label} name={f.name}>
              <InputNumber style={{ width: '100%' }} min={0} step={100000}
                formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={v => v.replace(/,/g, '')} addonAfter="VNĐ" />
            </Form.Item>
          ))}
          <Form.Item label="Ngày công" name="soNgayLam">
            <InputNumber style={{ width: '100%' }} min={0} max={31} step={1} addonAfter="ngày" />
          </Form.Item>
          <Form.Item label="Trạng thái" name="trangThai">
            <Select options={['Chờ duyệt','Đã duyệt','Đã thanh toán'].map(v => ({ label: v, value: v }))} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
