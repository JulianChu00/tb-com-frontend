/*
 * @fileTile: 里程&费用信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 14:30:23
 * @LastEditTime: 2024-08-20 15:38:47
 */
import React, { useState, useEffect } from 'react';
import {
  Descriptions,
  Divider,
  Row,
  Col,
  Input,
  InputNumber,
  Button,
  Select,
  Tooltip,
  message,
  Modal,
  Space,
  Popover,
} from 'antd';
import _ from 'lodash';
import { history } from 'umi';
import styles from '../dispatchStyle.less';
import { setGpsParams } from '@/utils/session';
import { getMomentDate, hasRole } from '@/utils/utils';
import { useModel } from 'umi';
import { getRole } from '@/utils/session';

import { queryAllCompany } from '@/services/Freight';
import { getCarList } from '@/services/Basic';
import {
  SyncOutlined,
  LoadingOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { getTruckDistanceOnline, getDictDataList, queryRouterPath } from '@/services/Common';
import TrunkRoutePolicyModal from './TrunkRoutePolicyModal';
import { usePublish } from '@/utils/pubsubHook';
import { handleAutoCalc } from '@/services/Logistics';
function isFound(arr1: any, arr2: any, isPigOrder: boolean) {
  let found = false;
  // 如果是安徽大区 只能是生猪才能看见
  if (arr1.length === 1 && arr1[0] == 202) {
    if (isPigOrder) {
      found = true;
      return found;
    }
    return found;
  }

  for (let i = 0; i < arr2.length; i++) {
    if (arr1.indexOf(arr2[i]) > -1) {
      found = true;
      break;
    }
  }
  return found;
}

export default function MileageCost(props: any) {
  const { initialState } = useModel('@@initialState');
  const currentUserDepts = initialState?.currentUser?.depts; //当前登录人角色
  const currentUser = currentUserDepts ? currentUserDepts.map((it) => it.deptId) : [];

  const rightRole = [356, 103, 203, 105, 202]; //东营、泰荷、物流中心 、江苏大区，安徽大区（只有生猪能看）能看
  const isAdmin = (getRole() && JSON.parse(getRole())) || false; //是否是管理员

  const [allCompany, setAllCompany] = useState([]);
  const [loading, setLoading] = useState(false); //查询导航里程
  const [currentKey, setCurrentKey] = useState(''); //当前查询的导航里程
  const [trunkRoutePolicy, setTrunkRoutePolicy] = useState([]); //当货车路线策略
  const [trunkRoutePolicyVisible, setTrunkRoutePolicyVisible] = useState(false); //当货车路线策略选择弹窗
  const [calcLoading, setCalcLoading] = useState(false); // 自动核算loading
  const [gpsVehicleLoading, setGpsVehicleLoading] = useState(false); // GPS全程里程loading
  const [gpsFullLoading, setGpsFullLoading] = useState(false); // GPS重车里程loading
  const [fullTrajectoryLoading, setfFullTrajectoryLoading] = useState(false); // GPS全程里程运输轨迹loading
  const [VehicleTrajectoryLoading, setVehicleTrajectoryLoading] = useState(false); // GPS重车里程运输轨迹loading
  const { detailInfo, updateData, setMapVisible } = props;
  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};
  const orderInfo = detailInfo?.orderInfo || {};
  const transportOrderVehicle = detailInfo.transportOrderVehicle || [];

  const nodeRequiredList = detailInfo.nodeRequiredList || []; //节点信息
  const startNode = nodeRequiredList.find((it: any) => it.nodeName === '起点');
  const endNode = nodeRequiredList.find((it: any) => it.nodeName === '终点');

  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};
  const freightInfo = mileageAndFeeInfo.freightInfo || {};
  const [closeVisible, setCloseVisible] = useState(journeyInfo.minMileage ? true : false);
  const { orderType } = orderInfo;
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单
  const isDisabled =
    transportOrderInfo.status == '5' ||
    transportOrderInfo.operationStatus == '2' ||
    hasRole('zcnq');
  const publish = usePublish();
  // 根据车牌获取颜色
  const handleGPS = (type: string, isGo: boolean) => {
    if (!isGo) {
      if (type == 'journeyInfo.gpsFullMileage') {
        setGpsFullLoading(true);
      } else {
        setGpsVehicleLoading(true);
      }
    } else {
      if (type == 'journeyInfo.gpsFullMileage') {
        setfFullTrajectoryLoading(true);
      } else {
        setVehicleTrajectoryLoading(true);
      }
    }
    let params: any = {
      carNo: transportOrderVehicle[0].carNo,
    };
    getCarList({ pageNum: 1, pageSize: 20, carStateCode: 1, plateNumber: params.carNo })
      .then((res: any) => {
        if (res.success) {
          const licensePlateColorCode = res.data ? res.data[0].licensePlateColorCode : '';

          if (type === 'journeyInfo.gpsFullMileage') {
            params = {
              ...params,
              carColor: licensePlateColorCode, //接口查询参数
              travelTime: [startNode?.timeValue || '', endNode?.timeValue || ''],
              startPoint: startNode?.addressValue,
              endPoint: endNode?.addressValue,
            };
          } else {
            // 取出装货点
            const loadData = nodeRequiredList.filter((it) => it.nodeType == '1');
            // 卸货点
            const unLoadData = nodeRequiredList.filter((it) => it.nodeType == '2');
            params = {
              ...params,
              carColor: licensePlateColorCode, //接口查询参数
              travelTime: [
                loadData[0]?.timeValue || '',
                unLoadData[unLoadData.length - 1]?.timeValue || '',
              ],
              startPoint: loadData[0]?.addressValue,
              endPoint: unLoadData[unLoadData.length - 1]?.addressValue, //第一个装货点到最后一个卸货点
            };
          }
          setGpsParams({ ...params, type });
          if (isGo) {
            history.push(`/logistics/transportOrder/GPSDetail`);
          } else {
            getGps(params, type);
          }
        }
      })
      .catch(() => {
        setGpsFullLoading(false);
        setGpsVehicleLoading(false);
      })
      .finally(() => {
        setfFullTrajectoryLoading(false);
        setVehicleTrajectoryLoading(false);
      });
  };
  const getGps = (params: any, type: string) => {
    const { travelTime, ...restParams } = params;
    if (!travelTime[0]) {
      message.warning('时间不能为空，请点击运输轨迹回放');
      setGpsFullLoading(false);
      setGpsVehicleLoading(false);
      return;
    }
    queryRouterPath({
      ...restParams,
      startTime: travelTime[0],
      endTime: travelTime[1],
    })
      .then((res: any) => {
        if (res.code === 200) {
          const mileage = Array.isArray(res.rows) && res.rows.length ? res.rows[0].mileage : 0;
          inputOnChange(mileage, journeyInfo, type);
        } else {
          Modal.confirm({
            title: '温馨提示',
            icon: <ExclamationCircleOutlined />,
            content: (
              <>
                <span>{res.msg}</span>
                <br />
                <span style={{ color: 'red' }}>为保证GPS查询精准，请要求司机填写准确</span>
              </>
            ),
            okText: '查询运输行程',
            cancelText: '取消',
            onOk: () => {
              history.push(`/logistics/transportOrder/GPSDetail`);
            },
          });
        }
      })
      .finally(() => {
        setGpsFullLoading(false);
        setGpsVehicleLoading(false);
      });
  };
  // 同步mileageAndFeeInfo
  const inputOnChange = (value: any, target: object, key: string) => {
    const subObj = { ...target, [key.split('.')[1]]: value };
    const obj = { ...mileageAndFeeInfo, [key.split('.')[0]]: subObj };
    updateData(obj, 'mileageAndFeeInfo');
    // 如果手动修改gps里程则清空自动填入的里程缓存
    if (key == 'journeyInfo.gpsLoadedVehicleMileage') {
      localStorage.removeItem('journeyInfo.gpsLoadedVehicleMileage');
    } else if (key == 'journeyInfo.gpsFullMileage') {
      localStorage.removeItem('journeyInfo.gpsFullMileage');
    }
  };
  // select【运输单运费归属】获取freightAttribution
  const changeCompany = (value: any) => {
    const currentOption = allCompany.find((item) => {
      return item.depId === value;
    });
    const freightAttributionObj = {
      freightAttributionId: value,
      freightAttribution: currentOption?.depName,
    };
    emitTransportOrderInfo(freightAttributionObj, transportOrderInfo, 'freightAttributionObj');
  };
  // 同步transportOrderInfo
  const emitTransportOrderInfo = (value: any, target: object, key: string) => {
    const obj = { ...target, [key]: value };
    updateData(obj, 'transportOrderInfo');
  };
  // 获取运输单运费归属下拉
  const getCompanyOptions = () => {
    queryAllCompany().then((res: any) => {
      if (res.code == 200) {
        setAllCompany(res.data);
      }
    });
  };
  // 获取货车导航策略
  const getTrunkRoutePolicy = () => {
    getDictDataList({ dictType: 'trunk_route_policy' }).then((res: any) => {
      if (res.code === 200) {
        setTrunkRoutePolicy(res.rows);
      } else {
        setTrunkRoutePolicy([]);
      }
    });
  };
  useEffect(() => {
    getCompanyOptions();
    getTrunkRoutePolicy();
  }, []);

  // 获取重车导航里程
  const handleGetDis = (name: string) => {
    const params = getMapCalParams(name);
    if (!params) return;
    setTrunkRoutePolicyVisible(true);
    setCurrentKey(name);
  };
  // 选择策略后确认
  const handleConfirmTruck = (policy: any, cal: () => void) => {
    const params = getMapCalParams(currentKey);
    const { pointArr = [], ...rest } = params;
    if (loading) {
      Modal.confirm({
        title: '刷新失败',
        icon: <ExclamationCircleOutlined />,
        content: '您的操作过于频繁，请稍后再试',
        okText: '确认',
        cancelText: '取消',
      });
      return;
    }

    setLoading(true);
    // 多个分段查询
    if (pointArr && pointArr.length) {
      const promiseArr = pointArr.map((val) => {
        return getTruckDistanceOnline({
          ...rest,
          ...val,
          trunkRoutePolicy: policy,
        });
      });
      Promise.all(promiseArr).then((res: any) => {
        const distanceArr = res.map((it: any) => {
          return it.data ? it.data.distance : 0;
        });
        const distance = eval(distanceArr.join('+'));
        setMillage(distance, currentKey);
        setLoading(false);
        cal();
      });
    } else {
      getTruckDistanceOnline({
        ...params,
        trunkRoutePolicy: policy,
      }).then((res: any) => {
        if (res.code === 200) {
          setMillage(res.data.distance, currentKey);
          setLoading(false);
          cal();
        } else {
          message.error(res.msg);
          setLoading(false);
        }
      });
    }
  };
  const getMapParams = (name: string) => {
    let params = {
      plateNumber: transportOrderVehicle[0]?.carNo,
      transportOrderNo: transportOrderInfo.transportOrderNo,
      // startPoint: '北京市大兴区红华路',
      // endPoint: '江苏省南京市浦口区南京国家农创园',
      startPoint: orderInfo?.loadingPlace,
      endPoint: orderInfo?.unloadingPlace,
      mileageType: name == 'journeyInfo.navigationMileage' ? '全程导航里程' : '重车导航里程',
    };
    if (!params.startPoint) {
      message.error('装货地点不能为空');
      return;
    }
    if (!params.endPoint) {
      message.error('卸货地点不能为空');
      return;
    }
    //只有生猪运输：全程导航里程是用司机填写的起点和终点进行导航，
    if (name === 'journeyInfo.navigationMileage' && isPigOrder) {
      params = {
        ...params,
        startPoint: startNode?.addressValue,
        endPoint: endNode?.addressValue,
      };
      if (!params.startPoint) {
        message.error('调度信息中起点地址不能为空');
        return;
      }
      if (!params.endPoint) {
        message.error('调度信息中终点地址不能为空');
        return;
      }
    }
    return params;
  };
  // 刷新导航计算参数
  const getMapCalParams = (name: string) => {
    const cleanPoint = nodeRequiredList.find((it) => it.nodeName === '洗消点');
    // 取出装货点1 卸货点1（与产品沟通过按照一个处理 不考虑多个）
    const loadPoint = nodeRequiredList.find((it) => it.nodeType == 1);
    const unLoadPoint = nodeRequiredList.find((it) => it.nodeType == 2);
    let params = {
      plateNumber: transportOrderVehicle[0]?.carNo,
      transportOrderNo: transportOrderInfo.transportOrderNo,
      startPoint: orderInfo?.loadingPlace,
      endPoint: orderInfo?.unloadingPlace,
      mileageType: name == 'journeyInfo.navigationMileage' ? '全程导航里程' : '重车导航里程',
    };

    if (!params.startPoint) {
      message.error('装货地点不能为空');
      return;
    }
    if (!params.endPoint) {
      message.error('卸货地点不能为空');
      return;
    }
    //只有生猪运输：全程导航里程是用司机填写的起点和终点进行导航，
    if (name === 'journeyInfo.navigationMileage' && isPigOrder) {
      params = {
        ...params,
        startPoint: startNode?.addressValue,
        endPoint: endNode?.addressValue,
      };
      if (!params.startPoint) {
        message.error('调度信息中起点地址不能为空');
        return;
      }
      if (!params.endPoint) {
        message.error('调度信息中终点地址不能为空');
        return;
      }
    }
    // 起点-终点 或者 洗消点-终点相等时
    // 分段查询:起点（洗消点）-装货点1-卸货点1-终点
    if (
      (startNode.addressValue &&
        startNode.addressValue === endNode.addressValue &&
        endNode.addressValue) ||
      (cleanPoint.addressValue &&
        cleanPoint.addressValue === endNode.addressValue &&
        endNode.addressValue)
    ) {
      params.pointArr = [
        {
          startPoint: startNode.addressValue || cleanPoint.addressValue,
          endPoint: loadPoint.addressValue,
        },
        {
          startPoint: loadPoint.addressValue,
          endPoint: unLoadPoint.addressValue,
        },
        {
          startPoint: unLoadPoint.addressValue,
          endPoint: endNode.addressValue,
        },
      ];
    }
    return params;
  };
  const setMillage = (distance: number, name: string) => {
    const neData = Number((distance / 1000).toFixed(2));
    inputOnChange(neData, journeyInfo, name);
  };
  // 查看导航
  const handlePreview = (name: string) => {
    const params = getMapParams(name);
    if (!params) return;

    setMapVisible(true);
    publish('initMap', { ...params, name, trunkRoutePolicy });
  };
  const toTransportDetail = (transportOrderNo: any) => {
    window.open(
      `${location.origin}/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${transportOrderNo}&from=transportOrder`,
    );

    // history.push({
    //   pathname: '/logistics/transportOrder/transportOrderDetail',
    //   query: { transportOrderNo, from: 'transportOrder' },
    // });
  };
  // 自动核算
  const autoCalc = () => {
    const { belongRegion, deptName, transportOrderNo } = transportOrderInfo;
    const {
      fillInMileage,
      navigationMileage,
      loadedVehicleMileage,
      loadedVehicleNavigationMileage,
    } = journeyInfo;
    if (
      fillInMileage > 0 &&
      navigationMileage > 0 &&
      loadedVehicleMileage > 0 &&
      loadedVehicleNavigationMileage > 0
    ) {
      setCalcLoading(true);
      const params = {
        belongRegion: belongRegion || deptName,
        transportOrderNo,
        fillInMileage,
        navigationMileage,
        loadedVehicleMileage,
        loadedVehicleNavigationMileage,
      };
      handleAutoCalc(params)
        .then((res: any) => {
          setCalcLoading(false);
          if (res.code !== 200) {
            message.error(res.msg);
            return;
          }
          inputOnChange(res?.data || 0, journeyInfo, 'journeyInfo.settlementMileage');
          message.success(res.msg);
        })
        .catch((err: any) => {
          setCalcLoading(false);
          console.log(err);
          message.error(err);
        });
    } else {
      message.error('请先填写其他必填里程信息');
    }
  };
  const trunkRoutePolicyModalProps = {
    trunkRoutePolicyVisible,
    trunkRoutePolicy,
    isPigOrder,
    setTrunkRoutePolicyVisible,
    handleConfirmTruck,
  };
  // 显示初始化费用数据
  const initFreightCom = (value: string) => {
    return <span style={{ paddingLeft: 5 }}>{_.get(detailInfo, value, 0) || 0.0}</span>;
  };
  // 显示费用颜色
  const showColor = (newData: string, initData: string) => {
    const newValue = _.get(detailInfo, newData, 0);
    const initValue = _.get(detailInfo, initData, 0);
    return Number(newValue) !== Number(initValue) ? 'red' : '#000';
  };
  return (
    <>
      {trunkRoutePolicyVisible ? <TrunkRoutePolicyModal {...trunkRoutePolicyModalProps} /> : ''}
      <Divider>里程&费用信息</Divider>
      <Descriptions bordered column={4}>
        <Descriptions.Item label="运输单运费归属">
          <Select
            showSearch
            disabled={isDisabled}
            value={
              transportOrderInfo.freightAttributionObj?.freightAttributionId ||
              transportOrderInfo.freightAttributionId
            }
            style={{ width: 280 }}
            options={allCompany}
            fieldNames={{ label: 'depName', value: 'depId' }}
            filterOption={(input, option) => {
              return option?.depName.toLowerCase().includes(input.toLowerCase());
            }}
            onChange={(e) => {
              changeCompany(e);
            }}
          />
        </Descriptions.Item>
        {['2', '3', '5'].includes(transportOrderInfo.orderType) ? (
          <>
            <Descriptions.Item label="总死亡数（头）" className={styles.rowStyle}>
              <InputNumber
                // disabled={
                //   isDisabled
                // }
                disabled
                value={transportOrderInfo.deathQuantity}
                min={0}
                maxLength={50}
                precision={0}
                placeholder={isDisabled ? '' : '正整数'}
                onChange={(e) => {
                  emitTransportOrderInfo(e, transportOrderInfo, 'deathQuantity');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="总缺少数（头）" className={styles.rowStyle}>
              <InputNumber
                // disabled={
                //   isDisabled
                // }
                disabled
                value={transportOrderInfo.lackQuantity}
                min={0}
                maxLength={50}
                precision={0}
                placeholder={isDisabled ? '' : '正整数'}
                onChange={(e) => {
                  emitTransportOrderInfo(e, transportOrderInfo, 'lackQuantity');
                }}
              />
            </Descriptions.Item>
          </>
        ) : (
          ''
        )}
        {transportOrderInfo.orderType == '1' ? (
          <Descriptions.Item label="损耗数（KG）" className={styles.rowStyle}>
            <InputNumber
              // disabled={
              //   isDisabled
              // }
              disabled={isDisabled}
              value={transportOrderInfo.lossQuantity}
              min={0}
              maxLength={50}
              precision={2}
              placeholder={isDisabled ? '' : '两位小数'}
              onChange={(e) => {
                emitTransportOrderInfo(e, transportOrderInfo, 'lossQuantity');
              }}
            />
          </Descriptions.Item>
        ) : (
          ''
        )}
      </Descriptions>
      <Row className={styles.mileWarp}>
        <Col className={styles.extraLayout} xs={24} sm={24} md={24} lg={24} xl={24} xxl={12}>
          <Descriptions title="里程信息" bordered column={2}>
            <Descriptions.Item label="*全程里程" className={styles.rowStyle}>
              <Tooltip
                title={
                  orderType == '2' ? '全程里程=洗消点码表-终点码表' : '全程里程=起点码表-终点码表'
                }
              >
                <InputNumber
                  disabled={isDisabled}
                  min={0}
                  maxLength={50}
                  className={`${
                    isDisabled ||
                    (journeyInfo.fillInMileage !== null && journeyInfo.fillInMileage > 0)
                      ? ''
                      : styles.error
                  }`}
                  precision={2}
                  width="100%"
                  value={journeyInfo.fillInMileage}
                  onChange={(e) => {
                    inputOnChange(e, journeyInfo, 'journeyInfo.fillInMileage');
                  }}
                />
              </Tooltip>
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  display:
                    isDisabled ||
                    (journeyInfo.fillInMileage !== null && journeyInfo.fillInMileage > 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且大于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item
              label={
                <>
                  <span>*全程导航里程</span>
                  <br />
                  <Button
                    type="link"
                    onClick={() => {
                      handlePreview('journeyInfo.navigationMileage');
                    }}
                    disabled={isDisabled}
                  >
                    查看导航
                  </Button>
                </>
              }
              className={styles.rowStyle}
            >
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                // disabled={true}
                disabled={isDisabled}
                width="100%"
                className={`${
                  isDisabled ||
                  (journeyInfo.navigationMileage !== null && journeyInfo.navigationMileage > 0)
                    ? ''
                    : styles.error
                }`}
                value={journeyInfo.navigationMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.navigationMileage');
                }}
              />
              <Tooltip
                title={
                  <>
                    <span>生猪类运输：全程导航里程是用司机填写的起点和终点进行导航</span>
                    <br />
                    <span>饲料运输:全程导航里程用调度员填写的装货地点和卸货地点进行导航</span>
                  </>
                }
              >
                {isDisabled ? (
                  <span style={{ color: '#d9d9d9', marginLeft: 3 }}>
                    <SyncOutlined style={{ width: 'auto' }} />
                    刷新导航
                  </span>
                ) : (
                  <span
                    onClick={() => {
                      handleGetDis('journeyInfo.navigationMileage');
                    }}
                    style={{ color: '#1890ff', cursor: 'pointer', marginLeft: 3 }}
                  >
                    {loading && currentKey === 'journeyInfo.navigationMileage' ? (
                      <LoadingOutlined style={{ width: 'auto', color: '#1890ff' }} />
                    ) : (
                      <SyncOutlined style={{ width: 'auto', color: '#1890ff' }} />
                    )}
                    刷新导航
                  </span>
                )}
              </Tooltip>

              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  display:
                    isDisabled ||
                    (journeyInfo.navigationMileage !== null && journeyInfo.navigationMileage > 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且大于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="*重车里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                disabled={isDisabled}
                width="100%"
                className={`${
                  isDisabled ||
                  (journeyInfo.loadedVehicleMileage !== null &&
                    journeyInfo.loadedVehicleMileage > 0)
                    ? ''
                    : styles.error
                }`}
                precision={2}
                value={journeyInfo.loadedVehicleMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.loadedVehicleMileage');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  display:
                    isDisabled ||
                    (journeyInfo.loadedVehicleMileage !== null &&
                      journeyInfo.loadedVehicleMileage > 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且大于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item
              label={
                <>
                  <span>*重车导航里程</span>
                  <br />
                  <Button
                    type="link"
                    onClick={() => {
                      handlePreview('journeyInfo.loadedVehicleNavigationMileage');
                    }}
                    disabled={isDisabled}
                  >
                    查看导航
                  </Button>
                </>
              }
              className={styles.rowStyle}
            >
              <InputNumber
                min={0}
                maxLength={50}
                disabled={isDisabled}
                // disabled={true}
                width="100%"
                className={`${
                  isDisabled ||
                  (journeyInfo.loadedVehicleNavigationMileage !== null &&
                    journeyInfo.loadedVehicleNavigationMileage > 0)
                    ? ''
                    : styles.error
                }`}
                precision={2}
                value={journeyInfo.loadedVehicleNavigationMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.loadedVehicleNavigationMileage');
                }}
              />
              <Tooltip
                title={
                  <>
                    <span>生猪类运输：重车导航里程用调度员填写的装货地点和卸货地点进行导航</span>
                    <br />
                    <span>饲料运输:重车导航里程用调度员填写的装货地点和卸货地点进行导航</span>
                  </>
                }
              >
                {isDisabled ? (
                  <span style={{ color: '#d9d9d9', marginLeft: 3 }}>
                    <SyncOutlined style={{ width: 'auto' }} />
                    刷新导航
                  </span>
                ) : (
                  <span
                    onClick={() => {
                      handleGetDis('journeyInfo.loadedVehicleNavigationMileage');
                    }}
                    style={{ color: '#1890ff', cursor: 'pointer', marginLeft: 3 }}
                  >
                    {loading && currentKey === 'journeyInfo.loadedVehicleNavigationMileage' ? (
                      <LoadingOutlined style={{ width: 'auto', color: '#1890ff' }} />
                    ) : (
                      <SyncOutlined style={{ width: 'auto', color: '#1890ff' }} />
                    )}
                    刷新导航
                  </span>
                )}
              </Tooltip>

              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  display:
                    isDisabled ||
                    (journeyInfo.loadedVehicleNavigationMileage !== null &&
                      journeyInfo.loadedVehicleNavigationMileage > 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且大于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="*结算里程" className={styles.rowStyle}>
              {/* <Tooltip title="*如该结算里程是通过全程+重车里程计算，则此处填写不计入"> */}
              <Tooltip
                title={
                  <div>
                    <p>
                      生猪运输-非固定车辆，此处参考填入“重车里程”（鄂湘赣片区9.6M高栏车
                      填“全程里程”）；
                    </p>
                    <p>生猪运输-租赁包月车辆，此处参考填入“全程里程”；</p>
                    <p>肥猪送宰：此处参考填入“重车里程”；</p>
                    <p>二次育肥：此处参考填入“重车里程”（浙江片区、鄂湘赣片区填“全程里程”）；</p>
                  </div>
                }
              >
                <Popover
                  content={
                    <div className={styles.popoverWarp}>
                      存在最小值：
                      <span className={styles.popoverText}>{journeyInfo.minMileage}</span>
                      ,单号：
                      <span
                        onClick={() => {
                          toTransportDetail(journeyInfo.minTransportOrderNo);
                        }}
                        className={styles.popoverNo}
                      >
                        {journeyInfo.minTransportOrderNo}
                      </span>
                      <CloseCircleOutlined
                        className={styles.popoverIcon}
                        onClick={() => {
                          setCloseVisible(false);
                        }}
                      />
                    </div>
                  }
                  visible={closeVisible}
                >
                  <InputNumber
                    min={0}
                    maxLength={50}
                    precision={2}
                    disabled={isDisabled}
                    width="100%"
                    className={`${
                      isDisabled ||
                      (journeyInfo.settlementMileage !== null && journeyInfo.settlementMileage > 0)
                        ? ''
                        : styles.error
                    }`}
                    value={journeyInfo.settlementMileage}
                    onChange={(e) => {
                      inputOnChange(e, journeyInfo, 'journeyInfo.settlementMileage');
                    }}
                  />
                </Popover>
              </Tooltip>
              {isPigOrder ? (
                <Button
                  type="primary"
                  size="small"
                  loading={calcLoading}
                  style={{ marginLeft: 14 }}
                  onClick={autoCalc}
                  disabled={isDisabled}
                >
                  自动核算
                </Button>
              ) : (
                ''
              )}
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  display:
                    isDisabled ||
                    (journeyInfo.settlementMileage !== null && journeyInfo.settlementMileage > 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且大于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="起点里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={journeyInfo.starPointMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.starPointMileage');
                }}
              />
            </Descriptions.Item>
            {isFound(currentUser, rightRole, isPigOrder) || isAdmin ? (
              <Descriptions.Item
                label={
                  <>
                    <span>*GPS全程里程</span>
                    <br />
                    <Button
                      type="link"
                      size="small"
                      style={{ padding: 0 }}
                      disabled={transportOrderInfo.status == '5'}
                      loading={fullTrajectoryLoading}
                      onClick={() => {
                        handleGPS('journeyInfo.gpsFullMileage', true);
                      }}
                    >
                      运输轨迹回放
                    </Button>
                  </>
                }
                className={styles.rowStyle}
              >
                <InputNumber
                  min={0}
                  maxLength={50}
                  precision={2}
                  disabled={isDisabled}
                  className={`${
                    isDisabled ||
                    (journeyInfo.gpsFullMileage !== null && journeyInfo.gpsFullMileage >= 0)
                      ? ''
                      : styles.error
                  }`}
                  width="100%"
                  value={journeyInfo.gpsFullMileage}
                  onChange={(e) => {
                    inputOnChange(e, journeyInfo, 'journeyInfo.gpsFullMileage');
                  }}
                />
                <Button
                  type="link"
                  size="small"
                  disabled={isDisabled}
                  loading={gpsFullLoading}
                  onClick={() => {
                    handleGPS('journeyInfo.gpsFullMileage', false);
                  }}
                >
                  获取里程
                </Button>
                <div
                  style={{
                    fontSize: 10,
                    color: '#ff4d4f',
                    display:
                      isDisabled ||
                      (journeyInfo.gpsFullMileage !== null && journeyInfo.gpsFullMileage >= 0)
                        ? 'none'
                        : 'block',
                  }}
                >
                  必填且大于等于零
                </div>
              </Descriptions.Item>
            ) : (
              ''
            )}
            <Descriptions.Item label="装货到达里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={journeyInfo.loadingMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.loadingMileage');
                }}
              />
            </Descriptions.Item>
            {isFound(currentUser, rightRole, isPigOrder) || isAdmin ? (
              <Descriptions.Item
                label={
                  <>
                    <span>*GPS重车里程</span>
                    <br />
                    <Button
                      type="link"
                      size="small"
                      style={{ padding: 0 }}
                      disabled={transportOrderInfo.status == '5'}
                      loading={VehicleTrajectoryLoading}
                      onClick={() => {
                        handleGPS('journeyInfo.gpsLoadedVehicleMileage', true);
                      }}
                    >
                      运输轨迹回放
                    </Button>
                  </>
                }
                className={styles.rowStyle}
              >
                <InputNumber
                  min={0}
                  maxLength={50}
                  precision={2}
                  disabled={isDisabled}
                  className={`${
                    isDisabled ||
                    (journeyInfo.gpsLoadedVehicleMileage !== null &&
                      journeyInfo.gpsLoadedVehicleMileage >= 0)
                      ? ''
                      : styles.error
                  }`}
                  width="100%"
                  value={journeyInfo.gpsLoadedVehicleMileage}
                  onChange={(e) => {
                    inputOnChange(e, journeyInfo, 'journeyInfo.gpsLoadedVehicleMileage');
                  }}
                />
                <Button
                  type="link"
                  size="small"
                  disabled={isDisabled}
                  loading={gpsVehicleLoading}
                  onClick={() => {
                    handleGPS('journeyInfo.gpsLoadedVehicleMileage', false);
                  }}
                >
                  获取里程
                </Button>
                <div
                  style={{
                    fontSize: 10,
                    color: '#ff4d4f',
                    display:
                      isDisabled ||
                      (journeyInfo.gpsLoadedVehicleMileage !== null &&
                        journeyInfo.gpsLoadedVehicleMileage >= 0)
                        ? 'none'
                        : 'block',
                  }}
                >
                  必填且大于等于零
                </div>
              </Descriptions.Item>
            ) : (
              ''
            )}
            <Descriptions.Item label="卸货到达里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={journeyInfo.unloadingMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.unloadingMileage');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="参考里程/单价">
              <span style={{ color: '#1890ff', fontWeight: 'bold', fontSize: 18 }}>
                {journeyInfo.mileage || 0}
              </span>
              <span>KM、</span>
              <span style={{ color: '#1890ff', fontWeight: 'bold', fontSize: 18 }}>
                {journeyInfo.unitPrice || 0}
              </span>
              <span>元/吨</span>
            </Descriptions.Item>
            <Descriptions.Item label="备注信息">
              <Input
                maxLength={1000}
                value={journeyInfo.nodeRemark}
                disabled={isDisabled}
                onChange={(e) => {
                  inputOnChange(e.target.value, journeyInfo, 'journeyInfo.nodeRemark');
                }}
              />
            </Descriptions.Item>
          </Descriptions>
        </Col>
        <Col className={styles.extraLayout} xs={24} sm={24} md={24} lg={24} xl={24} xxl={12}>
          <Descriptions title="费用信息" bordered column={2} className={styles.rowStyle}>
            <Descriptions.Item
              label={
                <Tooltip title="垫付过路费：是ETC卡有问题或者刷不了卡的时候，司机自己垫付的过路费">
                  <Space>
                    <span>垫付过路费</span>
                    <InfoCircleOutlined style={{ color: '#1890ff' }} />
                  </Space>
                </Tooltip>
              }
              className={styles.rowStyle}
            >
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.roadToll}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.roadToll');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.roadToll',
                    'mileageAndFeeInfoInit.freightInfo.roadToll',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.roadToll')}
            </Descriptions.Item>
            <Descriptions.Item label="垫付油费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.fuelFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.fuelFee');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.fuelFee',
                    'mileageAndFeeInfoInit.freightInfo.fuelFee',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.fuelFee')}
            </Descriptions.Item>
            <Descriptions.Item
              label={
                <Tooltip title="重车过桥过路费：车辆载重时期发生的过路费（有的结算规则里，这部分费用是据实收取的）">
                  <Space>
                    <span>重车过桥过路费</span>
                    <InfoCircleOutlined style={{ color: '#1890ff' }} />
                  </Space>
                </Tooltip>
              }
              className={styles.rowStyle}
            >
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.heavyvehicleCrossingFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.heavyvehicleCrossingFee');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.heavyvehicleCrossingFee',
                    'mileageAndFeeInfoInit.freightInfo.heavyvehicleCrossingFee',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.heavyvehicleCrossingFee')}
            </Descriptions.Item>
            <Descriptions.Item label="" className={styles.rowStyle}>
              <></>
            </Descriptions.Item>
            <Descriptions.Item label="洗消费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.washingConsumption}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.washingConsumption');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.washingConsumption',
                    'mileageAndFeeInfoInit.freightInfo.washingConsumption',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.washingConsumption')}
            </Descriptions.Item>
            <Descriptions.Item label="维修费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.maintenanceFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.maintenanceFee');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.maintenanceFee',
                    'mileageAndFeeInfoInit.freightInfo.maintenanceFee',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.maintenanceFee')}
            </Descriptions.Item>
            <Descriptions.Item label="餐补费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.mealsupplementFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.mealsupplementFee');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="住宿费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.hotelFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.hotelFee');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.hotelFee',
                    'mileageAndFeeInfoInit.freightInfo.hotelFee',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.hotelFee')}
            </Descriptions.Item>
            <Descriptions.Item label="闲置（隔离）费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.idleFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.idleFee');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.idleFee',
                    'mileageAndFeeInfoInit.freightInfo.idleFee',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.idleFee')}
            </Descriptions.Item>
            <Descriptions.Item label="尿素费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.ureaFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.ureaFee');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.ureaFee',
                    'mileageAndFeeInfoInit.freightInfo.ureaFee',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.ureaFee')}
            </Descriptions.Item>
            <Descriptions.Item label="罚款" className={styles.rowStyle}>
              <Tooltip title="罚款请输入负数【减号】，例如-20">
                <InputNumber
                  max={0}
                  maxLength={50}
                  precision={2}
                  disabled={isDisabled}
                  width="100%"
                  value={freightInfo.intransitlossFee}
                  onChange={(e) => {
                    inputOnChange(e, freightInfo, 'freightInfo.intransitlossFee');
                  }}
                  style={{
                    color: showColor(
                      'mileageAndFeeInfo.freightInfo.intransitlossFee',
                      'mileageAndFeeInfoInit.freightInfo.intransitlossFee',
                    ),
                  }}
                />
                {initFreightCom('mileageAndFeeInfoInit.freightInfo.intransitlossFee')}
              </Tooltip>
            </Descriptions.Item>
            <Descriptions.Item label="其他费用" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={isDisabled}
                width="100%"
                value={freightInfo.otherFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.otherFee');
                }}
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.otherFee',
                    'mileageAndFeeInfoInit.freightInfo.otherFee',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.otherFee')}
            </Descriptions.Item>
            <Descriptions.Item label="备注信息">
              <Input
                maxLength={1000}
                disabled={isDisabled}
                value={freightInfo.nodeRemark}
                onChange={(e) => {
                  inputOnChange(e.target.value, freightInfo, 'freightInfo.nodeRemark');
                }}
              />
            </Descriptions.Item>
          </Descriptions>
        </Col>
      </Row>
    </>
  );
}
