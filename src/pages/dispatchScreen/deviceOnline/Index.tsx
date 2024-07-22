/*
 * @fileTile:
 * @Description:设备在线
 * @Autor: zsf
 * @Date: 2024-04-19 11:48:14
 * @LastEditTime: 2024-07-18 11:12:50
 */
import React, { useState, useEffect } from 'react';
import BoxHeader from '../components/BoxHeader';
import styles from '../index.less';
import Card from './Card';
import PieCharts from './PieCharts';
import { Loading } from '@/components/Loading';

import { getEquipmentOnlineStatistics } from '@/services/Screen';
interface DeviceType {
  activeCount: Number;
  onlineCount: Number;
  tempTotalCount: Number;
  tempActiveCount: Number;
  totalCount: Number;
  tempOnlineCount: Number;
}
export default function DeviceOnline(props:any) {
  const {deptNoStr}=props;
  const [deviceData, setDeviceData] = useState<DeviceType | any>({
    activeCount: 0,
    onlineCount: 0,
    tempTotalCount: 0,
    tempActiveCount: 0,
    totalCount: 0,
    tempOnlineCount: 0,
  });
  const [loading, setLoading] = useState(true); //

  const queryData = () => {
    getEquipmentOnlineStatistics({
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',

    }).then((res: any) => {
      if (res.code === 200) {
        setDeviceData(res.data);
        setLoading(false);
      } else {
        setDeviceData({
          activeCount: 0,
          onlineCount: 0,
          tempTotalCount: 0,
          tempActiveCount: 0,
          totalCount: 0,
          tempOnlineCount: 0,
        });
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    queryData();
  }, [deptNoStr]);
  // js向上取整
  const percent = deviceData.totalCount
    ? Math.ceil((deviceData.onlineCount / deviceData.totalCount) * 100)
    : 0;
  const tempTercent = deviceData.tempTotalCount
    ? Math.ceil((deviceData.tempOnlineCount / deviceData.tempTotalCount) * 100)
    : 0;
  return (
    <div className={styles.deviceOnlineWarp}>
      <BoxHeader title="设备在线情况" />
      {loading ? (
        <div className={styles.deviceContent}>
          <Loading tip="加载中" show={loading} />
        </div>
      ) : (
        <div className={styles.deviceContent}>
          <div className={styles.deviceContentRow}>
            <Card
              icon="shebei01.png"
              title="GPS设备"
              total={deviceData.totalCount}
              online={deviceData.onlineCount}
            />
            <PieCharts percent={percent} />
          </div>
          <div className={`${styles.deviceContentRow} ${styles.deviceContentRowBottom}`}>
            <Card
              icon="shebei02.png"
              title="温度设备"
              total={deviceData.tempTotalCount}
              online={deviceData.tempOnlineCount}
            />
            <PieCharts percent={tempTercent} />
          </div>
        </div>
      )}
    </div>
  );
}
