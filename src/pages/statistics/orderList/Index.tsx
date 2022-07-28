/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 15:32:57
 * @LastEditTime: 2022-07-12 16:16:16
 */
import React from 'react'
import { Space } from 'antd';
import TotalCard from './components/TotalCard'
import StatisticsCard from './components/StatisticsCard'

export default function Index() {
  return (
    <div>
      <Space direction="vertical" size="middle"  style={{ display: 'flex' }}>
        <TotalCard />
        <StatisticsCard />
      </Space>

    </div>
  )
}
