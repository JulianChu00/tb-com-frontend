/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-07-09 14:14:54
 * @LastEditTime: 2024-07-09 14:37:28
 */
import TopCard from '../components/TopCard';
import styles from './index.less';
import React from 'react';

export default function ColdCard(props: any) {
  const { showTop, isManager } = props;
  return (
    <div className={styles.contentTop2} style={{ display: showTop ? 'flex' : 'none' }}>
      <TopCard
        isManager={isManager}
        title="总车次"
        number={111}
        icon="icon01_zyd.png"
        color="#EFB440"
      />
      <TopCard
        isManager={isManager}
        title="总里程"
        number={111}
        icon="icon01_zyd.png"
        color="#EFB440"
      />
      <TopCard
        isManager={isManager}
        title="总订单数"
        number={111}
        icon="icon01_zyd.png"
        color="#EFB440"
      />
      <TopCard
        isManager={isManager}
        title="总货量"
        number={111}
        icon="icon01_zyd.png"
        color="#EFB440"
      />
      <TopCard
        isManager={isManager}
        title="客户数"
        number={111}
        icon="icon01_zyd.png"
        color="#EFB440"
      />
    </div>
  );
}
