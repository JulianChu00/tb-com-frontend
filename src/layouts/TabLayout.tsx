import { DefaultFooter, getMenuData, getPageTitle } from '@ant-design/pro-layout';
import { useIntl, ConnectProps, connect } from 'umi';
import React from 'react';
import { ConnectState } from '@/models/connect';

import TagView from '@/components/TagView';
export interface TabLayout extends Partial<ConnectProps> {

}

const TabLayout: React.FC<TabLayout> = (props) => {
  const {
    route = {
      routes: [],
    },
  } = props;
  const { routes = [] } = route;
  const {
    children,
    location = {
      pathname: '',
    },
  } = props;
  const { formatMessage } = useIntl();
  const { breadcrumb } = getMenuData(routes);
  const title = getPageTitle({
    pathname: location.pathname,
    formatMessage,
    breadcrumb,
    ...props,
  });
  return (
    <TagView children={children} home="/index" />
  );
};

export default connect(({ settings }: ConnectState) => ({ ...settings }))(TabLayout);
