import React, { useEffect } from 'react';
import * as echarts from 'echarts';
import styles from '../index.less';
import { Progress } from 'antd';

export default function PieCharts(props: any) {
  const { percent } = props;
  return (
    <Progress
      className={styles.devicePieCharts}
      type="circle"
      strokeColor={{
        '0%': '#108ee9',
        '100%': '#87d068',
      }}
      strokeLinecap="butt"
      width={80}
      strokeWidth={15}
      percent={percent}
      trailColor="#276078"
    />
  );
}
