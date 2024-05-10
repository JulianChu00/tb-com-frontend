/*
 * @fileTile:
 * @Description: 大区汇总
 * @Autor: zsf
 * @Date: 2024-05-07 08:56:04
 * @LastEditTime: 2024-05-07 13:50:24
 */
import React, { useState } from 'react';
import BoxHeader from '../components/BoxHeader';
import styles from './index.less';
import { currentDate } from '../common';
import { IMAGE_PATH } from '@/utils/common';
import { Row, Col } from 'antd';

export default function RegionSum(props: any) {
  const { activeTab } = props;
  const [currentDept, setCurrentDept] = useState(''); //当前选中的大区
  const dataListFeed = [
    {
      label: '运费总金额(元)',
      value: 2344566,
    },
    {
      label: '车次统计',
      value: 2344566,
    },
    {
      label: '重车平均运距',
      value: 2344566,
    },
    {
      label: '吨均运输成本(元)',
      value: 2344566,
    },
    {
      label: '每单平均耗时(分钟)',
      value: 2344566,
    },
    {
      label: '途损重量(吨)',
      value: 2344566,
    },
    {
      label: '途损车',
      value: 2344566,
    },
  ];
  const dataListPig = [
    {
      label: '运费总金额(元)',
      value: 2344566,
    },
    {
      label: '车次统计',
      value: 2344566,
    },
    {
      label: '重车率',
      value: 2344566,
    },
    {
      label: '头均运输成本(元)',
      value: 2344566,
    },
    {
      label: '途损率',
      value: 2344566,
    },
    {
      label: '途亡率',
      value: 2344566,
    },
    {
      label: '及时率',
      value: 2344566,
    },
  ];
  const dataListFood = [
    {
      label: '运费总金额(元)',
      value: 2344566,
    },
    {
      label: '车次统计',
      value: 2344566,
    },
    {
      label: '运输成本(元)',
      value: 2344566,
    },
    {
      label: '运距(KM)',
      value: 2344566,
    },
    {
      label: '装载率',
      value: 2344566,
    },
    {
      label: '准点率',
      value: 2344566,
    },
    {
      label: '途损率',
      value: 2344566,
    },
    {
      label: '异常次数',
      value: 2344566,
    },
  ];
  const dataListMap = {
    feed: dataListFeed,
    pig: dataListPig,
    food:dataListFood
  };
  const queryData = () => {};
  return (
    <div className={styles.feedRight}>
      <BoxHeader
        title={`大区汇总(${currentDate}更新)`}
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queryData}
      />
      <div className={styles.rightWarp}>
        {dataListMap[activeTab].map((item: any) => {
          return (
            <Row className={styles.cardItem} key={item.label}>
              <Col span={4} className={styles.cardItemIcon}>
                <img src={`${IMAGE_PATH}/screen/regionPoint.png`} />
              </Col>
              <Col span={10} className={styles.cardItemLabel}>
                {item.label}
              </Col>
              <Col span={10} className={styles.cardItemValue}>
                {item.value}
              </Col>
            </Row>
          );
        })}
      </div>
    </div>
  );
}
