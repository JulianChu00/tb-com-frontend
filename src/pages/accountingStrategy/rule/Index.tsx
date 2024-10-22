/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-17 17:48:24
 * @LastEditTime: 2024-10-22 09:04:01
 */
import React, { useState, useEffect, useRef } from 'react';
import { Tabs } from 'antd';
import { useModel } from 'umi';

import CarrierTab from './CarrierTab';
import CustomerTab from './CustomerTab';
import CustomerTabToRegion from './CustomerTabToRegion';
import ColdCarrierTab from './ColdCarrierTab';
import { getRolesAuthority } from '@/utils/utils';
import lodash, { get } from 'lodash';
import { history } from 'umi';
export default function Index() {
  const [activeTab, setActiveTab] = useState('1');
  const { initialState } = useModel('@@initialState');
  const currentUserRole = initialState?.currentUser?.roles || [];
  const roles = ['dqcw', 'wlnq']; // 大区财务，物流内勤
  // 总部管理 财务部会计 综合部物流专员  运输业务部调度专员生猪 运输业务部调度专员饲料 能看规则、2
  const roles1 = ['zbgl', 'cwbkj', 'zhbwlzy', 'ysywbddzy-sz', 'ysywbddzy-sl'];
  const adminRole = ['admin', 'zbgl'];
  const isAdmin = getRolesAuthority(currentUserRole, adminRole);
  const isRoles = getRolesAuthority(currentUserRole, roles);
  const isRoles1 = getRolesAuthority(currentUserRole, roles1);
  const rulesTab = [
    {
      title: '结算规则一（中心对大区结算规则）',
      component: <CustomerTab />,
      key: '1',
      isShow: isAdmin || isRoles1,
    },
    {
      title: '结算规则二（中心对承运商结算规则）',
      component: <CarrierTab />,
      key: '2',
      isShow: isAdmin || isRoles1,
    },
    {
      title: '结算规则三（大区对承运商结算规则、承运商包月车结算规则）',
      component: <CustomerTabToRegion />,
      key: '3',
      isShow: isAdmin || isRoles,
    },
    // {
    //   title: '结算规则四（食品冷链对承运商结算）',
    //   component: <ColdCarrierTab />,
    //   key: '4',
    //   isShow: isAdmin || isRoles,
    // },
  ];
  const handleChange = (key: string) => {
    setActiveTab(key);
  };
  useEffect(() => {
    const defaultActive = get(history, 'location.query.active', ''); //从运输单详情页跳转
    if (defaultActive) {
      setActiveTab(defaultActive);
    } else {
      const firstTab = rulesTab.find((it) => it.isShow);
      setActiveTab(firstTab.key);
    }
  }, []);
  return (
    <Tabs style={{ padding: 10 }} activeKey={activeTab} onChange={handleChange}>
      {rulesTab.map((it) => {
        return it.isShow ? (
          <Tabs.TabPane tab={<span>{it.title}</span>} key={it.key}>
            {it.component}
          </Tabs.TabPane>
        ) : null;
      })}
    </Tabs>
  );
}
