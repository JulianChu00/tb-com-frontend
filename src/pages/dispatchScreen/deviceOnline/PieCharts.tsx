import React, { useEffect, useState } from 'react';
import * as echarts from 'echarts';
import styles from '../index.less';
import { Progress } from 'antd';

export default function PieCharts(props: any) {
  const { percent } = props;
  const [defaultWidth, setDefaultWidth] = useState(80);
  useEffect(() => {
    const width = (4.16 / 100) * document.documentElement.clientWidth;
    setDefaultWidth(width);
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, []);
  const resizeChart = () => {
    const width = (4.16 / 100) * document.documentElement.clientWidth;
    setDefaultWidth(width);
  };
  return (
    <div className={styles.devicePieChartsBox}>
      <Progress
        className={styles.devicePieCharts}
        type="circle"
        strokeColor={{
          '0%': '#108ee9',
          '100%': '#87d068',
        }}
        showInfo={false}
        strokeLinecap="butt"
        width={defaultWidth}
        strokeWidth={15}
        percent={percent}
        trailColor="#276078"
      />
      <div className={styles.percent}>{percent}%</div>
    </div>
  );
}
