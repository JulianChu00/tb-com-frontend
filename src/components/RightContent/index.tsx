/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:37
 * @LastEditTime: 2022-07-25 16:32:03
 */

import { Menu, Button, Avatar, Select } from 'antd';
import { LogoutOutlined, } from '@ant-design/icons';
import type { MenuInfo } from 'rc-menu/lib/interface';
import React, { useState } from 'react';
import { connect } from 'dva'

import { useModel } from 'umi';
import { IMAGE_PATH } from '@/utils/common'
import { getUserDetail } from '@/utils/session'
// import { logoutFn } from '../../utils/session';
import {removeLocal} from '@/utils/session'
import HeaderDropdown from '@/components/HeaderDropdown';
import styles from './index.less';
import { history } from 'umi';
const { Option } = Select;

export type SiderTheme = 'light' | 'dark';
const Name_Space = 'globalDva'
const GlobalHeaderRight: React.FC = (props) => {
  const { initialState } = useModel('@@initialState');

  const {currentUser={userName:'系统管理员'}}=initialState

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
      removeLocal()
      history.push('/login')
      // logoutFn('退出登录')
      return
    }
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
      <span style={{ cursor: 'pointer' }}>
        <img width={34} height={34} src={`${IMAGE_PATH}/header.png`}></img>
        <span className={`${styles.name} anticon`}>{currentUser?.userName}</span>
      </span>
    </HeaderDropdown>
  );
};
export default connect(state => state)(GlobalHeaderRight);
