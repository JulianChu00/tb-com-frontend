/*
 * @fileTile:
 * @Description:异常报警弹窗
 * @Autor: zsf
 * @Date: 2024-04-24 15:39:11
 * @LastEditTime: 2024-07-02 14:56:33
 */
import { CloseCircleFilled } from '@ant-design/icons';
import React, { useRef, useState, useEffect } from 'react';
import styles from './abnormalWarnModal.less';
import { Row, Col, Space, Carousel } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { showCarCode } from '../common';
import _ from 'lodash';
import classNames from 'classnames';
import moment from 'moment';
import CustomIcon from '@/utils/CustomIcon';
import { getGpsAbnormalAlarmDetail } from '@/services/Screen';
import { Loading } from '@/components/Loading';

export default function AbnormalWarnModal(props: any) {
  const { setAbnormalModalVisible, abnormalData, alarmList, from,deptNoStr } = props;
  const carouselRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentTab, setCurrentTab] = useState('');
  const [dataList, setDataList] = useState([]); //数据列表
  const [initDataList, setInitDataList] = useState([]); //数据原始列表
  const [loading, setLoading] = useState(true); //

  const [dataNumber, setDataNumber] = useState({
    abnormalParking: 0,
    abnormalTemp: 0,
    abnormalTimeliness: 0,
    deviceOffline: 0,
    routeOffset: 0,
  });
  const queryDataDetail = () => {
    getGpsAbnormalAlarmDetail({
      realTimeStart: abnormalData.realTimeStart,
      realTimeEnd: abnormalData.realTimeEnd,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',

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
        setDataList(new_dataList);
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
  const getAlarmList = () => {
    const new_alarmList = alarmList.map((item) => {
      if (item.frontType === '异常停车') {
        return {
          ...item,
          driver: item.driver_name,
          type: item.frontType,
        };
      } else if (item.frontType === '温度异常') {
        return {
          ...item,
          driver: item.driver_name,
          type: item.frontType,
          vehicleNo: item.vehicleName,
          alarmStartTime: item.gpsTime,
          alarmContent: `温度1【${item.temp1 || '-'}】,温度2【${
            item.temp2 || '-'
          }】,温度超出预设的温湿度上下限值或温度异常`,
        };
      } else if (item.frontType === '时效异常') {
        return {
          ...item,
          driver: item.driver_name,
          type: item.frontType,
          vehicleNo: item.plateNumber,
          alarmContent: item.state,
          alarmStartTime: item.updateTime,
        };
      }else if (item.frontType === '设备离线' ||item.frontType === '路线偏移') {
        return {
          ...item,
          driver: item.driver_name,
          type: item.frontType,
        };
      }else {
        return {...item}
      }
    });
    const abnormalParking=new_alarmList.filter((it)=>it.type==='异常停车')
    const abnormalTemp=new_alarmList.filter((it)=>it.type==='温度异常')
    const abnormalTimeliness=new_alarmList.filter((it)=>it.type==='时效异常')
    const deviceOffline=new_alarmList.filter((it)=>it.type==='设备离线')
    const routeOffset=new_alarmList.filter((it)=>it.type==='路线偏移')
    setInitDataList(new_alarmList);
    setDataList(new_alarmList);
    setDataNumber({
      abnormalParking: abnormalParking.length,
      abnormalTemp: abnormalTemp.length,
      abnormalTimeliness: abnormalTimeliness.length,
      deviceOffline: deviceOffline.length,
      routeOffset: routeOffset.length,
    });
    setLoading(false);
  };
  useEffect(() => {
    if (from === 'map') {
      getAlarmList();
      return;
    }
    queryDataDetail();
  }, []);
  const warnList = [
    {
      label: '严重告警',
      value: '1',
      color: '#FF2C2C',
    },
    {
      label: '重要告警',
      value: '1',
      color: '#FF8C00',
    },
    {
      label: '一般告警',
      value: '10',
      color: '#00B7FF',
    },
  ];
  const typeList = [
    {
      label: '设备离线',
      value: dataNumber.deviceOffline || 0,
    },
    {
      label: '温度异常',
      value: dataNumber.abnormalTemp || 0,
    },
    {
      label: '异常停车',
      value: dataNumber.abnormalParking || 0,
    },
    {
      label: '路线偏移',
      value: dataNumber.routeOffset || 0,
    },
    {
      label: '时效异常',
      value: dataNumber.abnormalTimeliness || 0,
    },
  ];

  const nowIndex = (e) => {
    setCurrentIndex(e);
  };
  const nextCard = () => {
    if (!dataList.length) return;
    carouselRef.current.next();
  };
  const prevCard = () => {
    if (!dataList.length) return;
    carouselRef.current.prev();
  };
  const handleSearch = (label: string) => {
    if (label === currentTab) {
      setCurrentTab('');
      setDataList(initDataList);
    } else {
      const new_data = initDataList.filter((it) => it.type === label);
      setDataList(new_data);
      setCurrentTab(label);
    }
  };
  const newDataList = _.chunk(dataList, 3);
  // 求dataNumber各项之和
  const dataNumberSum = Object.values(dataNumber).reduce((a, b) => a + b);
  return (
    <div className={styles.abnormalWarnModalMask}>
      {loading ? (
        <div className={styles.abnormalModalContent}>
          <Loading tip="加载中" show={loading} />
        </div>
      ) : (
        <div className={styles.abnormalModalContent}>
          <div className={styles.abnormalModalHeader}>
            <span className={styles.abnormalTitle}>异常报警（{dataNumberSum}）</span>
            <CloseCircleFilled
              className={styles.abnormalClose}
              onClick={() => {
                setAbnormalModalVisible(false);
              }}
            />
          </div>
          <Row className={styles.searchWarp}>
            {/* <Col span={10}>
              <Space>
                {warnList.map((item) => {
                  return (
                    <div className={styles.abnormalSearchTag} style={{ color: item.color }}>
                      <WarningFilled />
                      {item.label}({item.value})
                    </div>
                  );
                })}
              </Space>
            </Col> */}
            <Col span={14} className={styles.rightWarp}>
              <Space>
                {typeList.map((item) => {
                  return (
                    <div
                      className={classNames({
                        [styles.typeSearchTag]: true,
                        [styles.typeSearchTagSelect]: item.label === currentTab,
                      })}
                      onClick={() => {
                        handleSearch(item.label);
                      }}
                    >
                      {item.label}({item.value})
                    </div>
                  );
                })}
              </Space>
            </Col>
          </Row>
          {newDataList.length ? (
            <div className={styles.abnormalContainer}>
              <div
                className={styles.leftIconWarp}
                onClick={prevCard}
                style={{ cursor: dataList.length ? 'pointer' : 'no-drop' }}
              >
                <img src={`${IMAGE_PATH}/screen/fanye01.png`} />
              </div>
              <div className={styles.abnormalContent}>
                <Carousel
                  ref={carouselRef}
                  afterChange={(e) => {
                    nowIndex(e);
                  }}
                  dots={false}
                >
                  {newDataList.map((item, index) => {
                    return (
                      <div key={index}>
                        {item.map((it, i) => {
                          if (it.type === '温度异常') {
                            return <TempCard data={it} key={i} index={i} />;
                          }
                          return <AbnormalCard data={it} key={i} index={i} />;
                        })}
                      </div>
                    );
                  })}
                </Carousel>
              </div>
              <div
                className={styles.rightIconWarp}
                onClick={nextCard}
                style={{ cursor: dataList.length ? 'pointer' : 'no-drop' }}
              >
                <img src={`${IMAGE_PATH}/screen/fanye02.png`} />
              </div>
            </div>
          ) : (
            <NoData />
          )}
        </div>
      )}
    </div>
  );
}
function AbnormalCard(props: any) {
  const { data, index } = props;
  const colorMap = {
    设备离线: '#FF1818',
    温度异常: '#FF8C00',
    异常停车: '#008CFF',
  };
  const handleOpenPage = () => {
    window.open(data.webShareUrl);
  };
  return (
    <div className={styles.abnormalCard} style={{ marginRight: index === 2 ? '0' : '30px' }}>
      <div className={styles.cardTag} style={{ background: colorMap[data.type] }}>
        {data.type}告警
      </div>
      <div className={styles.cardHeader}>
        <img src={`${IMAGE_PATH}/screen/chel.png`} />
        {showCarCode(data.vehicleNo)}
      </div>
      {/* <div className={styles.routeWarp}>
        <div>{data.startPoint}</div>
        <div className={styles.driverWarp}>
          <div className={styles.driverItem}></div>
        </div>
        <div>
          {data.endList.map((it) => {
            return (
              <div className={styles.pointImgWarp}>
                <img className={styles.pointImg} src={`${IMAGE_PATH}/screen/point.png`} />
                <span>{it}</span>
              </div>
            );
          })}
        </div>
      </div> */}
      <div className={styles.listWarp}>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>司机：</span>
          <span className={styles.rowValue}>{data.driver}</span>
        </div>
        {/* <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警状态：</span>
          <span className={styles.rowValue}>-</span>
        </div> */}
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警开始时间：</span>
          <span className={styles.rowValue}>
            {data.alarmStartTime
              ? moment(data.alarmStartTime).format('YYYY-MM-DD HH:mm:ss')
              : moment().format('YYYY-MM-DD HH:mm:ss')}
          </span>
        </div>
        {/* <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警结束时间：</span>
          <span className={styles.rowValue}>-</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警开始位置：</span>
          <span className={styles.rowValue}>-</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警结束位置：</span>
          <span className={styles.rowValue}>-</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>持续时长：</span>
          <span className={styles.rowValue}>-</span>
        </div> */}
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警内容：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.type === '时效异常' ? '当前运输存在延迟送货风险，请注意' : data.alarmContent}
          </span>
        </div>
        {data.type === '时效异常' ? (
          <div className={styles.dataItemRow}>
            <i className={styles.rowPoint}></i>
            <span className={styles.rowLabel}>内容详情：</span>
            <span className={styles.rowValue} style={{ flex: 1 }}>
              {data.customerName}
            </span>
          </div>
        ) : (
          ''
        )}
        {data.type === '时效异常' ? (
          <div className={styles.dataItemRow}>
            <i className={styles.rowPoint}></i>
            <span className={styles.rowLabel}>期望时间：</span>
            <span className={styles.rowValue} style={{ flex: 1 }}>
              {data.orderTime}
            </span>
          </div>
        ) : (
          ''
        )}
        {data.type === '时效异常' ? (
          <div className={styles.dataItemRow}>
            <i className={styles.rowPoint}></i>
            <span className={styles.rowLabel}>装运单号：</span>
            <span className={styles.rowValue} style={{ flex: 1 }}>
              {data.deliveryNo}
            </span>
          </div>
        ) : (
          ''
        )}
        {data.type === '时效异常' ? (
          <div className={styles.dataItemRow}>
            <i className={styles.rowPoint}></i>
            <span className={styles.rowLabel}>销售单号：</span>
            <span className={styles.rowValue} style={{ flex: 1 }}>
              {data.salesNo}
            </span>
          </div>
        ) : (
          ''
        )}
        {data.type === '时效异常' ? (
          <div className={styles.dataItemRow}>
            <i className={styles.rowPoint}></i>
            <span className={styles.rowLabel}>当前位置：</span>
            <span className={styles.rowValue} style={{ flex: 1 }}>
              {data.address}
            </span>
          </div>
        ) : (
          ''
        )}

        {data.type === '时效异常' ? (
          ''
        ) : (
          <div className={styles.dataItemRow}>
            <i className={styles.rowPoint}></i>
            <span className={styles.rowLabel}>查看详情：</span>
            {data.webShareUrl ? (
              <CustomIcon
                type="icon-ditu"
                onClick={handleOpenPage}
                style={{ color: '#00DDFF', fontSize: 16, cursor: 'pointer' }}
              />
            ) : (
              <span style={{ color: '#00DDFF' }}>-</span>
            )}
          </div>
        )}

        {/* <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>导航里程(km)：</span>
          <span className={styles.rowValue}>-</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>行驶里程(km)：</span>
          <span className={styles.rowValue}>-</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>货物/重量：</span>
          <span className={styles.rowValue}>-</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预计到达时间：</span>
          <span className={styles.rowValue}>-</span>
        </div> */}
      </div>
    </div>
  );
}
function TempCard(props: any) {
  const { data, index } = props;
  const colorMap = {
    设备离线: '#FF1818',
    温度异常: '#FF8C00',
    异常停车: '#008CFF',
  };
  const handleOpenPage = () => {
    window.open(data.webShareUrl);
  };
  return (
    <div className={styles.abnormalCard} style={{ marginRight: index === 2 ? '0' : '30px' }}>
      <div className={styles.cardTag} style={{ background: colorMap[data.type] }}>
        {data.type}告警
      </div>
      <div className={styles.cardHeader}>
        <img src={`${IMAGE_PATH}/screen/chel.png`} />
        {showCarCode(data.vehicleNo)}
      </div>

      <div className={styles.listWarp}>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>司机：</span>
          <span className={styles.rowValue}>{data.driver}</span>
        </div>

        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>温度1：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.temp1}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>温度2：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.temp2}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>温度3：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.temp3}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>温度4：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.temp4}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>位置：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.adree}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>车辆状态：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.stateStr}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>告警状态：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.alarmStr}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警内容：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            {data.alarmContent}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警开始时间：</span>
          <span className={styles.rowValue}>
            {data.alarmStartTime
              ? moment(data.alarmStartTime).format('YYYY-MM-DD HH:mm:ss')
              : moment().format('YYYY-MM-DD HH:mm:ss')}
          </span>
        </div>
      </div>
    </div>
  );
}
function NoData() {
  return (
    <div className={styles.abnormalContainerNoData}>
      <img src={`${IMAGE_PATH}/screen/nodata.png`} />
      <span>暂无数据</span>
    </div>
  );
}
