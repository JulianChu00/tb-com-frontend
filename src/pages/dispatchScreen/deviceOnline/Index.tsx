/*
 * @fileTile:
 * @Description:设备在线
 * @Autor: zsf
 * @Date: 2024-04-19 11:48:14
 * @LastEditTime: 2024-04-29 17:03:51
 */
import React from 'react';
import BoxHeader from '../components/BoxHeader';
import styles from '../index.less';
import Card from './Card';
import PieCharts from './PieCharts';
import { Progress } from 'antd';
export default function DeviceOnline() {
  return (
    <div className={styles.deviceOnlineWarp}>
      <BoxHeader title="设备在线情况" />
      <div className={styles.deviceContent}>
        <div className={styles.deviceContentRow}>
          <Card icon="shebei01.png" title="GPS设备" total={457} online={157} />
          <PieCharts percent={44}/>

        </div>
        <div className={`${styles.deviceContentRow} ${styles.deviceContentRowBottom}`}>
          <Card icon="shebei02.png" title="温度设备" total={347} online={238} />
          <PieCharts percent={67}/>
          
        </div>
      </div>
    </div>
  );
}
