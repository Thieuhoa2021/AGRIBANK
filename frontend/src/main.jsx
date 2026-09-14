import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import store from './store';
import App from './App';
import './index.css';

dayjs.locale('vi');

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#003d7a',
          colorSuccess: '#52c41a',
          borderRadius: 6,
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        },
      }}
    >
      <App />
    </ConfigProvider>
  </Provider>
);
