/*
 * @fileTile: 调度/运输单详情 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 09:46:51
 * @LastEditTime: 2022-07-14 15:11:19
 */
import React from 'react';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Space } from 'antd'

import BasicMag from './components/BasicMag'
import MileageCost from './components/MileageCost'
import GoodsTable from './components/GoodsTable'
import OtherMsg from './components/OtherMsg'
import DispatchIndex from './components/dispatch/Index'
import styles from './dispatchStyle.less'
export default function DispatchPage() {
  return (
    <div className={styles.dispatchWarp}>
      <Space className={styles.pageHeader}>
        <ArrowLeftOutlined />
        <span>返回</span>
      </Space>

      {/* 基础信息 */}
      <BasicMag />
      {/* 货物信息 */}
      <GoodsTable />
      {/* 调度信息 */}
      <DispatchIndex />
      {/* 里程&费用信息 */}
      <MileageCost />
      {/* 其他信息 */}
      <OtherMsg />
    </div>
  )
}
