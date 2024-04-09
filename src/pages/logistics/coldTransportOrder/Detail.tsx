import React from 'react';
import { history } from 'umi';
import { useState, useEffect } from 'react';
import { ExclamationCircleOutlined, LeftOutlined, UploadOutlined } from '@ant-design/icons';
import styles from '../orderListManage/dispatchStyle.less';
import { Loading } from '@/components/Loading';
import { Button, Divider, Modal, Space, Upload, message } from 'antd';
import NodeTable from './components/NodeTable';
import MapModal from '@/pages/logistics/transportOrderManage/MapModal';
import MileageCost from './components/MileageCost';
import CarrierMsgDetail from '@/pages/logistics/orderListManage/components/dispatch/CarrierMsgDetail';
import OtherMsg from '@/pages/logistics/orderListManage/components/OtherMsg';
import { hasRole } from '@/utils/utils';
import EmptyModal from './components/EmptyModal';
import CancelModel from '@/pages/logistics/transportOrderManage/CancelModel';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
import { uploadPictures } from '@/services/Basic';
import { querySettleByTransportOrderNo } from '@/services/Logistics';
import SettleModal from './components/SettleModal';
let fileArr = [];

export default function Detail(props: any) {
  const userRoles = sessionStorage.getItem('userRoles');
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  const { userName } = userInfo;
  const [loading, setLoading] = useState(false);
  const [mapVisible, setMapVisible] = useState(false); //地图弹窗
  const [orderDetail, setOrderDetail] = useState({}); //数据详情
  const [orderStatusObj, setOrderStatusObj] = useState<any>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [differentUser, setDifferentUser] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false); //取消运输单确认弹窗
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [settleLoading, setSettleLoading] = useState(false);
  const [settleModal, setSettleModal] = useState(false); // 查看结算单弹窗
  const [settleList, setSettleList] = useState([]); // 确认信息后生成的结算单列表

  const getOrderDetail = () => {};
  const updateData = () => {};
  // 放空处理
  const emptyFn = async () => {
    // const { mileageAndFeeInfo, transportOrderInfo } = orderDetail;
    // transportOrderInfo.emptyMileage = emptyMileage;
    // const result: any = await confirmTransportOrder({ mileageAndFeeInfo, transportOrderInfo });
    // if (result.code != 200) {
    //   message.error(result.msg);
    // }
    // getOrderDetail();
    // setIsModalOpen(false);
  };
  const confirmCancel = () => {
    validateConfirm();
  };
  // 再次校验创建人
  const validateConfirm = () => {
    const { transportOrderInfo } = orderDetail;
    if (userName !== transportOrderInfo.dispatcher) {
      setDifferentUser(true);
    }
    setCancelModalVisible(true);
  };
  const cancelOrder = () => {
    setCancelModalVisible(false);
  };
  const viewSettle = () => {
    setSettleLoading(true);
    querySettleByTransportOrderNo({ transportOrderNo })
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setSettleModal(true);
        setSettleList(res.data || []);
      })
      .finally(() => setSettleLoading(false));
  };
   // 确认信息
   const confirmMsg = () => {
    const { transportOrderVehicle, transportOrderInfo } = orderDetail;
    // 是否包含第三方车辆
    const carAttributeCode = transportOrderVehicle
      .map((it) => it.carAttributeCode)
      .filter((it) => it !== 2);
    const { orderType } = transportOrderInfo;
    const isFeedOrder = orderType == '1'; // 饲料订单
    const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单

    const deptId = _.get(userInfo, 'dept.deptId', '');
    // 如果是非物流中心且车辆为自营的  禁止操作
    if (deptId !== 356 && !carAttributeCode.length) {
      message.warn('您没有权限，禁止操作');
      return;
    }
    validateFn();
  };
  const validateData = () => {
    return new Promise<void>((resolve, reject) => {
      const { nodeRequiredList, mileageAndFeeInfo, transportGoodsList, transportOrderInfo } =
        orderDetail;
      const { freightInfo, journeyInfo } = mileageAndFeeInfo;
      const validateKey = [
        // 'fillInMileage',
        // 'loadedVehicleMileage',
        'starPointMileage',
        'loadingMileage',
        'unloadingMileage',
        'roadToll',
        'washingConsumption',
        'boardAndLodging',
        'nucleicAcidTestingFee',
        'gpsFullMileage',
        'gpsLoadedVehicleMileage',
        // 'loadedVehicleNavigationMileage',
        // 'navigationMileage',
        // 'settlementMileage',
      ];
      const requiredKey = [
        'fillInMileage',
        'navigationMileage',
        'loadedVehicleMileage',
        'loadedVehicleNavigationMileage',
        'settlementMileage',
      ];
      nodeRequiredList.forEach((ele: any) => {
        if (
          (ele.timeRequired == 1 && !ele.timeValue) ||
          (ele.addressRequired == 1 && !ele.addressValue) ||
          (ele.mileageRequired == 1 && !ele.mileageValue) ||
          (ele.orderGoodsRequired == 1 && !ele.orderGoodsValue) ||
          (ele.attachmentRequired == 1 &&
            !ele.attachmentValue &&
            !ele.mileageAttachmentValue &&
            !ele.outboundAttachmentValue &&
            !ele.transportAttachmentValue)
        ) {
          return reject([false, '请通知司机完善节点信息后再操作']);
        }
      });

      // 订单页面---校验
      // if (from == 'orderList') {
      transportGoodsList.forEach((ele: any) => {
        const existDataP = allPigType.filter((it: any) => it.dictValue === ele.goodsType) || [];
        const existDataF = allFeedType.filter((it: any) => it.dictValue === ele.goodsType) || [];

        if (!existDataP.length && !existDataF.length) {
          return reject([false, '请完善货物信息']);
        }
      });
      // }

      for (const key in journeyInfo) {
        if (Object.prototype.hasOwnProperty.call(journeyInfo, key) && validateKey.includes(key)) {
          if (journeyInfo[key] === null) {
            return reject([false, null]);
          }
        }
        if (Object.prototype.hasOwnProperty.call(journeyInfo, key) && requiredKey.includes(key)) {
          if (!Number(journeyInfo[key]) || journeyInfo[key] < 0) {
            return reject([false, null]);
          }
        }
      }
      for (const key in freightInfo) {
        if (Object.prototype.hasOwnProperty.call(freightInfo, key) && validateKey.includes(key)) {
          if (freightInfo[key] === null) {
            return reject([false, null]);
          }
        }
      }
      if (!transportOrderInfo.costCenterCode) {
        return reject([false, '请选择成本中心']);
      }
      resolve(true);
    });
  };
  const validateFn = async () => {
    try {
      const result = await validateData();

      const params = orderDetail.transportOrderVehicle;
      const checkResult: any = await checkCarCarrierDriverBatch(params);
      if (checkResult.code == 500) {
        if (checkResult.msg === '001') {
          Modal.warning({
            title: '操作提示',
            content: (
              <>
                <span>当前运输单中车辆及其关联信息发生变更，或未通过审核，</span>
                <span style={{ color: 'red' }}>请再次核对信息，这些会影响结算结果。</span>
                <br />
                <span style={{ color: 'red' }}>当前不可提交，请知悉！</span>
              </>
            ),
          });
          return;
        }
        if (checkResult.msg === '002') {
          Modal.confirm({
            title: '操作提示',
            icon: <ExclamationCircleOutlined />,
            content: (
              <>
                <span>
                  当前调度选择<b style={{ color: 'red' }}>车辆合作有效期已过</b>
                  ，请确认是否继续使用。如已续约，请及时更新承运商或车辆合作有效期！！！
                </span>
              </>
            ),
            okText: '知道了',
            cancelText: '继续操作',
            onOk: () => {
              return;
            },
            onCancel: () => {
              checkRule();
              setConfirmVisible(true);
            },
          });
        }
      } else {
        checkRule();
        setConfirmVisible(true);
      }
    } catch (error: any) {
      if (error && !error[0] && error[1]) message.error(error[1]);
    }
  };
  const cancelModalProps = {
    cancelModalVisible,
    differentUser,
    transportOrderNo: 111,
    orderDetail,
    setCancelModalVisible,
    cancelOk: cancelOrder,
  };
  // 地图参数
  const mapPorps = {
    mapVisible,
    setMapVisible,
    updateData,
    detailInfo: orderDetail || {},
  };
  const otherProps = {
    detailInfo: orderDetail || {},
    updateData, // 是否特殊角色-运输业务部调度专员 ysywbddzy-sz，ysywbddzy-sl
    specialRoles:
      userRoles &&
      userRoles
        ?.split(',')
        ?.some((val) =>
          ['ysywbddzy-sz', 'ysywbddzy-sl', 'zbgl', 'jnddqddjs', 'sddqddjs'].includes(val),
        ),
  };
  const emptyModalProps = {
    orderDetail,
    setOrderDetail,
    isModalOpen,
    emptyFn,
    setIsModalOpen,
  };
  // 限制上传文件大小
  const beforeUpload = (file: RcFile, fileLists: any) => {
    const sumSize =
      fileList.reduce((a: any, b: any) => a + Number(b.fileSize ?? 0), 0) +
      fileLists.reduce((a: any, b: { size: any }) => a + b.size, 0);
    const isLt10M = sumSize / 1024 < 10240;
    if (!isLt10M) {
      message.error('文件总大小不超过10M!');
    }
    return isLt10M;
  };
  // 附件上传
  const uploadFile = (file: any, fileLists) => {
    const form = new FormData();
    form.append('file', file.file);
    uploadPictures(form)
      .then((res: any) => {
        const { uid, name, size } = file.file;
        if (res.code === 200) {
          fileArr = [
            ...fileArr,
            {
              uid,
              name,
              status: 'done',
              url: res?.data?.filePath,
              fileSize: size,
              res: { ...res?.data, fileSize: size },
            },
          ];
          setFileList(fileArr);
          const transportOrderInfo = orderDetail.transportOrderInfo || {};
          const obj = {
            ...transportOrderInfo,
            upLoadFileInfoList: fileArr.map((val: any) => val.res),
          };
          updateData(obj, 'transportOrderInfo');
        } else {
          message.error(res.msg);
          fileArr = [
            ...fileArr,
            {
              res,
              uid,
              name,
              status: 'error',
              url: res?.data?.filePath,
              fileSize: size,
              response: res.msg,
            },
          ];
          setFileList(fileArr);
        }
      })
      .catch((err: any) => {
        message.error(err);
      });
  };
  const uploadProps: UploadProps = {
    disabled:
      orderDetail?.transportOrderInfo?.status == '5' ||
      orderDetail?.transportOrderInfo?.operationStatus == '2' ||
      hasRole('zcnq'),
    multiple: true,
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
      fileArr = newFileList;
      const transportOrderInfo = orderDetail.transportOrderInfo || {};
      const obj = {
        ...transportOrderInfo,
        upLoadFileInfoList: fileArr
          .filter((item) => item.status == 'done')
          .map((val: any) => val.res),
      };
      updateData(obj, 'transportOrderInfo');
    },
    beforeUpload,
    fileList,
    // defaultFileList: fileList,
    accept: '.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif,.bmp',
    customRequest: uploadFile,
  };
  // 结算单弹窗参数
  const settleModalProps = {
    settleList,
    settleModal,
    setSettleModal,
  };
  return (
    <div className={styles.dispatchWarp}>
      <MapModal {...mapPorps} />
      {/* 放空处理 */}
      {isModalOpen ? <EmptyModal {...emptyModalProps} /> : ''}
      {settleModal ? <SettleModal {...settleModalProps} /> : ''}
      {cancelModalVisible ? <CancelModel {...cancelModalProps} /> : ''}

      <Loading show={loading} tip="加载中" />

      <Space align="baseline" className={styles.pageHeader}>
        <div
          onClick={() => {
            history.go(-1);
          }}
        >
          <LeftOutlined />
          运输单详情：32323232（
          <span style={{ color: '#1890ff' }}>运输已完成</span>）
        </div>
      </Space>
      <Divider>调度信息</Divider>
      <CarrierMsgDetail detailInfo={{}} getOrderDetail={getOrderDetail} />
      <NodeTable />
      <MileageCost {...mapPorps} />
      <OtherMsg {...otherProps} />
      <Upload {...uploadProps}>
        <Button icon={<UploadOutlined />} size="small" style={{ marginBottom: 10 }}>
          点击上传
        </Button>
        <span style={{ marginLeft: 12, color: '#e21717' }}>
          支持上传图片/word/pdf/ppt/excel文件，文件总大小不超过10M
        </span>
      </Upload>
      <Space size={20} align="center" className={styles.btnGroup}>
        {/* 只有司机已接单并点发车的才可已进行放空处理 */}
        {['3'].includes(orderStatusObj.orderStatus) && orderStatusObj.operationStatus != '2' ? (
          <Button
            type="primary"
            disabled={hasRole('zcnq')}
            onClick={() => {
              setIsModalOpen(true);
            }}
          >
            放空处理
          </Button>
        ) : (
          <></>
        )}
        {['3', '4'].includes(orderStatusObj.orderStatus) &&
        orderStatusObj.operationStatus != '2' ? (
          <Button type="primary" disabled={hasRole('zcnq')} onClick={confirmMsg}>
            确认信息
          </Button>
        ) : (
          <></>
        )}
        {['3', '4'].includes(orderStatusObj.orderStatus) &&
        orderStatusObj.operationStatus != '2' ? (
          <Button type="primary" disabled={hasRole('zcnq')} onClick={save}>
            保存信息
          </Button>
        ) : (
          <></>
        )}
        {['1', '2', '3'].includes(orderStatusObj.orderStatus) ? (
          <Button type="primary" onClick={confirmCancel}>
            取消运输单
          </Button>
        ) : (
          <></>
        )}
        {orderStatusObj.orderStatus == '4' && orderStatusObj.operationStatus == '1' ? (
          <Button type="primary" disabled={hasRole('zcnq')} onClick={() => setReturnModal(true)}>
            退回运输中
          </Button>
        ) : (
          <></>
        )}
        {orderStatusObj.orderStatus == '4' && orderStatusObj.operationStatus == '2' ? (
          <Button
            type="primary"
            disabled={hasRole('zcnq')}
            loading={settleLoading}
            onClick={() => viewSettle()}
          >
            查看结算单
          </Button>
        ) : (
          <></>
        )}
        <Button
          type="primary"
          onClick={() => {
            history.go(-1);
          }}
        >
          返回
        </Button>
      </Space>
    </div>
  );
}
