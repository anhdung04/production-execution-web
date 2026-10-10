import { Form, message } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useAccountStore } from '~/store/account.store';

export const usePasswordLogin = () => {
  const [loading, setLoading] = useState(false);
  const [passwordLoginForm] = Form.useForm();
  const { t } = useTranslation();
  const [messageApi, contextLoadingHolder] = message.useMessage();
  const navigate = useNavigate();
  const { login } = useAccountStore();

  const handleLogin = async (values: {
    username?: string;
    email?: string;
    password?: string;
  }) => {
    const email = (values.email || values.username || '').trim();
    const password = values.password || '';

    if (!email || !password) {
      messageApi.error('Vui lòng nhập đầy đủ Email và Mật khẩu');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      messageApi.success('Đăng nhập thành công');
      navigate('/');
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Đăng nhập thất bại. Vui lòng kiểm tra lại email hoặc mật khẩu.';
      messageApi.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    passwordLoginForm,
    contextLoadingHolder,
    handleLogin,
    t,
  };
};
