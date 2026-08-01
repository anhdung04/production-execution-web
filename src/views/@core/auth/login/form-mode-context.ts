import { createContext, createElement } from 'react';

import { ForgotPassword, PasswordLogin, RegisterPassword, ResetPassword } from './containers';

export const FORM_COMPONENT_MAP = {
  login: createElement(PasswordLogin),
  register: createElement(RegisterPassword),
  forgotPassword: createElement(ForgotPassword),
  resetPassword: createElement(ResetPassword),
};

export type FormComponentMapType = keyof typeof FORM_COMPONENT_MAP;

export const FormModeContext = createContext<{
  formMode: FormComponentMapType;
  setFormMode: React.Dispatch<React.SetStateAction<FormComponentMapType>>;
}>({
  formMode: 'login',
  setFormMode: () => {},
});
