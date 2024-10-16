/*
 * @fileTile: 里程&费用信息--饲料订单
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 14:30:23
 * @LastEditTime: 2024-10-16 14:46:55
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
  Image,
  Badge,
} from 'antd';
import _ from 'lodash';
import { history } from 'umi';
import styles from '../dispatchStyle.less';
import { setGpsParams } from '@/utils/session';
import { getMomentDate, hasRole, openNewRoute } from '@/utils/utils';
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
import ImagePreview from '@/components/ImagePreview';
import { querySettleRuleDetailByTransportOrderNo } from '@/services/Rules';
import { OAUrl } from '@/utils/common';
import AddFileModal from './dispatch/AddFileModal';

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
  const envHost = sessionStorage.getItem('host');
  const [imgIds, setImgIds] = useState([]);
  const [visible, setVisible] = useState(false);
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
  const { detailInfo, updateData, setMapVisible, ruleItem, getOrderDetail } = props;
  const feedReweightDetail = detailInfo.feedReweightDetail || [];
  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};
  const orderInfo = detailInfo?.orderInfo || {};
  const transportOrderVehicle = detailInfo.transportOrderVehicle || [];

  const nodeRequiredList = detailInfo.nodeRequiredList || []; //节点信息
  const startNode = nodeRequiredList.find((it: any) => it.nodeName === '起点');
  const endNode = nodeRequiredList.find((it: any) => it.nodeName === '终点');

  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};
  const freightInfo = mileageAndFeeInfo.freightInfo || {};
  const { roadTollPic, otherFeePic } = freightInfo;
  const roadTollPicList: any = roadTollPic ? roadTollPic?.split(';') : [];
  const otherFeePicList: any = otherFeePic ? otherFeePic?.split(';') : [];
  const [addFileVisible, setAddFileVisible] = useState(false);
  const [currentNode, setCurrentNode] = useState(null);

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
  const handleOpenRule = () => {
    const ruleFlag = ruleItem?.ruleFlag || false;
    if (ruleFlag) {
      const ruleCode = _.get(ruleItem, 'settleRule.ruleCode', '');
      const loadingFarm = _.get(ruleItem, 'loadingFarm', '');
      const unloadingFarm = _.get(ruleItem, 'unloadingFarm', '');
      openNewRoute(
        `/#/accountingStrategy/rule?ruleCode=${ruleCode}&loadingFarm=${loadingFarm}&unloadingFarm=${unloadingFarm}`,
      );
    } else {
      window.open(OAUrl, '_blank');
      // window.open('https://tbwlmanagetest.tianbang.com', '_blank');
    }
  };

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
    return newValue !== initValue ? 'red' : '#000';
  };
  const showToolTip = () => {
    if (Array.isArray(feedReweightDetail) && feedReweightDetail.length > 1) {
      // return '(复磅合单总计)';
      return '合单耗损(KG)';
    }
    return '';
  };
  // 补充附件
  const handleAddFile = () => {
    setAddFileVisible(true);
    setCurrentNode({
      ...freightInfo,
      orderNo: transportOrderInfo.orderNo,
      transportOrderNo: transportOrderInfo.transportOrderNo,
      fileList: [
        {
          typeName: '过路费',
          name: 'roadTollPic',
          fileList: getImgUrls(roadTollPicList, '码表'),
        },
        {
          typeName: '其他费用',
          name: 'otherFeePic',
          fileList: getImgUrls(otherFeePicList, '其他'),
        },
      ],
    });
  };
  const getImgUrls = (imgIds: any, name: string) => {
    const result = imgIds.map((item: any) => {
      return {
        url: `${envHost}logistics/fileUploadBase/preview?id=${item}`,
        name,
        status: 'done',
        id: item,
      };
    });
    return result;
  };
  const addFileProps = {
    addFileVisible,
    setAddFileVisible,
    currentNode,
    setCurrentNode,
    fromType: 'millage',
    getOrderDetail,
  };

  return (
    <>
      {visible ? (
        <ImagePreview imgVisible={visible} setImgVisible={setVisible} imgIds={imgIds} />
      ) : (
        ''
      )}
      {addFileVisible ? <AddFileModal {...addFileProps} /> : ''}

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
          <Descriptions.Item
            label={showToolTip() ? showToolTip() : `损耗数（KG）`}
            className={styles.rowStyle}
            style={{ color: showToolTip() ? 'red' : '' }}
          >
            <InputNumber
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
          <Descriptions title="里程信息" bordered column={1}>
            <Descriptions.Item
              label="结算运距"
              className={styles.rowStyle}
              contentStyle={{ background: '#fafafa' }}
            >
              <InputNumber
                disabled={true}
                min={0}
                maxLength={50}
                precision={2}
                width="100%"
                value={journeyInfo.referMileage}
              />
            </Descriptions.Item>
            <Descriptions.Item
              label="吨公里运价(元/吨*公里)"
              className={styles.rowStyle}
              contentStyle={{ background: '#fafafa' }}
            >
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={true}
                width="100%"
                value={journeyInfo.referPrice}
              />
            </Descriptions.Item>
            <Descriptions.Item
              label={
                <>
                  <span>吨运价(元/吨)</span>
                  <Button onClick={handleOpenRule} size="small" style={{ marginLeft: 8 }}>
                    快捷维护/补充
                  </Button>
                  <Button
                    onClick={() => {
                      window.open('https://testhaoa.tianbang.com/wui/index.html');
                    }}
                    size="small"
                    style={{ marginLeft: 8 }}
                  >
                    222
                  </Button>
                  <Button
                    onClick={() => {
                      window.open('https://testhaoa.tianbang.com/wui/index.html', '_blank');
                    }}
                    size="small"
                    style={{ marginLeft: 8 }}
                  >
                    333
                  </Button>
                  <Button
                    onClick={() => {
                      window.open('https://oa.tianbang.com:17888/wui/index.html/');
                    }}
                    size="small"
                    style={{ marginLeft: 8 }}
                  >
                    444
                  </Button>
                  <Button
                    onClick={() => {
                      window.open('https://oa.tianbang.com:17888/wui/index.html/', '_blank');
                    }}
                    size="small"
                    style={{ marginLeft: 8 }}
                  >
                    555
                  </Button>
                </>
              }
              className={styles.rowStyle}
              contentStyle={{ background: '#fafafa' }}
            >
              <InputNumber
                min={0}
                maxLength={50}
                disabled={true}
                width="100%"
                precision={2}
                value={journeyInfo.unitPrice}
              />
            </Descriptions.Item>
            <Descriptions.Item label="*结算里程" className={styles.rowStyle}>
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
            <Descriptions.Item label="*重车里程(KM)" className={styles.rowStyle}>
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

            <Descriptions.Item label="预结算金额-吨位运费(元)" className={styles.rowStyle}>
              <Input maxLength={50} value={transportOrderInfo.preSettleAmount} disabled={true} />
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
              <>
                {roadTollPicList.length ? (
                  <Badge
                    size="small"
                    count={roadTollPicList.length > 1 ? roadTollPicList.length : 0}
                  >
                    <Image
                      preview={{ visible: false }}
                      width={80}
                      height={50}
                      src={`${envHost}logistics/fileUploadBase/download?id=${roadTollPicList?.[0]}`}
                      onClick={() => {
                        setImgIds(roadTollPicList);
                        setTimeout(() => {
                          setVisible(true);
                        }, 100);
                      }}
                    />
                  </Badge>
                ) : (
                  ''
                )}
                {isDisabled ? (
                  ''
                ) : (
                  <Button type="link" onClick={handleAddFile}>
                    补充附件
                  </Button>
                )}
              </>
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
                style={{
                  color: showColor(
                    'mileageAndFeeInfo.freightInfo.mealsupplementFee',
                    'mileageAndFeeInfoInit.freightInfo.mealsupplementFee',
                  ),
                }}
              />
              {initFreightCom('mileageAndFeeInfoInit.freightInfo.mealsupplementFee')}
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
              <>
                {otherFeePicList.length ? (
                  <Badge
                    size="small"
                    count={otherFeePicList.length > 1 ? otherFeePicList.length : 0}
                  >
                    <Image
                      preview={{ visible: false }}
                      width={80}
                      height={50}
                      src={`${envHost}logistics/fileUploadBase/download?id=${otherFeePicList?.[0]}`}
                      onClick={() => {
                        setImgIds(otherFeePicList);
                        setTimeout(() => {
                          setVisible(true);
                        }, 100);
                      }}
                    />
                  </Badge>
                ) : (
                  ''
                )}
                {isDisabled ? (
                  ''
                ) : (
                  <Button type="link" onClick={handleAddFile}>
                    补充附件
                  </Button>
                )}
              </>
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
