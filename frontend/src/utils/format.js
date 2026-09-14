export const formatMoney = (val) => {
  if (!val && val !== 0) return '—';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

export const formatDate = (val) => {
  if (!val) return '—';
  const d = new Date(val);
  return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
};

export const PHONG_BAN = ['Ban Giám đốc','Phòng Tín dụng','Phòng Kế toán','Phòng CNTT','Phòng Hành chính','Phòng Kinh doanh'];
export const CHI_NHANH = ['Hội sở chính','CN Hà Nội','CN TP.HCM','CN Đà Nẵng','CN Cần Thơ'];
export const CHUC_VU   = ['Giám đốc','Trưởng phòng','Phó phòng','Chuyên viên','Nhân viên','Thực tập sinh'];
export const TRINH_DO  = ['Tiến sĩ','Thạc sĩ','Đại học','Cao đẳng','Trung cấp'];

export const LOAI_NGHI = ['Nghỉ phép năm','Nghỉ ốm','Nghỉ thai sản','Nghỉ không lương','Nghỉ bù'];

export const statusColor = {
  'Đang làm': 'green', 'Nghỉ việc': 'red', 'Thai sản': 'orange', 'Nghỉ phép dài hạn': 'blue',
  'Chờ duyệt': 'gold',  'Đã duyệt': 'green', 'Từ chối': 'red',
  'Đã thanh toán': 'green', 'Đã duyệt ': 'blue',
};
