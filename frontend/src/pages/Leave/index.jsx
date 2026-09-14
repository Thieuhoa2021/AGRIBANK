import { useState, useEffect } from 'react';
import {
  Table, Button, Tag, Space, Card, Modal, Form,
  Input, Select, DatePicker, message, Typography, Popconfirm, Row, Col,
} from 'antd';
import { PlusOutlined, CheckOutlined, CloseOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { formatDate, LOAI_NGHI, statusColor } from '../../utils/format';

const { Text } = Typography;

export default function LeavePage() {
  const [data,      setData]      = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [filter,    setFilter]    = useState(null);
  const [form]      = Form.useForm();
  const user        = useSelector(s => s.auth.user);
  const canApprove  = user?.role === 'admin' || user?.role === 'hr';

  const fetch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter) params.trangThai = filter;
      const { data: res } = await api.get('/leaves', { params });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [filter]);

  const handleSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        ngayBatDau:  values.range[0].format('YYYY-MM-DD'),
        ngayKetThuc: values.range[1].format('YYYY-MM-DD'),
        soNgay:      values.range[1].diff(values.range[0], 'day') + 1,
      };
      delete payload.range;
      await api.post('/leaves', payload);
      message.success('Gửi đơn xin nghỉ thành công');
      setModalOpen(false);
      form.resetFields();
      fetch();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi');
    }
  };

  const handleApprove = async (id, trangThai) => {
    try {
      await api.put(`/leaves/${id}/approve`, { trangThai });
      message.success(trangThai === 'Đã duyệt' ? 'Đã duyệt đơn' : 'Đã từ chối đơn');
      fetch();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/leaves/${id}`);
      message.success('Đã xóa đơn');
      fetch();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi');
    }
  };

  const columns = [
    {
      title: 'Nhân viên', key: 'nv', width: 200,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.employee?.hoTen}</div>
          <div style={{ fontSize: 12, color: '#888' }}>{r.employee?.phongBan} · {r.employee?.chiNhanh}</div>
        </div>
      ),
    },
    { title: 'Loại nghỉ',   dataIndex: 'loaiNghi',    key: 'ln', width: 150 },
    { title: 'Từ ngày',     dataIndex: 'ngayBatDau',  key: 'nb', width: 110, render: v => formatDate(v) },
    { title: 'Đến ngày',    dataIndex: 'ngayKetThuc', key: 'nk', width: 110, render: v => formatDate(v) },
    { title: 'Số ngày',     dataIndex: 'soNgay',      key: 'sn', width: 80,  render: v => `${v} ngày` },
    { title: 'Lý do',       dataIndex: 'lyDo',        key: 'ld', ellipsis: true },
    {
      title: 'Trạng thái', dataIndex: 'trangThai', key: 'tt', width: 120,
      render: v => <Tag color={statusColor[v]}>{v}</Tag>,
    },
    { title: 'Người duyệt', dataIndex: 'nguoiDuyet', key: 'nd', width: 120, render: v => v || '—' },
    {
      title: 'Thao tác', key: 'act', width: 140, fixed: 'right',
      render: (_, r) => (
        <Space size={4}>
          {canApprove && r.trangThai === 'Chờ duyệt' && (
            <>
              <Popconfirm title="Duyệt đơn này?" onConfirm={() => handleApprove(r.id, 'Đã duyệt')}>
                <Button size="small" type="primary" icon={<CheckOutlined />}
                  style={{ background: '#006b3c', border: 'none' }} />
              </Popconfirm>
              <Popconfirm title="Từ chối đơn này?" onConfirm={() => handleApprove(r.id, 'Từ chối')}>
                <Button size="small" danger icon={<CloseOutlined />} />
              </Popconfirm>
            </>
          )}
          {r.trangThai === 'Chờ duyệt' && (
            <Popconfirm title="Xóa đơn này?" onConfirm={() => handleDelete(r.id)}>
              <Button size="small" danger>Xóa</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const pending  = data.filter(d => d.trangThai === 'Chờ duyệt').length;
  const approved = data.filter(d => d.trangThai === 'Đã duyệt').length;
  const rejected = data.filter(d => d.trangThai === 'Từ chối').length;

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>Quản lý Nghỉ phép</div>
          <Text type="secondary">Danh sách đơn xin nghỉ</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetch}>Làm mới</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}
            style={{ background: 'linear-gradient(135deg, #003d7a, #006b3c)', border: 'none' }}>
            Tạo đơn nghỉ
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {[
          { label: 'Chờ duyệt', value: pending,  color: '#f5a623' },
          { label: 'Đã duyệt',  value: approved, color: '#006b3c' },
          { label: 'Từ chối',   value: rejected, color: '#e74c3c' },
          { label: 'Tổng đơn',  value: data.length, color: '#003d7a' },
        ].map((s, i) => (
          <Col xs={12} lg={6} key={i}>
            <Card className="stat-card" style={{ borderTop: `4px solid ${s.color}`, cursor: 'pointer' }}
              onClick={() => setFilter(s.label === 'Tổng đơn' ? null : s.label)}>
              <div style={{ fontSize: 13, color: '#666', marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 12 }}>
        <Space>
          <Text type="secondary">Lọc theo:</Text>
          <Select value={filter} onChange={setFilter} allowClear placeholder="Tất cả trạng thái" style={{ width: 180 }}
            options={['Chờ duyệt','Đã duyệt','Từ chối'].map(v => ({ label: v, value: v }))} />
        </Space>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <Table columns={columns} dataSource={data} loading={loading} rowKey="id"
          scroll={{ x: 1100 }} pagination={{ pageSize: 15, showTotal: t => `Tổng ${t} đơn` }} />
      </Card>

      <Modal title="Tạo đơn xin nghỉ" open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        onOk={() => form.submit()} okText="Gửi đơn" cancelText="Hủy"
        okButtonProps={{ style: { background: '#003d7a', border: 'none' } }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item label="Mã nhân viên (ID)" name="employeeId" rules={[{ required: true }]}>
            <Input type="number" placeholder="Nhập ID nhân viên" />
          </Form.Item>
          <Form.Item label="Loại nghỉ" name="loaiNghi" initialValue="Nghỉ phép năm">
            <Select options={LOAI_NGHI.map(v => ({ label: v, value: v }))} />
          </Form.Item>
          <Form.Item label="Thời gian nghỉ" name="range" rules={[{ required: true, message: 'Chọn ngày' }]}>
            <DatePicker.RangePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="Lý do" name="lyDo" rules={[{ required: true }]}>
            <Input.TextArea rows={3} placeholder="Nêu lý do xin nghỉ..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
