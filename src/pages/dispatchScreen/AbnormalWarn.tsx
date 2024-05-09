/*
 * @fileTile:
 * @Description: 异常告警
 * @Autor: zsf
 * @Date: 2024-04-22 10:39:23
 * @LastEditTime: 2024-05-09 10:23:32
 */
import React, { useEffect, useState } from 'react';
import { Space } from 'antd';

import BoxHeader from './components/BoxHeader';
import AbnormalCard from './components/AbnormalCard';
import AbnormalWarnModal from './components/AbnormalWarnModal';
import styles from './index.less';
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
  const queryData = (params?: any) => {
    console.log(params, 'params');
  };
  useEffect(() => {
    if (!isOpenDatePanel) {
      queryData('1');
    }
  }, [dateRange, isOpenDatePanel]);
  return (
    <>
      {abnormalModalVisible ? (
        <AbnormalWarnModal setAbnormalModalVisible={setAbnormalModalVisible} />
      ) : (
        ''
      )}
      <div className={styles.abnormalWarn}>
        <BoxHeader title="异常告警" queryData={queryData} />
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
                number={5}
                color="#FF2C2C"
                setAbnormalModalVisible={setAbnormalModalVisible}
              />
              <AbnormalCard
                title="温度异常"
                icon="gaojing_02.png"
                number={5}
                color="#FFC014"
                setAbnormalModalVisible={setAbnormalModalVisible}
              />
            </div>
            <div className={styles.abnormalRow}>
              <AbnormalCard
                title="异常停车"
                icon="gaojing_02.png"
                number={5}
                color="#6FDCFF"
                setAbnormalModalVisible={setAbnormalModalVisible}
              />
              <AbnormalCard
                title="路线偏移"
                icon="gaojing_03.png"
                number={5}
                color="#6FDCFF"
                setAbnormalModalVisible={setAbnormalModalVisible}
              />
              <AbnormalCard
                title="时效异常"
                icon="gaojing_04.png"
                number={5}
                color="#6FDCFF"
                setAbnormalModalVisible={setAbnormalModalVisible}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
