/*
 * @fileTile:费用清单-承运商结算
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-15 08:10:14
 * @LastEditTime: 2023-05-10 10:16:33
 */

import React, { useState, useEffect, useRef } from 'react';
import { Tabs, Modal } from 'antd';
import { useModel, Prompt, history } from 'umi';

import { CreditCardOutlined, FileProtectOutlined } from '@ant-design/icons';
import PigTable from './PigTable';
import FeedTable from './FeedTable';

export default function Index(props: any) {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser;
  const pigRef = useRef(null);
  const feedRef = useRef(null);
  const { activeKey, from } = props.location.query; // url传递的参数

  const [saved, setSaved] = useState(false);
  const [currentKey, setCurrentKey] = useState('0');

  const [location, setLocation] = useState({ pathname: '', query: {} });
  useEffect(() => {
    if (location.pathname) {
      history.push({
        pathname: location.pathname,
        query: location.query,
      });
    }
  }, [location]);
  useEffect(() => {
    if (from) {
      setCurrentKey(activeKey);
    }
    return () => {};
  }, [from, activeKey]);
  useEffect(() => {
    const timer = setInterval(() => {
      // 5分钟保存一次页面
      if (currentKey === '0') {
        pigRef?.current?.handleSapSave({ buttonType: 'saveData' });
        return;
      }
      if (currentKey === '1') {
        feedRef?.current?.handleSapSave({ buttonType: 'saveData' });
        return;
      }
    }, 1000 * 60 * 5);
    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {/* 离开承运商结算页面提示是否保存 */}
      <Prompt
        when={!saved}
        message={(location: any) => {
          Modal.confirm({
            title: '提示',
            content: '当前未保存草稿，是否保存后离开该页面?',
            okText: '确认',
            cancelText: '取消',
            onOk: () => {
              if (currentKey == '1') {
                pigRef?.current?.handleSapSave({ isRefresh: false, buttonType: 'saveData' });
              } else {
                feedRef?.current?.handleSapSave({ isRefresh: false, buttonType: 'saveData' });
              }

              setSaved(true);
              setLocation(location);
            },
            onCancel: () => {},
          });
          return false;
        }}
      />
      <Tabs
        activeKey={currentKey}
        onChange={(key) => {
          setCurrentKey(key);
        }}
      >
        <Tabs.TabPane
          tab={
            <span>
              <CreditCardOutlined />
              生猪结算
            </span>
          }
          key="0"
        >
          <PigTable currentUser={currentUser} ref={pigRef} activeKey={currentKey} />
        </Tabs.TabPane>
        <Tabs.TabPane
          tab={
            <span>
              <FileProtectOutlined />
              饲料结算
            </span>
          }
          key="1"
        >
          <FeedTable currentUser={currentUser} ref={feedRef} activeKey={currentKey} />
        </Tabs.TabPane>
      </Tabs>
    </>
  );
}
