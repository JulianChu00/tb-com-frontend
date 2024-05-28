/*
 * @fileTile:
 * @Description: 异常告警
 * @Autor: zsf
 * @Date: 2024-04-22 10:39:23
 * @LastEditTime: 2024-05-15 11:36:04
 */
import React, { useEffect, useState } from 'react';
import { Space } from 'antd';
import { connect } from 'dva';

import BoxHeader from './components/BoxHeader';
import AbnormalCard from './components/AbnormalCard';
import AbnormalWarnModal from './components/AbnormalWarnModal';
import styles from './index.less';
import { getGpsAbnormalAlarm, getGpsAbnormalAlarmDetail } from '@/services/Screen';
import moment from 'moment';
import { Loading } from '@/components/Loading';
const Name_Space = 'globalDva';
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
function AbnormalWarn(props: any) {
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常告警弹窗
  const { dateRange, isOpenDatePanel, dispatch, refreshFlag } = props;
  const [loading, setLoading] = useState(true); //
  const [abnormalData, setAbnormalData] = useState({}); //
  const [initDataList, setInitDataList] = useState([]); //数据原始列表
  const [dataNumber, setDataNumber] = useState({
    abnormalParking: 0,
    abnormalTemp: 0,
    abnormalTimeliness: 0,
    deviceOffline: 0,
    routeOffset: 0,
  });
  const queryData = () => {
    setLoading(true);
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
    };
    getGpsAbnormalAlarm(params).then((res: any) => {
      if (res.code === 200) {
        const { gpsAlarmsList } = res.data;
        const new_gpsAlarmsList = gpsAlarmsList.map((item: any) => {
          return {
            ...item,
            name: item.plateNumber,
            value: [Number(item.location.lng), Number(item.location.lat)],
          };
        });
        setAbnormalData(res.data);
        upDateCarList(new_gpsAlarmsList);

        setLoading(false);
        queryDataDetail(res.data);
      } else {
        setLoading(false);
        setAbnormalData({});
      }
    });
  };
  // 查询报警弹窗详情（也是地图异常车辆数据）
  const queryDataDetail = (data: any) => {
    getGpsAbnormalAlarmDetail({
      realTimeStart: data.realTimeStart,
      realTimeEnd: data.realTimeEnd,
      // realTimeStart: '2024-05-10 11:00:00',
      // realTimeEnd: '2024-05-13 11:30:00',
    }).then((res: any) => {
      if (res.code === 200) {
        const {
          abnormalParking,
          abnormalTemp,
          abnormalTimeliness,
          deviceOffline,
          routeOffset,
          driverMap,
        } = res.data;

        const new_abnormalParking = abnormalParking.map((item: any) => {
          return {
            ...item,
            driver: driverMap[item.vehicleNo],
            type: '异常停车',
          };
        });
        const new_abnormalTemp = abnormalTemp.map((item: any) => {
          return {
            ...item,
            driver: driverMap[item.vehicleName],
            type: '温度异常',
            vehicleNo: item.vehicleName,
            alarmStartTime: item.gpsTime,
            alarmContent: `温度1【${item.temp1 || '-'}】,温度2【${
              item.temp2 || '-'
            }】,温度超出预设的温湿度上下限值或温度异常`,
          };
        });
        const new_abnormalTimeliness = abnormalTimeliness.map((item: any) => {
          return {
            ...item,
            driver: driverMap[item.plateNumber],
            vehicleNo: item.plateNumber,
            alarmContent: item.state,
            alarmStartTime: item.updateTime,
            type: '时效异常',
          };
        });
        const new_deviceOffline = deviceOffline.map((item: any) => {
          return {
            ...item,
            driver: driverMap[item.vehicleNo],
            type: '设备离线',
          };
        });
        const new_routeOffset = routeOffset.map((item: any) => {
          return {
            ...item,
            driver: driverMap[item.vehicleNo],
            type: '路线偏移',
          };
        });
        const new_dataList = [
          ...new_abnormalParking,
          ...new_abnormalTemp,
          ...new_abnormalTimeliness,
          ...new_deviceOffline,
          ...new_routeOffset,
        ];
        setInitDataList(new_dataList);

        setDataNumber({
          abnormalParking: abnormalParking.length,
          abnormalTemp: abnormalTemp.length,
          abnormalTimeliness: abnormalTimeliness.length,
          deviceOffline: deviceOffline.length,
          routeOffset: routeOffset.length,
        });
        setLoading(false);
      } else {
        setLoading(false);
        setInitDataList([]);
        setDataNumber({
          abnormalParking: 0,
          abnormalTemp: 0,
          abnormalTimeliness: 0,
          deviceOffline: 0,
          routeOffset: 0,
        });
      }
    });
  };
  const upDateCarList = (dataList: any) => {
    dispatch({
      type: `${Name_Space}/updateState`,
      payload: {
        anbormalCarList: dataList,
      },
    });
  };
  useEffect(() => {
    if (!isOpenDatePanel || refreshFlag) {
      queryData();
    }
  }, [dateRange, isOpenDatePanel, refreshFlag]);
  // 展示告警弹窗
  const handleShowDetail = () => {
    setAbnormalModalVisible(true);
  };
  return (
    <>
      {abnormalModalVisible ? (
        <AbnormalWarnModal
          setAbnormalModalVisible={setAbnormalModalVisible}
          initDataList={initDataList}
          dataNumber={dataNumber}
        />
      ) : (
        ''
      )}
      <div className={styles.abnormalWarn}>
        <BoxHeader
          title="异常告警"
          queryData={handleShowDetail}
          totalAlarmCount={abnormalData.totalAlarmCount}
        />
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
export default connect((state) => state)(AbnormalWarn);
