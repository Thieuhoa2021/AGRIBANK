import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Form, Input, Select, DatePicker, InputNumber, Button,
  Card, Row, Col, Typography, message, Divider, Space, Spin,
} from 'antd';
import { SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../../services/api';
import { PHONG_BAN, CHI_NHANH, CHUC_VU, TRINH_DO } from '../../utils/format';

const { Title } = Typography;
const opt = arr => arr.map(v => ({ label: v, value: v }));

export default function EmployeeForm() {
  const [form]    = Form.useForm();
  const [loading, setLoading]  = useState(false);
  const [fetching, setFetching] = useState(false);
  const navigate  = useNavigate();
  const { id }    = useParams();
  const isEdit    = !!id;

  useEffect(() => {
    if (!isEdit) return;
    setFetching(true);
    api.get(`/employees/${id}`).then(({ data }) => {
      const emp = data.data;
      form.setFieldsValue({
        ...emp,
        ngaySinh:   emp.ngaySinh   ? dayjs(emp.ngaySinh)   : null,
        ngayVaoLam: emp.ngayVaoLam ? dayjs(emp.ngayVaoLam) : null,
      });
    }).finally(() => setFetching(false));
  }, [id]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        ngaySinh:   values.ngaySinh?.format('YYYY-MM-DD'),
        ngayVaoLam: values.ngayVaoLam?.format('YYYY-MM-DD'),
      };
      if (isEdit) {
        await api.put(`/employees/${id}`, payload);
        message.success('Cập nhật nhân viên thành công');
      } else {
        await api.post('/employees', payload);
        message.success('Thêm nhân viên thành công');
      }
      navigate('/employees');
    } catch (err) {
      message.error(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div style={{ textAlign:'center', padding: 80 }}><Spin /></div>;

  return (
    <div>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/employees')}>Quay lại</Button>
          <Title level={4} style={{ margin: 0 }}>
            {isEdit ? 'Chỉnh sửa thông tin nhân viên' : 'Thêm nhân viên mới'}
          </Title>
        </Space>
        <Button
          type="primary" icon={<SaveOutlined />} loading={loading} onClick={() => form.submit()}
          style={{ background: 'linear-gradient(135deg, #003d7a, #006b3c)', border: 'none' }}
        >
          {isEdit ? 'Lưu thay đổi' : 'Thêm nhân viên'}
        </Button>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Card title="Thông tin cá nhân" bordered={false}
          style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Mã nhân viên" name="maNhanVien" rules={[{ required: true, message: 'Bắt buộc' }]}>
                <Input placeholder="AGB0001" disabled={isEdit} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={10}>
              <Form.Item label="Họ và tên" name="hoTen" rules={[{ required: true, message: 'Bắt buộc' }]}>
                <Input placeholder="Nguyễn Văn A" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={4}>
              <Form.Item label="Giới tính" name="gioiTinh">
                <Select options={['Nam','Nữ','Khác'].map(v => ({ label: v, value: v }))} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={4}>
              <Form.Item label="Ngày sinh" name="ngaySinh">
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="CMND / CCCD" name="cmnd">
                <Input placeholder="012345678901" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Số điện thoại" name="soDienThoai">
                <Input placeholder="0912345678" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Email" name="email">
                <Input placeholder="email@agribank.vn" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Trình độ" name="trinhDo">
                <Select options={opt(TRINH_DO)} />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item label="Địa chỉ" name="diaChi">
                <Input placeholder="Số nhà, đường, quận/huyện, tỉnh/thành" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Thông tin công việc" bordered={false}
          style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Phòng ban" name="phongBan" rules={[{ required: true, message: 'Bắt buộc' }]}>
                <Select options={opt(PHONG_BAN)} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Chức vụ" name="chucVu" rules={[{ required: true, message: 'Bắt buộc' }]}>
                <Select options={opt(CHUC_VU)} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Chi nhánh" name="chiNhanh" rules={[{ required: true, message: 'Bắt buộc' }]}>
                <Select options={opt(CHI_NHANH)} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Ngày vào làm" name="ngayVaoLam">
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Loại hợp đồng" name="loaiHopDong">
                <Select options={['Chính thức','Thử việc','Thời vụ','Cộng tác viên'].map(v => ({ label: v, value: v }))} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Form.Item label="Trạng thái" name="trangThai">
                <Select options={['Đang làm','Nghỉ việc','Thai sản','Nghỉ phép dài hạn'].map(v => ({ label: v, value: v }))} />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Thông tin lương" bordered={false}
          style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12} lg={8}>
              <Form.Item label="Lương cơ bản (VNĐ)" name="luongCoBan">
                <InputNumber
                  style={{ width: '100%' }} min={0} step={500000}
                  formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={v => v.replace(/,/g, '')}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <Form.Item label="Phụ cấp (VNĐ)" name="phuCap">
                <InputNumber
                  style={{ width: '100%' }} min={0} step={100000}
                  formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={v => v.replace(/,/g, '')}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Ghi chú" bordered={false}
          style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <Form.Item name="ghiChu">
            <Input.TextArea rows={3} placeholder="Ghi chú thêm..." />
          </Form.Item>
        </Card>
      </Form>
    </div>
  );
}
