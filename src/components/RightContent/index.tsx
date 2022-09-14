/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:37
 * @LastEditTime: 2022-09-14 10:35:12
 */

import { Menu, Space, Avatar, Select } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';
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
const { Option } = Select;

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

  const menuHeaderDropdown = (
    <Menu className={styles.menu} selectedKeys={[]} onClick={onMenuClick}>
      <Menu.Item key="logout" className={styles.logout}>
        <LogoutOutlined />
        退出登录
      </Menu.Item>
    </Menu>
  );

  return (
    <HeaderDropdown overlay={menuHeaderDropdown}>
      <Space style={{ cursor: 'pointer' }}>
        <img width={34} height={34} src={`${IMAGE_PATH}/header.png`}></img>
        <span style={{ color: '#fff' }}>{currentUser?.userName}</span>
      </Space>
    </HeaderDropdown>
  );
};
export default connect((state) => state)(GlobalHeaderRight);
