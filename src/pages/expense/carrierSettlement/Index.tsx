/*
 * @fileTile:费用清单-承运商结算
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-15 08:10:14
 * @LastEditTime: 2022-11-18 16:15:56
 */

import React from 'react';
import { Tabs } from 'antd';
import { useModel } from 'umi';

import { CreditCardOutlined, FileProtectOutlined } from '@ant-design/icons';
import PigTable from './PigTable';
import FeedTable from './FeedTable';

export default function Index() {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser;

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
        <PigTable currentUser={currentUser} />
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
        <FeedTable currentUser={currentUser} />
      </Tabs.TabPane>
    </Tabs>
  );
}
