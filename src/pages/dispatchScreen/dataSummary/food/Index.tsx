import React from 'react';
import styles from '../dataSummary.less';
import MonthlyData from './MonthlyData';
import RegionData from './RegionData';
import RegionDetail from './RegionDetail';
import RegionFreight from './RegionFreight';
export default function Index() {
  return (
    <div className={styles.dataSummaryContent}>
      <MonthlyData />
      <div className={styles.foodBottomWarp}>
        <RegionData />
        <div className={styles.rightWarp}>
          <RegionDetail />
          <RegionFreight />
        </div>
      </div>
    </div>
  );
}
