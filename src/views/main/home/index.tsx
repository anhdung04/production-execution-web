import type { ColProps } from 'antd';

import { Row } from 'antd';
import { BasicContent } from '~/components';

const wrapperCol: ColProps = {
  xs: 24,
  sm: 24,
  md: 12,
  lg: 12,
  xl: 12,
  xxl: 12,
};
export default function Home() {
  return (
    <BasicContent>
      <Row gutter={[20, 20]}></Row>
    </BasicContent>
  );
}
