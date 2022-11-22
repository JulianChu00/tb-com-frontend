/*
 * @fileTile:费用清单-承运商结算
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-15 08:10:14
 * @LastEditTime: 2022-11-22 16:52:04
 */

import React, { useState } from 'react';
import { Tabs, Modal } from 'antd';
import { useModel, Prompt, history } from 'umi';

import { CreditCardOutlined, FileProtectOutlined } from '@ant-design/icons';
import PigTable from './PigTable';
import FeedTable from './FeedTable';

export default function Index() {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser;
  const [isSaved, setIsSaved] = useState(false);

  return (
    <>
      {/* <Prompt
        // when={!isSaved}
        message={(location) => {
          Modal.confirm({
            title: '提示',
            content: '当前未保存草稿，是否保存后离开该页面?',
            okText: '确认',
            cancelText: '取消',
            onOk: () => {
              // setIsSaved(true);
              console.log(location.pathname, 'pathname');
              history.push(location.pathname);
            },
            onCancel: () => {},
          });
          return false;
        }}
      /> */}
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
    </>
  );
}
