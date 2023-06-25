/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-17 17:48:24
 * @LastEditTime: 2023-05-10 16:01:48
 */
import React, { useState, useEffect, useRef } from 'react';
import { Tabs } from 'antd';
import { useModel } from 'umi';

import CarrierTab from './CarrierTab';
import CustomerTab from './CustomerTab';
import CustomerTabToRegion from './CustomerTabToRegion';
import { getRolesAuthority } from '@/utils/utils';
export default function Index() {
  const { initialState } = useModel('@@initialState');
  const currentUserRole = initialState?.currentUser?.roles || [];
  const roles = ['dqcw', 'wlnq', 'zbgl']; // 大区财务，物流内勤
  const adminRole = ['admin'];
  const isAdmin = getRolesAuthority(currentUserRole, adminRole);
  const isRoles = getRolesAuthority(currentUserRole, roles);
  const rulesTab = [
    {
      title: '结算规则一（物流公司对大区结算规则、大区结算规则）',
      component: <CustomerTab />,
      key: '1',
      isShow: isAdmin || !isRoles,
    },
    {
      title: '结算规则二（物流公司对承运商结算规则、承运商包月车结算规则）',
      component: <CarrierTab />,
      key: '2',
      isShow: isAdmin || !isRoles,
    },
    {
      title: '结算规则三（大区对承运商结算规则、承运商包月车结算规则）',
      component: <CustomerTabToRegion />,
      key: '3',
      isShow: isAdmin || isRoles,
    },
  ];
  return (
    <Tabs>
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
