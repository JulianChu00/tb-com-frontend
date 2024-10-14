/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:37
 * @LastEditTime: 2024-10-14 11:38:10
 */

import { Menu, Space, Radio, Select, Button, notification, Badge, message } from 'antd';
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
import {
  getMsgList,
  qryNoticeUnreadCount,
  qryAuditNoticeUnreadCount,
  batchReadOperation,
} from '@/services/System';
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
  const { currentUser, sysUserFarmRels } = props;
  const { initialState } = useModel('@@initialState');
  // const currentUser = initialState?.currentUser?.user;
  const currentRoles = currentUser?.roles || [];
  const currentDepts = currentUser?.depts || [];
  const deptIds = currentDepts.map((it) => it.deptId).join(',');
  // currentRoles中是否包含大区财务或者中心财务
  const isCW = currentRoles.filter((it: any) => it.roleKey.includes('cw')).length;
  // 是否食品
  const isSP = currentRoles.filter((it: any) => it.roleKey.includes('SP')).length;
  // 通知类型
  const noticeType = [
    {
      value: 'sys_t_task',
      label: '业务通知',
      isShow: true,
    },
    {
      value: 'sys_audit_task',
      label: '审核通知',
      isShow: isCW,
    },
  ];
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [auditTotal, setAuditTotal] = useState(0);
  const [showOverlay, setShowOverlay] = useState(false);
  const [user, setUser] = useState({});
  const [queryParams, setQueryParams] = useState({
    pageSize: 999,
    pageNum: 1,
    userId: isCW ? '' : currentUser?.userName,
    deptIds: isCW ? deptIds : '',
    status: '0',
    bizType: isCW ? 'sys_audit_task' : 'sys_t_task',
  });

  const getMsgTotal = () => {
    qryNoticeUnreadCount().then((res: any) => {
      if (res.code == 200) {
        setTotal(res?.data || 0);
      }
    });
    qryAuditNoticeUnreadCount({
      deptIds,
    }).then((res: any) => {
      if (res.code == 200) {
        setAuditTotal(res?.data || 0);
      }
    });
  };

  const handleChange = (flag: any, type: string, param: any) => {
    const new_params = {
      ...param,
      bizType: type,
      userId: type === 'sys_audit_task' ? '' : currentUser?.userName,
      deptIds: type === 'sys_audit_task' ? deptIds : '',
    };
    queryList(flag, new_params);
  };
  const openNotification = (flag: any, status: string, params: any) => {
    const new_params = {
      ...params,
      status,
      userId: params.bizType === 'sys_audit_task' ? '' : currentUser?.userName,
      deptIds: params.bizType === 'sys_audit_task' ? deptIds : '',
    };

    queryList(flag, new_params);
  };
  const handleBatchReadOperation = (key: string) => {
    batchReadOperation({
      ...queryParams,
    }).then((res: any) => {
      if (res.code === 200) {
        message.success('标记已读成功');
        setShowOverlay(false);
        if (key) {
          notification.close(key);
        }
      } else {
        message.error(res.msg || '标记已读失败');
      }
    });
  };
  const queryList = (flag: any, params: any) => {
    setQueryParams({
      ...params,
    });
    const { status, ...rest } = params;
    getMsgList({
      ...rest,
      readi: params.status === 'all' ? '' : params.status,
    }).then((res: any) => {
      if (res.code == 200) {
        const filterData = Array.isArray(res.rows)
          ? res.rows.filter(
              (it) =>
                ![
                  'sys_order_unschedule',
                  'sys_torder_timeout_unreceive',
                  'sys_porder_change',
                ].includes(it.noticeCode),
            )
          : [];
        setData(filterData);
        // setTotal(res.total);
        if (flag == 'isLogin' && !res.total) return;
        sessionStorage.removeItem('isLogin');
        setShowOverlay(true);
        const isDefPwd = localStorage.isDefPwd;
        if (isDefPwd === 'true') return;
        const key = `open${Date.now()}`;
        notification.open({
          key,
          message: (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Space>
                <span> 通知</span>
                <Radio.Group
                  options={msgOptions}
                  onChange={(e) => {
                    openNotification(null, e.target.value, params);
                  }}
                  value={params.status}
                  optionType="button"
                  buttonStyle="solid"
                />
              </Space>
              <Space>
                {noticeType.map((item) => {
                  return (
                    <span
                      key={item.value}
                      style={
                        item.value === params.bizType
                          ? {
                              fontSize: 16,
                              cursor: 'pointer',
                              color: '#1890ff',
                              textDecoration: 'underline',
                            }
                          : {
                              fontSize: 16,
                              cursor: 'pointer',
                              display: item.isShow ? 'block' : 'none',
                            }
                      }
                      onClick={() => {
                        handleChange(null, item.value, params);
                      }}
                    >
                      {item.label}
                    </span>
                  );
                })}
                <Button
                  type="primary"
                  onClick={() => {
                    handleBatchReadOperation(key);
                  }}
                >
                  标记已读
                </Button>
              </Space>
            </div>
          ),
          description: (
            <MessagesList
              currentUser={currentUser}
              data={filterData}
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
  useEffect(() => {
    setUser(currentUser);
    if (currentUser?.roles?.some((val) => val.roleKey == 'zcnq')) return;
    if (isSP) return;
    // 每10分钟查一次未读消息
    window.timer = setInterval(() => {
      getMsgTotal();
    }, 1000 * 60 * 10);
    getMsgTotal();
    const hasLogin = sessionStorage.getItem('isLogin');
    if (hasLogin) openNotification(hasLogin, '0', queryParams);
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
  const getRolesName = () => {
    let rolesName = currentRoles.map((it) => it.roleName).join('/');
    return rolesName;
  };
  const getDeptsName = () => {
    let farmName = sysUserFarmRels.map((it) => it.farmName).join('/');

    return farmName;
  };
  const deptDropdown = (
    <div style={{ width: 300, padding: 10 }}>
      {/* 大区-张三（工号）-角色-服务部 */}
      <div>
        {currentUser?.dept?.deptName}
        {`-${user?.nickName}`}({user?.userName}){`-${getRolesName()}`}
        {`-${getDeptsName()}`}
      </div>
    </div>
  );
  return (
    <Space>
      {isSP ? (
        ''
      ) : (
        <Button
          type="text"
          disabled={user?.roles?.some((val) => val.roleKey == 'zcnq')}
          icon={
            <Badge dot={total + auditTotal > 0}>
              <MessageOutlined style={{ fontSize: 16, color: '#1890ff' }} />
            </Badge>
          }
          onClick={() => openNotification(null, '0', queryParams)}
        />
      )}

      {/* 通知遮罩 */}
      {showOverlay ? <div className={styles.overlay} /> : null}

      <Space style={{ cursor: 'pointer' }}>
        <HeaderDropdown overlay={loginOutDropdown}>
          <img width={34} height={34} src={`${IMAGE_PATH}/header.png`}></img>
        </HeaderDropdown>

        <HeaderDropdown overlay={deptDropdown}>
          <span className={styles.usernme}>
            {user?.nickName}({user?.userName})
          </span>
        </HeaderDropdown>
      </Space>
    </Space>
  );
};
export default connect((state) => state)(GlobalHeaderRight);
