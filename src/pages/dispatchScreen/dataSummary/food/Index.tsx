import React from 'react';
import styles from '../dataSummary.less';
import MonthlyData from './MonthlyData';
import RegionData from './RegionData';
import RegionDetail from './RegionDetail';
import RegionFreight from './RegionFreight';
export default function Index(props: any) {
  const { deptNoStr, refreshFlag, isOpenDatePanel, currentMonth } = props;

  return (
    <div className={styles.dataSummaryContent}>
      <MonthlyData
        refreshFlag={refreshFlag}
        deptNoStr={deptNoStr}
        isOpenDatePanel={isOpenDatePanel}
        currentMonth={currentMonth}
      />
      <div className={styles.foodBottomWarp}>
        <RegionData />
        <div className={styles.rightWarp}>
          <RegionDetail
            isOpenDatePanel={isOpenDatePanel}
            currentMonth={currentMonth}
            refreshFlag={refreshFlag}
            deptNoStr={deptNoStr}
          />
          <RegionFreight
            isOpenDatePanel={isOpenDatePanel}
            currentMonth={currentMonth}
            refreshFlag={refreshFlag}
            deptNoStr={deptNoStr}
          />
        </div>
      </div>
    </div>
  );
}
