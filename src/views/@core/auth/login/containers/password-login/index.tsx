import { PASSWORD_RULES, USERNAME_RULES } from '~/common/constants';
import { BasicButton } from '~/components';

import { Button, Form, Input, Space } from 'antd';

import { useContext } from 'react';
import { FormModeContext } from '../../form-mode-context';
import { usePasswordLogin } from './use-password-login';

const FORM_INITIAL_VALUES = {
  username: '',
  password: '',
};

export const PasswordLogin = () => {
  const { loading, passwordLoginForm, contextLoadingHolder, handleLogin, t } =
    usePasswordLogin();
  const { setFormMode } = useContext(FormModeContext);
  return (
    <>
      {contextLoadingHolder}
      <Space direction="vertical">
        <h2 className="text-colorText mb-3 text-3xl font-bold leading-9 tracking-tight lg:text-4xl">
          {t('authority.welcomeBack')}
          &nbsp; 👏
        </h2>
        <p className="lg:text-base text-sm text-colorTextSecondary">
          {t('authority.loginDescription')}
        </p>
      </Space>

      <Form
        name="passwordLoginForm"
        form={passwordLoginForm}
        layout="vertical"
        initialValues={FORM_INITIAL_VALUES}
        onFinish={handleLogin}
      >
        <Form.Item label={t('authority.username')} name="username" rules={USERNAME_RULES(t)}>
          <Input placeholder={t('form.username.required')} />
        </Form.Item>

        <Form.Item label={t('authority.password')} name="password" rules={PASSWORD_RULES(t)}>
          <Input.Password placeholder={t('form.password.required')} />
        </Form.Item>

        <Form.Item>
          <div className="flex justify-end mb-5 -mt-1 text-sm">
            {/* <BasicButton
              type="link"
              className="p-0"
              onPointerDown={() => {
                setFormMode('codeLogin');
              }}
            >
              {t('authority.codeLogin')}
            </BasicButton> */}
            <BasicButton
              type="link"
              className="p-0"
              onPointerDown={() => {
                setFormMode('forgotPassword');
              }}
            >
              {t('authority.forgotPassword')}
            </BasicButton>
          </div>
          <Button block type="primary" htmlType="submit" loading={loading}>
            {t('authority.login')}
          </Button>
        </Form.Item>

        <div className="text-sm text-center">
          {t('authority.noAccountYet')}
          <BasicButton
            type="link"
            className="px-1"
            onPointerDown={() => {
              setFormMode('register');
            }}
          >
            {t('authority.goToRegister')}
          </BasicButton>
        </div>
      </Form>
    </>
  );
};
