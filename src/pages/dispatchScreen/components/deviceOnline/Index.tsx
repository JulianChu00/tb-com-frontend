/*
 * @fileTile:
 * @Description:设备在线
 * @Autor: zsf
 * @Date: 2024-04-19 11:48:14
 * @LastEditTime: 2024-04-19 14:14:32
 */
import React from 'react';
import BoxHeader from '../BoxHeader';
import styles from '../../index.less';
import Card from './Card';
import PieCharts from './PieCharts';

export default function DeviceOnline() {
  return (
    <div className={styles.deviceOnlineWarp}>
      <BoxHeader title="设备在线情况" />
      <div className={styles.deviceContent}>
        <div className={styles.deviceContentRow}>
          <Card icon="shebei01.png" title="GPS设备" total={100} online={20} />
          <PieCharts id="GPS" />
        </div>
        <div className={`${styles.deviceContentRow} ${styles.deviceContentRowBottom}`}>
          <Card icon="shebei02.png" title="温度设备" total={100} online={20} />
          <PieCharts id="temperature" />
        </div>
      </div>
    </div>
  );
}
