/*
 * @fileTile: 里程&费用信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 14:30:23
 * @LastEditTime: 2024-06-05 14:12:08
 */
import React, { useState, useEffect } from 'react';
import {
  Descriptions,
  Image,
  Input,
  InputNumber,
  Button,
  message,
  Modal,
  Popover,
  Space,
  Badge,
} from 'antd';
import { history } from 'umi';
import styles from './dispatchStyle.less';
import { setGpsParams } from '@/utils/session';
import { hasRole } from '@/utils/utils';
import { useModel } from 'umi';
import { getRole } from '@/utils/session';

import { queryAllCompany } from '@/services/Freight';
import { getCarList } from '@/services/Basic';
import {
  SyncOutlined,
  LoadingOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { getTruckDistanceOnline, getDictDataList, queryRouterPath } from '@/services/Common';
import { getTrackMileage } from '@/services/ColdLogistics';
import TrunkRoutePolicyModal from '@/pages/logistics/orderListManage/components/TrunkRoutePolicyModal';
import { usePublish } from '@/utils/pubsubHook';
import ImagePreview from '@/components/ImagePreview';

function isFound(arr1: any, arr2: any) {
  let found = false;
  // 如果是安徽大区 只能是生猪才能看见
  if (arr1.length === 1 && arr1[0] == 202) {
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
  const { detailInfo, updateData, setMapVisible } = props;
  const envHost = sessionStorage.getItem('host');

  const { initialState } = useModel('@@initialState');
  const currentUserDepts = initialState?.currentUser?.depts; //当前登录人角色
  const currentUser = currentUserDepts ? currentUserDepts.map((it) => it.deptId) : [];

  const rightRole = [356, 103, 203, 105, 202]; //东营、泰荷、物流中心 、江苏大区，安徽大区（只有生猪能看）能看
  const isAdmin = (getRole() && JSON.parse(getRole())) || false; //是否是管理员
  const [imgIds, setImgIds] = useState([]);
  const [visible, setVisible] = useState(false);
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
  const [mesDeptList, setMesDeptList] = useState([]); // mes部门
  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};
  const orderInfo = detailInfo?.orderInfo || {};
  const transportOrderVehicle = detailInfo.transportOrderVehicle || [];

  const nodeRequiredList = detailInfo.nodeRequiredList || []; //节点信息
  const startNode = nodeRequiredList.find((it: any) => it.nodeName === '起点');
  const endNode = nodeRequiredList.find((it: any) => it.nodeName === '终点');

  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};
  const freightInfo = mileageAndFeeInfo.freightInfo || {};
  //   const [closeVisible, setCloseVisible] = useState(journeyInfo.minMileage ? true : false);
  const [closeVisible, setCloseVisible] = useState(false);
  const { orderType } = orderInfo;
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单
  const isDisabled =
    transportOrderInfo.transportStatus == '5' ||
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
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { mes_dept_address } = allDicts;
    setMesDeptList(mes_dept_address);
  }, []);

  // 获取重车导航里程
  const handleGetDis = (name: string) => {
    const params = getMapParams();
    if (!params) return;
    setTrunkRoutePolicyVisible(true);
    setCurrentKey(name);
  };
  // 选择策略后确认
  const handleConfirmTruck = (policy: any, cal: () => void) => {
    const params = getMapParams();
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
  };
  const getMapParams = () => {
    // 盱眙工厂：江苏省淮安市盱眙县经济开发区国槐大道5号
    // 临泉工厂：安徽省阜阳市临泉县创业路与新安南路交叉路口往西南约70米
    const transportOrderNode = detailInfo.transportOrderNode || [];
    // 获取最后一个客户的地址
    const endNode = transportOrderNode[transportOrderNode.length - 2];
    const currentDept = mesDeptList.find((item: any) => item.remark === transportOrderInfo.deptNo);
    const lastAddress = endNode?.signingAddress;
    if (!lastAddress) {
      message.warn('最后一个客户签收地址不能为空');
      return;
    }
    let params = {
      plateNumber: transportOrderVehicle[0]?.carNo,
      transportOrderNo: transportOrderInfo.transportOrderNo,
      startPoint: currentDept.dictValue,
      endPoint: lastAddress,
      mileageType: '全程导航里程',
    };
    return params;
  };
  const setMillage = (distance: number, name: string) => {
    const neData = Number((distance / 1000).toFixed(2));
    inputOnChange(neData, journeyInfo, name);
  };
  // 查看导航
  const handlePreview = (name: string) => {
    const params = getMapParams();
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
    const { navigationMileage, submitTotalMileage, gpsFullMileage } = journeyInfo;
    if (navigationMileage > 0 && submitTotalMileage > 0 && gpsFullMileage > 0) {
      const numbers = [navigationMileage || 0, submitTotalMileage || 0, gpsFullMileage || 0];
      let minNumber = Math.min(...numbers);
      inputOnChange(minNumber || 0, journeyInfo, 'journeyInfo.settlementMileage');
      // setCalcLoading(true);
      // const params = {
      //   belongRegion: belongRegion || deptName,
      //   transportOrderNo,
      //   navigationMileage,
      //   submitTotalMileage,
      //   gpsFullMileage,
      // };
      // handleAutoCalc(params)
      //   .then((res: any) => {
      //     setCalcLoading(false);
      //     if (res.code !== 200) {
      //       message.error(res.msg);
      //       return;
      //     }
      //     inputOnChange(res?.data || 0, journeyInfo, 'journeyInfo.settlementMileage');
      //     message.success(res.msg);
      //   })
      //   .catch((err: any) => {
      //     setCalcLoading(false);
      //     console.log(err);
      //     message.error(err);
      //   });
    } else {
      message.error('请先填写其他必填里程信息');
    }
  };
  // 计算gps里程
  const handleGetGPS = () => {
    const transportOrderNode = detailInfo.transportOrderNode || [];

    const startNode = transportOrderNode.find((it: any) => it.nodeContent === '车辆离场');
    const endNode = transportOrderNode[transportOrderNode.length - 2];
    const startTime = startNode.nodeTime;
    const endTime = endNode.nodeTime;
    if (!startTime) {
      message.error('请先填写车辆离场时间');
      return;
    }
    if (!endTime) {
      message.error('请先填写最后一个客户签收时间');
      return;
    }
    setLoading(true);
    const params = {
      startTime,
      endTime,
      plateNumber: transportOrderVehicle[0]?.carNo,
    };
    getTrackMileage(params).then((res: any) => {
      if (res.code === 200) {
        const { data } = res;
        inputOnChange(data, journeyInfo, 'journeyInfo.gpsFullMileage');
        setLoading(false);
      } else {
        message.error('获取里程失败');
        setLoading(false);
      }
    });
  };
  const trunkRoutePolicyModalProps = {
    trunkRoutePolicyVisible,
    trunkRoutePolicy,
    isPigOrder,
    setTrunkRoutePolicyVisible,
    handleConfirmTruck,
  };
  const { entryMileagePic, endMileagePic } = journeyInfo;
  const { roadTollPic, otherFeePic } = freightInfo;
  const entryMileagePicList: any = entryMileagePic ? entryMileagePic?.split(';') : [];
  const endMileagePicList: any = endMileagePic ? endMileagePic?.split(';') : [];
  const roadTollPicList: any = roadTollPic ? roadTollPic?.split(';') : [];
  const otherFeePicList: any = otherFeePic ? otherFeePic?.split(';') : [];

  const showTitle = () => {
    const transportOrderNode = detailInfo.transportOrderNode || [];
    const currentDept = mesDeptList.length
      ? mesDeptList.find((item: any) => item.remark === transportOrderInfo.deptNo)
      : {};
    const lastNode = transportOrderNode[transportOrderNode.length - 2];
    const lastAddress = lastNode?.signingAddress;

    const startPoint = currentDept?.dictValue || '-';
    const endPoint = lastAddress || '-';
    return (
      <Space>
        <span style={{ fontSize: 16 }}>里程信息</span>
        <span style={{ color: '#1890ff', fontSize: 14 }}>
          起点【{startPoint}】——终点【{endPoint}】
        </span>
      </Space>
    );
  };

  return (
    <>
      {visible ? (
        <ImagePreview imgVisible={visible} setImgVisible={setVisible} imgIds={imgIds} />
      ) : (
        ''
      )}
      {trunkRoutePolicyVisible ? <TrunkRoutePolicyModal {...trunkRoutePolicyModalProps} /> : ''}
      <Descriptions title={showTitle()} bordered column={2} style={{ marginTop: 20 }}>
        <Descriptions.Item
          label={
            <span>
              <i style={{ color: 'red' }}>*</i>全程里程
            </span>
          }
          className={styles.rowStyle}
        >
          <InputNumber
            disabled={isDisabled}
            min={0}
            maxLength={50}
            className={`${
              isDisabled || (journeyInfo.fillInMileage !== null && journeyInfo.fillInMileage > 0)
                ? ''
                : styles.error
            }`}
            precision={2}
            style={{ width: '200px' }}
            value={journeyInfo.fillInMileage}
            onChange={(e) => {
              inputOnChange(e, journeyInfo, 'journeyInfo.fillInMileage');
            }}
          />
          <div
            style={{
              fontSize: 10,
              color: '#ff4d4f',
              display:
                isDisabled || (journeyInfo.fillInMileage !== null && journeyInfo.fillInMileage > 0)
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
              <span>
                <i style={{ color: 'red' }}>*</i>全程导航里程
              </span>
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
            style={{ width: '200px' }}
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
        <Descriptions.Item
          label={
            <span>
              <i style={{ color: 'red' }}>*</i>结算里程
            </span>
          }
          className={styles.rowStyle}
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
              style={{ width: '200px' }}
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
        <Descriptions.Item label="司机提交总里程" className={styles.rowStyle}>
          <Space>
            <InputNumber
              min={0}
              maxLength={50}
              precision={2}
              disabled={isDisabled}
              style={{ width: '200px' }}
              value={journeyInfo.submitTotalMileage}
              onChange={(e) => {
                inputOnChange(e, journeyInfo, 'journeyInfo.submitTotalMileage');
              }}
            />

            {entryMileagePicList.length ? (
              <Image
                preview={{ visible: false }}
                width={80}
                height={50}
                src={`${envHost}logistics/fileUploadBase/download?id=${entryMileagePicList?.[0]}`}
                onClick={() => {
                  setImgIds(entryMileagePicList);
                  setTimeout(() => {
                    setVisible(true);
                  }, 100);
                }}
              />
            ) : (
              ''
            )}
            {endMileagePicList.length ? (
              <Image
                preview={{ visible: false }}
                width={80}
                height={50}
                src={`${envHost}logistics/fileUploadBase/download?id=${endMileagePicList?.[0]}`}
                onClick={() => {
                  setImgIds(endMileagePicList);
                  setTimeout(() => {
                    setVisible(true);
                  }, 100);
                }}
              />
            ) : (
              ''
            )}
          </Space>
        </Descriptions.Item>

        <Descriptions.Item
          label={
            <>
              <span>
                <i style={{ color: 'red' }}>*</i>GPS全程里程
              </span>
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
              isDisabled || (journeyInfo.gpsFullMileage !== null && journeyInfo.gpsFullMileage >= 0)
                ? ''
                : styles.error
            }`}
            style={{ width: '200px' }}
            value={journeyInfo.gpsFullMileage}
            onChange={(e) => {
              inputOnChange(e, journeyInfo, 'journeyInfo.gpsFullMileage');
            }}
          />
          <Button
            type="primary"
            size="small"
            loading={loading}
            style={{ marginLeft: 14 }}
            onClick={handleGetGPS}
            disabled={isDisabled || loading}
          >
            轨迹计算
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

        <Descriptions.Item label="备注信息">
          <Input
            style={{ width: '100%' }}
            maxLength={1000}
            value={journeyInfo.nodeRemark}
            disabled={isDisabled}
            onChange={(e) => {
              inputOnChange(e.target.value, journeyInfo, 'journeyInfo.nodeRemark');
            }}
          />
        </Descriptions.Item>
      </Descriptions>

      <Descriptions
        title="费用信息"
        bordered
        column={2}
        style={{ marginTop: 20 }}
        className={styles.rowStyle}
      >
        <Descriptions.Item label="过路费" className={styles.rowStyle}>
          <Space>
            <InputNumber
              min={0}
              maxLength={50}
              precision={2}
              disabled={isDisabled}
              style={{ width: '200px' }}
              value={freightInfo.roadToll}
              onChange={(e) => {
                inputOnChange(e, freightInfo, 'freightInfo.roadToll');
              }}
            />
            {roadTollPicList.length ? (
              <Badge size="small" count={roadTollPicList.length > 1 ? roadTollPicList.length : 0}>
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
          </Space>
        </Descriptions.Item>

        <Descriptions.Item label="其他费用" className={styles.rowStyle}>
          <Space>
            <InputNumber
              min={0}
              maxLength={50}
              precision={2}
              disabled={isDisabled}
              style={{ width: '200px' }}
              value={freightInfo.otherFee}
              onChange={(e) => {
                inputOnChange(e, freightInfo, 'freightInfo.otherFee');
              }}
            />
            {otherFeePicList.length ? (
              <Badge size="small" count={otherFeePicList.length > 1 ? otherFeePicList.length : 0}>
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
          </Space>
        </Descriptions.Item>
        <Descriptions.Item label="备注信息">
          <Input
            style={{ width: '100%' }}
            maxLength={1000}
            disabled={isDisabled}
            value={freightInfo.nodeRemark}
            onChange={(e) => {
              inputOnChange(e.target.value, freightInfo, 'freightInfo.nodeRemark');
            }}
          />
        </Descriptions.Item>
      </Descriptions>
    </>
  );
}
