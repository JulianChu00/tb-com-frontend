/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:37
 * @LastEditTime: 2024-01-29 15:07:39
 */

import { Menu, Space, Radio, Select, Button, notification, Badge } from 'antd';
import { LogoutOutlined, MessageOutlined, SearchOutlined } from '@ant-design/icons';
import type { MenuInfo } from 'rc-menu/lib/interface';
import React, { useState, useEffect } from 'react';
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
import { getMsgList, qryNoticeUnreadCount } from '@/services/System';
const { Option } = Select;
notification.config({
  maxCount: 1,
});

export type SiderTheme = 'light' | 'dark';
const Name_Space = 'globalDva';
const msgOptions = [
  {
    value: 'all',
    label: '全部',
  },
  {
    value: '0',
    label: '进行中',
  },
  {
    value: '1',
    label: '已阅读',
  },
];
const GlobalHeaderRight: React.FC = (props) => {
  const { initialState } = useModel('@@initialState');
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [showOverlay, setShowOverlay] = useState(false);
  const [user, setUser] = useState({});

  const getMsgTotal = () => {
    qryNoticeUnreadCount().then((res: any) => {
      if (res.code == 200) {
        setTotal(res?.data || 0);
      }
    });
  };

  const openNotification = (flag: any, status: string) => {
    const params = {
      bizType: 'sys_t_task',
      userId: currentUser?.userName,
      readi: status === 'all' ? '' : status,
      pageSize: 999,
      pageNum: 1,
    };
    getMsgList(params).then((res: any) => {
      if (res.code == 200) {
        setData(res.rows);
        setTotal(res.total);
        if (flag == 'isLogin' && !res.total) return;
        sessionStorage.removeItem('isLogin');
        setShowOverlay(true);
        const isDefPwd = sessionStorage.isDefPwd;
        if (isDefPwd === 'true') return;

        notification.open({
          message: (
            <Space>
              <span> 通知</span>
              <Radio.Group
                options={msgOptions}
                onChange={(e) => {
                  openNotification(null, e.target.value);
                }}
                value={status}
                optionType="button"
                buttonStyle="solid"
              />
            </Space>
          ),
          key: 'message',
          description: (
            <MessagesList
              currentUser={currentUser}
              data={res.rows}
              getMsgTotal={getMsgTotal}
              setShowOverlay={setShowOverlay}
            />
          ),
          className: styles.customClass,
          duration: null,
          icon: <MessageOutlined style={{ color: '#1890ff' }} />,
          top: 50,
          style: {
            width: 800,
            // maxHeight: 500,
            // overflow: 'auto',
          },
          onClose() {
            setShowOverlay(false);
          },
        });
      }
    });
  };
  const currentUser = initialState?.currentUser?.user;
  useEffect(() => {
    setUser(currentUser);
    if (currentUser?.roles?.some((val) => val.roleKey == 'zcnq')) return;
    // 每10分钟查一次未读消息
    window.timer = setInterval(() => {
      getMsgTotal();
    }, 1000 * 60 * 10);
    getMsgTotal();
    const hasLogin = sessionStorage.getItem('isLogin');
    if (hasLogin) openNotification(hasLogin, '0');
  }, [currentUser]);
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
        setShowOverlay(false);
      }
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
      <Button
        type="text"
        disabled={user?.roles?.some((val) => val.roleKey == 'zcnq')}
        icon={
          <Badge dot={total > 0}>
            <MessageOutlined style={{ fontSize: 16, color: '#1890ff' }} />
          </Badge>
        }
        onClick={() => openNotification(null, '0')}
      />
      {/* 通知遮罩 */}
      {showOverlay ? <div className={styles.overlay} /> : null}
      <HeaderDropdown overlay={loginOutDropdown}>
        <Space style={{ cursor: 'pointer' }}>
          <img width={34} height={34} src={`${IMAGE_PATH}/header.png`}></img>
          <span>{user?.nickName}</span>
        </Space>
      </HeaderDropdown>
    </Space>
  );
};
export default connect((state) => state)(GlobalHeaderRight);
