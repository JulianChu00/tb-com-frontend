/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-05-06 15:42:18
 * @LastEditTime: 2024-05-07 09:50:48
 */
import React, { useEffect, useRef } from 'react';

import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
import { Space } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import ClassificationBarChart from '../components/ClassificationBarChart';

export default function RoadDamage() {
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="途损情况" />
      <div className={styles.transportationCostTitle}>
        <Space size="large">
          <span>总途损重量(吨) / 总途损率</span>
          <span className={styles.transportationCostValue}>3434 / 0.38%</span>
        </Space>
        <div className={styles.cardBottom}>
          <div>
            <span className={styles.bottomLabel}>环比 </span>
            <span className={styles.numberNormal}>1234.34</span>
            <span className={styles.numberUp}>
              +12%
              <ArrowUpOutlined />
            </span>
          </div>
          <div>
            <span className={styles.bottomLabel}>同比 </span>
            <span className={styles.numberNormal}>3456.23</span>
            <span className={styles.numberDown}>
              -12%
              <ArrowDownOutlined />
            </span>
          </div>
        </div>
      </div>
      <div className={styles.transportationCostContent}>
        <ClassificationBarChart />
      </div>
    </div>
  );
}
