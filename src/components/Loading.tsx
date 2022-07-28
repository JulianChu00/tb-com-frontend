/*
 * @fileTile: 页面loading加载中
 * @Description:
 * @Autor: zsf
 * @Date: 2022-05-20 08:43:58
 * @LastEditTime: 2022-06-28 17:25:19
 */

import React from 'react';
import { Spin } from 'antd';

// 内容区内loading
export function Loading(props: any) {
  const loadingStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10000,
    bottom: 0,
    right: 0,
    background: 'rgba(0,0,0,.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
  const { tip, show } = props;
  const defaultTip = '当前汇总数据较多，系统在加紧处理，请稍后片刻~';
  if (show) {
    return (
      <div style={{ ...loadingStyle, display: show ? 'flex' : 'none' }}>
        <Spin size="large" tip={tip || defaultTip} />
      </div>
    );
  } else {
    return null;
  }
}

// 满屏loading
export function LoadingG(props: any) {
  const loadingStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    zIndex: 99999,
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
  const { tip, show } = props;
  const defaultTip = '数据导出中，请稍后片刻~';
  if (show) {
    return (
      <div style={{ ...loadingStyle, display: show ? 'flex' : 'none' }}>
        <Spin size="large" tip={tip || defaultTip} />
      </div>
    );
  } else {
    return null;
  }
}
