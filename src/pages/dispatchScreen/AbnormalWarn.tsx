/*
 * @fileTile:
 * @Description: 异常告警
 * @Autor: zsf
 * @Date: 2024-04-22 10:39:23
 * @LastEditTime: 2024-05-10 13:24:44
 */
import React, { useEffect, useState } from 'react';
import { Space } from 'antd';

import BoxHeader from './components/BoxHeader';
import AbnormalCard from './components/AbnormalCard';
import AbnormalWarnModal from './components/AbnormalWarnModal';
import styles from './index.less';
import { getGpsAbnormalAlarm } from '@/services/Screen';
import moment from 'moment';
import { Loading } from '@/components/Loading';

const warnLegendData = [
  {
    label: '严重告警',
    color: '#FF2C2C',
  },
  {
    label: '重要告警',
    color: '#FFC014',
  },
  {
    label: '一般告警',
    color: '#6FE7FF',
  },
];
export default function AbnormalWarn(props: any) {
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常告警弹窗
  const { dateRange, isOpenDatePanel } = props;
  const [loading, setLoading] = useState(true); //
  const [abnormalData, setAbnormalData] = useState({}); //

  const queryData = () => {
    setLoading(true);
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
    };
    getGpsAbnormalAlarm(params).then((res: any) => {
      if (res.code === 200) {
        setAbnormalData(res.data)
        setLoading(false);
      } else {
        setLoading(false);
        setAbnormalData({})
      }
    });
  };
  useEffect(() => {
    if (!isOpenDatePanel) {
      queryData();
    }
  }, [dateRange, isOpenDatePanel]);
  // 展示告警弹窗
  const handleShowDetail=()=>{
    setAbnormalModalVisible(true)
  }
  return (
    <>
      {abnormalModalVisible ? (
        <AbnormalWarnModal setAbnormalModalVisible={setAbnormalModalVisible} realTimeStart={abnormalData.realTimeStart} realTimeEnd={abnormalData.realTimeEnd}/>
      ) : (
        ''
      )}
      <div className={styles.abnormalWarn}>
        <BoxHeader title="异常告警" queryData={handleShowDetail} totalAlarmCount={abnormalData.totalAlarmCount}/>
        {loading ? (
          <div className={styles.abnormalWarnContent}>
            <Loading tip="加载中" show={loading} />
          </div>
        ) : (
          <div className={styles.abnormalWarnContent}>
            {/* <Space className={styles.abnormalWarnContentTitle} size="large">
            {warnLegendData.map(({ label, color }) => {
              return (
                <div key={label} className={styles.abnormalWarnContentTitleIcon}>
                  <div className={styles.iconLegend} style={{ background: color }}></div>
                  <span>{label}</span>
                </div>
              );
            })}
          </Space> */}
            <div className={styles.abnormalWarp}>
              <div className={styles.abnormalRow}>
                <AbnormalCard
                  title="设备离线"
                  icon="gaojing_01.png"
                  data={abnormalData.deviceOffline}
                  color="#FF2C2C"
                  setAbnormalModalVisible={setAbnormalModalVisible}
                />
                <AbnormalCard
                  title="温度异常"
                  icon="gaojing_02.png"
                  data={abnormalData.abnormalTemp}
                  color="#FFC014"
                  setAbnormalModalVisible={setAbnormalModalVisible}
                />
              </div>
              <div className={styles.abnormalRow}>
                <AbnormalCard
                  title="异常停车"
                  icon="gaojing_02.png"
                  color="#6FDCFF"
                  data={abnormalData.abnormalParking}
                  setAbnormalModalVisible={setAbnormalModalVisible}
                />
                <AbnormalCard
                  title="路线偏移"
                  icon="gaojing_03.png"
                  data={abnormalData.routeOffset}
                  color="#6FDCFF"
                  setAbnormalModalVisible={setAbnormalModalVisible}
                />
                <AbnormalCard
                  title="时效异常"
                  icon="gaojing_04.png"
                  color="#6FDCFF"
                  data={abnormalData.abnormalTimeliness}
                  setAbnormalModalVisible={setAbnormalModalVisible}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
