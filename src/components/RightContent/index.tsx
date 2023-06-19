/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:37
 * @LastEditTime: 2022-09-14 10:35:12
 */

import { Menu, Space, Avatar, Select, Button, List, notification } from 'antd';
import { LogoutOutlined, MessageOutlined, SearchOutlined } from '@ant-design/icons';
import type { MenuInfo } from 'rc-menu/lib/interface';
import React, { useState } from 'react';
import { connect } from 'dva';

import { useModel } from 'umi';
import { IMAGE_PATH } from '@/utils/common';
import { getUserDetail } from '@/utils/session';
import { logout } from '@/services/User';
import { removeLocal } from '@/utils/session';
import HeaderDropdown from '@/components/HeaderDropdown';
import styles from './index.less';
import { history } from 'umi';
import MessagesList from './MessagesList';
const { Option } = Select;
notification.config({
  maxCount: 1,
});

export type SiderTheme = 'light' | 'dark';
const Name_Space = 'globalDva';
const GlobalHeaderRight: React.FC = (props) => {
  const { initialState } = useModel('@@initialState');

  const currentUser = initialState?.currentUser?.user;
  if (!initialState || !initialState.settings) {
    return null;
  }
  const { navTheme, layout } = initialState.settings;
  let className = styles.right;

  if ((navTheme === 'dark' && layout === 'top') || layout === 'mix') {
    className = `${styles.right}  ${styles.dark}`;
  }
  // 点击头像-退出登录
  const onMenuClick = (event: MenuInfo) => {
    const { key } = event;
    if (key === 'logout') {
      logoutFn();
      return;
    }
  };
  const logoutFn = () => {
    logout().then((res: any) => {
      if (res.code === 200) {
        history.push('/login');
        removeLocal();
      }
    });
  };
  const openNotification = () => {
    notification.open({
      message: '通知',
      key: 'message',
      description: <MessagesList currentUser={currentUser} />,
      className: 'custom-class',
      duration: null,
      icon: <MessageOutlined style={{ color: '#1890ff' }} />,
      top: 50,
      style: {
        width: 800,
      },
    });
  };
  const loginOutDropdown = (
    <Menu className={styles.menu} selectedKeys={[]} onClick={onMenuClick}>
      <Menu.Item key="logout" className={styles.logout}>
        <LogoutOutlined />
        退出登录
      </Menu.Item>
    </Menu>
  );

  return (
    <Space>
      <Button type="primary" icon={<MessageOutlined />} onClick={openNotification} />
      <HeaderDropdown overlay={loginOutDropdown}>
        <Space style={{ cursor: 'pointer' }}>
          <img width={34} height={34} src={`${IMAGE_PATH}/header.png`}></img>
          <span style={{ color: '#fff' }}>{currentUser?.userName}</span>
        </Space>
      </HeaderDropdown>
    </Space>
  );
};
export default connect((state) => state)(GlobalHeaderRight);
