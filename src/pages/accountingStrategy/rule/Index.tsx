/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-17 17:48:24
 * @LastEditTime: 2022-12-01 14:07:56
 */
import React, { useState, useEffect, useRef } from 'react';
import { Tabs } from 'antd';
import CarrierTab from './CarrierTab';
import CustomerTab from './CustomerTab';

export default function Index() {
  return (
    <Tabs
      // activeKey={currentKey}
      onChange={(key) => {
        // setCurrentKey(key);
      }}
    >
      <Tabs.TabPane tab={<span>客户（汉世伟）- 结算规则</span>} key="1">
        <CustomerTab />
      </Tabs.TabPane>
      <Tabs.TabPane tab={<span>物流公司对承运商-结算规则</span>} key="2">
        <CarrierTab />
      </Tabs.TabPane>
    </Tabs>
  );
}
