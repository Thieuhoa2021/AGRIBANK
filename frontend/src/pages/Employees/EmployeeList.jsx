import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Table, Button, Input, Select, Tag, Space, Avatar,
  Card, Row, Col, Statistic, Popconfirm, message, Tooltip,
} from 'antd';
import {
  PlusOutlined, DownloadOutlined, SearchOutlined,
  EditOutlined, StopOutlined, ReloadOutlined,
} from '@ant-design/icons';
import api from '../../services/api';
import { formatDate, formatMoney, PHONG_BAN, CHI_NHANH, statusColor } from '../../utils/format';

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [total,     setTotal]     = useState(0);
  const [page,      setPage]      = useState(1);
  const [filters,   setFilters]   = useState({});
  const navigate = useNavigate();
  const user     = useSelector(s => s.auth.user);
  const canEdit  = user?.role === 'admin' || user?.role === 'hr';

  const fetch = async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/employees', { params: { ...filters, ...params, page, limit: 15 } });
      setEmployees(data.data);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [page, filters]);

  const handleDeactivate = async (id) => {
    try {
      await api.delete(`/employees/${id}`);
      message.success('Đã cập nhật trạng thái');
      fetch();
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi');
    }
  };

  const columns = [
    {
      title: 'Nhân viên', key: 'nv', fixed: 'left', width: 220,
      render: (_, r) => (
        <Space>
          <Avatar size={40} style={{ background: '#003d7a', fontWeight: 700, flexShrink: 0 }}>
            {r.hoTen.split(' ').pop()[0]}
          </Avatar>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{r.hoTen}</div>
            <div style={{ color: '#888', fontSize: 12 }}>{r.maNhanVien}</div>
          </div>
        </Space>
      ),
    },
    { title: 'Phòng ban',  dataIndex: 'phongBan',    key: 'pb', width: 160 },
    { title: 'Chức vụ',   dataIndex: 'chucVu',      key: 'cv', width: 140 },
    { title: 'Chi nhánh', dataIndex: 'chiNhanh',     key: 'cn', width: 130 },
    { title: 'Điện thoại',dataIndex: 'soDienThoai',  key: 'dt', width: 120 },
    {
      title: 'Lương cơ bản', dataIndex: 'luongCoBan', key: 'lcb', width: 140,
      render: v => <span style={{ color: '#006b3c', fontWeight: 600 }}>{formatMoney(v)}</span>,
    },
    {
      title: 'Ngày vào làm', dataIndex: 'ngayVaoLam', key: 'nvl', width: 120,
      render: v => formatDate(v),
    },
    {
      title: 'Trạng thái', dataIndex: 'trangThai', key: 'tt', width: 120,
      render: v => <Tag color={statusColor[v]}>{v}</Tag>,
    },
    {
      title: 'Thao tác', key: 'act', fixed: 'right', width: 100,
      render: (_, r) => canEdit && (
        <Space>
          <Tooltip title="Chỉnh sửa">
            <Button size="small" icon={<EditOutlined />} onClick={() => navigate(`/employees/${r.id}`)} />
          </Tooltip>
          {r.trangThai === 'Đang làm' && (
            <Popconfirm title="Cập nhật nghỉ việc?" onConfirm={() => handleDeactivate(r.id)} okText="Xác nhận" cancelText="Hủy">
              <Tooltip title="Nghỉ việc">
                <Button size="small" icon={<StopOutlined />} danger />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const filterOpts = arr => arr.map(v => ({ label: v, value: v }));

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>Quản lý Nhân viên</div>
          <div style={{ color: '#888', fontSize: 13 }}>Tổng cộng {total} nhân viên trong hệ thống</div>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => fetch()}>Làm mới</Button>
          <Button icon={<DownloadOutlined />} onClick={() => window.open('/api/employees/export/excel')}>
            Xuất Excel
          </Button>
          {canEdit && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/employees/new')}
              style={{ background: 'linear-gradient(135deg, #003d7a, #006b3c)', border: 'none' }}>
              Thêm nhân viên
            </Button>
          )}
        </Space>
      </div>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          <Col flex="auto">
            <Input.Search
              placeholder="Tìm theo tên, mã NV, SĐT..."
              onSearch={v => { setFilters(f => ({ ...f, search: v })); setPage(1); }}
              allowClear style={{ maxWidth: 320 }}
            />
          </Col>
          <Col>
            <Select placeholder="Phòng ban" allowClear style={{ width: 180 }}
              options={filterOpts(PHONG_BAN)}
              onChange={v => { setFilters(f => ({ ...f, phongBan: v })); setPage(1); }} />
          </Col>
          <Col>
            <Select placeholder="Chi nhánh" allowClear style={{ width: 160 }}
              options={filterOpts(CHI_NHANH)}
              onChange={v => { setFilters(f => ({ ...f, chiNhanh: v })); setPage(1); }} />
          </Col>
          <Col>
            <Select placeholder="Trạng thái" allowClear style={{ width: 150 }}
              options={['Đang làm','Nghỉ việc','Thai sản','Nghỉ phép dài hạn'].map(v => ({ label: v, value: v }))}
              onChange={v => { setFilters(f => ({ ...f, trangThai: v })); setPage(1); }} />
          </Col>
        </Row>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <Table
          columns={columns}
          dataSource={employees}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{
            current: page, total, pageSize: 15,
            onChange: p => setPage(p),
            showTotal: t => `Tổng ${t} nhân viên`,
            showSizeChanger: false,
          }}
          rowClassName={r => r.trangThai === 'Nghỉ việc' ? 'ant-table-row-disabled' : ''}
        />
      </Card>
    </div>
  );
}
