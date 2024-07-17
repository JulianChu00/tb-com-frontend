/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-07-11 09:40:28
 * @LastEditTime: 2024-07-16 11:33:56
 */
import React from 'react';
import styles from '../dataSummary.less';
import MonthlyData from './MonthlyData';
import RegionData from './RegionData';
import RegionDetail from './RegionDetail';
import RegionFreight from './RegionFreight';
import MonthDepart from './MonthDepart';
export default function Index(props: any) {
  const { deptNoStr, refreshFlag, isOpenDatePanel, currentMonth } = props;

  return (
    <div className={styles.dataSummaryContent}>
      <div className={styles.topMonthWarp}>
        <MonthlyData
          refreshFlag={refreshFlag}
          deptNoStr={deptNoStr}
          isOpenDatePanel={isOpenDatePanel}
          currentMonth={currentMonth}
        />
        <RegionFreight
          isOpenDatePanel={isOpenDatePanel}
          currentMonth={currentMonth}
          refreshFlag={refreshFlag}
          deptNoStr={deptNoStr}
        />
      </div>
      <RegionData
        isOpenDatePanel={isOpenDatePanel}
        currentMonth={currentMonth}
        refreshFlag={refreshFlag}
        deptNoStr={deptNoStr}
      />
      <MonthDepart
        isOpenDatePanel={isOpenDatePanel}
        currentMonth={currentMonth}
        refreshFlag={refreshFlag}
        deptNoStr={deptNoStr}
      />
      <RegionDetail
        isOpenDatePanel={isOpenDatePanel}
        currentMonth={currentMonth}
        refreshFlag={refreshFlag}
        deptNoStr={deptNoStr}
      />
    </div>
  );
}
