/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-06-21 09:10:04
 * @LastEditTime: 2024-06-26 15:15:14
 */
import { deviceSumUrl } from '@/utils/common';
import React from 'react';

export default function DeviceSum() {
  const onClick = () => {
    window.open(deviceSumUrl);
  };
  return (
    <div
      style={{
        textAlign: 'center',
        lineHeight: '500px',
        fontSize: '22px',
        textDecoration: 'underline',
        color: ' #1890ff',
        margin: '0 auto',
        cursor: 'pointer',
      }}
    >
      <span onClick={onClick}>已在浏览器新页面打开，请切换查看</span>
    </div>
  );
}
