/*
 * @fileTile:费用清单-承运商结算
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-15 08:10:14
 * @LastEditTime: 2022-11-15 11:24:08
 */

import React from 'react';
import { Tabs } from 'antd';
import { CreditCardOutlined, FileProtectOutlined } from '@ant-design/icons';
import PigIndex from './pig/Index';
import FeedIndex from './feed/Index';
export default function Index() {
  return (
    <Tabs defaultActiveKey="1">
      <Tabs.TabPane
        tab={
          <span>
            <CreditCardOutlined />
            生猪结算
          </span>
        }
        key="1"
      >
        <PigIndex />
      </Tabs.TabPane>
      <Tabs.TabPane
        tab={
          <span>
            <FileProtectOutlined />
            饲料结算
          </span>
        }
        key="2"
      >
        <FeedIndex />
      </Tabs.TabPane>
    </Tabs>
  );
}
