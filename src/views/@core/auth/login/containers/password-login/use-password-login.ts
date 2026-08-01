import { Form, message } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export const usePasswordLogin = () => {
  const [loading, setLoading] = useState(false);
  const [passwordLoginForm] = Form.useForm();
  const { t } = useTranslation();
  const [messageLoadingApi, contextLoadingHolder] = message.useMessage();

  return {
    loading,
    passwordLoginForm,
    contextLoadingHolder,

    t,
  };
};
