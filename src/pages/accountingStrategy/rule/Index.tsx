import React,{ useState, useEffect, useRef } from 'react'
import { Tabs } from 'antd';
import CarrierTab from './CarrierTab'

export default function Index() {

  return (
    <Tabs
        // activeKey={currentKey}
        onChange={(key) => {
          // setCurrentKey(key);
        }}
      >
        <Tabs.TabPane
          tab={
            <span>
              客户（汉世伟）- 结算规则
            </span>
          }
          key="1"
        >
          客户（汉世伟）- 结算规则
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={
            <span>
              物流公司对承运商-结算规则
            </span>
          }
          key="2"
        >
          <CarrierTab />
        </Tabs.TabPane>
      </Tabs>
  )
}
