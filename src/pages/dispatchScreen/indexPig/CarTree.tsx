/*
 * @fileTile:
 * @Description: 车辆运行情况
 * @Autor: zsf
 * @Date: 2024-06-13 08:56:50
 * @LastEditTime: 2024-06-13 10:17:46
 */
import React, { useState } from 'react';
import styles from './carTree.less';
import { MenuFoldOutlined, SearchOutlined } from '@ant-design/icons';
import classNames from 'classnames';
import { Input, Tabs } from 'antd';
import BoxHeader from '../components/BoxHeader';

const tabList = [
  {
    label: '全部',
    value: '1',
  },
  {
    label: '待接单',
    value: '2',
  },
  {
    label: '待发车',
    value: '3',
  },
  {
    label: '运输中',
    value: '4',
  },
  {
    label: '已完成',
    value: '5',
  },
];
export default function CarTree(props: any) {
  const [typeActive, setTypeActive] = useState('1');
  //   切换数据类型
  const handleSelectType = (value: string) => {
    setTypeActive(value);
  };
  //   输入车牌号查询
  const handleSearchCar = (e: any) => console.log(e);
  return (
    <div className={styles.carTreeWarp}>
      <BoxHeader title="车辆运行情况" />
      <div className={styles.searchWarp}>
        <Input
          placeholder="请输入车牌号查询"
          className={styles.searchInput}
          onChange={handleSearchCar}
        />
        <SearchOutlined className={styles.searchBtn} />
      </div>
      <Tabs>
        {tabList.map((item: any, index: number) => {
          return (
            <Tabs.TabPane tab={item.label} key={index}>
              内容 {item.value}
            </Tabs.TabPane>
          );
        })}
      </Tabs>
    </div>
  );
}
