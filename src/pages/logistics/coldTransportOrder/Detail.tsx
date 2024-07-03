import React from 'react';
import { history } from 'umi';
import { useState, useEffect } from 'react';
import {
  CheckCircleFilled,
  ExclamationCircleOutlined,
  LeftOutlined,
  UploadOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import styles from '../orderListManage/dispatchStyle.less';
import { Loading } from '@/components/Loading';
import { Button, Divider, Input, Modal, Space, Upload, message } from 'antd';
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
import { querySettleByTransportOrderNo, stateFallback } from '@/services/Logistics';
import {
  getDetailInfo,
  mesTransportDeliveryList,
  updateMileageAndFee,
  confirmOrder,
  mesTransportDeliveryStateFallback,
  mesTransportDeliveryCancel,
} from '@/services/ColdLogistics';
import _ from 'lodash';
import SettleModal from './components/SettleModal';
import { MAX_LENGTH } from '@/utils/common';
const { confirm } = Modal;
const { TextArea } = Input;
let fileArr = [];
let saveReason: string;

export default function Detail(props: any) {
  const userRoles = sessionStorage.getItem('userRoles');
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  const { deliveryNo, transportOrderNo } = props.location.query; // url传递的参数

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
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [editSuccessVisible, setEditSuccessVisible] = useState(false); // 订单修改/取消订单弹窗
  const [nextLoading, setNextLoading] = useState(false);
  const [returnModal, setReturnModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  // 查询运输单详情
  const getOrderDetail = () => {
    getDetailInfo({
      deliveryNo,
    }).then((res: any) => {
      if (res.code === 200) {
        setOrderDetail({
          ...res.data,
          transportOrderVehicle: res.data.transportOrderVehicle
            ? [res.data.transportOrderVehicle]
            : [],
        });
        setOrderStatusObj({
          orderStatus: res.data.transportOrderInfo?.transportStatus,
          statusDesc: res.data.transportOrderInfo?.transportStatusDesc,
          operationStatus: res.data.transportOrderInfo?.operationStatus,
        });
        const { transportOrderInfo } = res.data;
        fileArr =
          transportOrderInfo.upLoadFileInfoList?.map((val: any) => {
            return {
              res: val,
              fileSize: val.fileSize,
              uid: val.fileId,
              name: val.fileName,
              url: val.filePath,
              status: 'done',
            };
          }) || [];
        setFileList(fileArr);
      } else {
        message.error(res.msg || '获取运输单详情失败');
      }
    });
  };
  useEffect(() => {
    getOrderDetail();
  }, []);
  const updateData = (value: any, key: any) => {
    const obj = { ...orderDetail, [key]: value };
    setOrderDetail(obj);
  };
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
  // 取消运输单
  const cancelOrder = async (reason: string) => {
    try {
      setLoading(true);
      const result: any = await mesTransportDeliveryCancel({ orderNo: deliveryNo, reason });
      setLoading(false);
      if (result.code !== 200) {
        const idx = result.msg.indexOf('<br>');
        message.error(idx > -1 ? result.msg.substr(0, idx) : result.msg);
        return;
      }
      setEditSuccessVisible(true);
      setCancelModalVisible(false);
      setDifferentUser(false);
    } catch (err: any) {
      setLoading(false);
      message.error(err.msg);
    }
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
  const saveData = () => {
    saveReason = '';
    confirm({
      title: '确认保存',
      icon: null,
      centered: true,
      maskClosable: true,
      content: (
        <TextArea
          placeholder="输入保存原因"
          defaultValue={saveReason}
          autoSize
          maxLength={MAX_LENGTH}
          showCount
          onChange={(e) => (saveReason = e.target.value)}
        />
      ),
      onOk: (close) => {
        if (!saveReason?.trim()) {
          message.error('请输入保存原因');
          return;
        }
        close();
        setLoading(true);
        const { transportOrderInfo } = orderDetail;
        transportOrderInfo.emptyMileage = null;
        transportOrderInfo.remark = saveReason;
        updateMileageAndFee({
          ...orderDetail,
        })
          .then((res: any) => {
            if (res.code != 200) {
              message.error(res.msg);
              return;
            }
            setEditSuccessVisible(true);
          })
          .catch((err: any) => {
            message.error(err);
          })
          .finally(() => {
            setLoading(false);
          });
      },
    });
  };
  // 确认信息
  const confirmMsg = () => {
    // const { transportOrderVehicle, transportOrderInfo } = orderDetail;
    // // 是否包含第三方车辆
    // const carAttributeCode = transportOrderVehicle
    //   .map((it) => it.carAttributeCode)
    //   .filter((it) => it !== 2);
    // const { orderType } = transportOrderInfo;

    // const deptId = _.get(userInfo, 'dept.deptId', '');
    // // 如果是非物流中心且车辆为自营的  禁止操作
    // if (deptId !== 356 && !carAttributeCode.length) {
    //   message.warn('您没有权限，禁止操作');
    //   return;
    // }
    validateFn();
  };
  const validateData = () => {
    return new Promise<void>((resolve, reject) => {
      const { nodeRequiredList, mileageAndFeeInfo, transportGoodsList, transportOrderInfo } =
        orderDetail;
      const { freightInfo, journeyInfo } = mileageAndFeeInfo;
      const validateKey = ['submitTotalMileage', 'roadToll', 'otherFee'];
      const requiredKey = [
        'fillInMileage',
        'navigationMileage',
        'settlementMileage',
        'gpsFullMileage',
      ];
      // nodeRequiredList.forEach((ele: any) => {
      //   if (
      //     (ele.timeRequired == 1 && !ele.timeValue) ||
      //     (ele.addressRequired == 1 && !ele.addressValue) ||
      //     (ele.mileageRequired == 1 && !ele.mileageValue) ||
      //     (ele.orderGoodsRequired == 1 && !ele.orderGoodsValue) ||
      //     (ele.attachmentRequired == 1 &&
      //       !ele.attachmentValue &&
      //       !ele.mileageAttachmentValue &&
      //       !ele.outboundAttachmentValue &&
      //       !ele.transportAttachmentValue)
      //   ) {
      //     return reject([false, '请通知司机完善节点信息后再操作']);
      //   }
      // });

      // transportGoodsList.forEach((ele: any) => {
      //   const existDataP = allPigType.filter((it: any) => it.dictValue === ele.goodsType) || [];
      //   const existDataF = allFeedType.filter((it: any) => it.dictValue === ele.goodsType) || [];

      //   if (!existDataP.length && !existDataF.length) {
      //     return reject([false, '请完善货物信息']);
      //   }
      // });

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
      // if (!transportOrderInfo.costCenterCode) {
      //   return reject([false, '请选择成本中心']);
      // }
      resolve(true);
    });
  };
  const validateFn = async () => {
    try {
      const result = await validateData();

      setConfirmVisible(true);
    } catch (error: any) {
      if (error && !error[0] && error[1]) message.error(error[1]);
    }
  };
  const cancelModalProps = {
    cancelModalVisible,
    differentUser,
    transportOrderNo: transportOrderNo,
    orderDetail,
    setCancelModalVisible,
    cancelOk: cancelOrder,
    formPage: 'cold',
  };
  // 地图参数
  const mapPorps = {
    mapVisible,
    setMapVisible,
    updateData,
    detailInfo: orderDetail || {},
  };
  const otherProps = {
    detailInfo: {
      ...orderDetail,
      transportOrderInfo: {
        ...orderDetail?.transportOrderInfo,
        status: orderDetail?.transportOrderInfo?.transportStatus,
      },
    },
    fromType: 'coldTransportOrder',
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
  // 确认信息
  const confirmInfo = async () => {
    setConfirmVisible(false);
    try {
      const { transportOrderInfo, ...rest } = orderDetail;
      transportOrderInfo.emptyMileage = null;
      setLoading(true);
      const result: any = await confirmOrder({
        ...rest,
        transportOrderInfo,
      });
      setLoading(false);
      if (result.code != 200) {
        message.error(result.msg);
        return;
      }
      // 没加锁 直接进行以下操作
      setEditSuccessVisible(true);
    } catch (error: any) {
      setLoading(false);
      message.error(error);
    }
  };
  // 继续下一单
  const handleNext = async () => {
    setNextLoading(true);
    try {
      const coldOrderQuery = localStorage.getItem('coldOrderQuery') || '';
      const params = JSON.parse(coldOrderQuery);
      const result = await mesTransportDeliveryList({
        ...params,
        carNo: orderDetail?.transportOrderVehicle?.[0]?.carNo,
      });
      setNextLoading(false);
      setEditSuccessVisible(false);
      if (!result?.data?.length) {
        message.info('当前没有可继续操作的运输单');
        getOrderDetail?.();
        return;
      }
      // history.replace 不刷新页面，需手动调用接口
      history.replace({
        pathname: '/logistics/coldTransportOrder/detail',
        query: {
          deliveryNo: result?.data?.[0]?.deliveryNo || '',
        },
      });
      getOrderDetail?.(result?.data?.[0]?.deliveryNo || '');
      window.scrollTo({ top: 0, behavior: 'smooth' }); // 勿删
    } catch (error) {
      setNextLoading(false);
      console.log(error);
    }
  };
  // 退回
  const returnStatus = (reason: string) => {
    setReturnModal(false);
    setLoading(true);
    mesTransportDeliveryStateFallback({ orderNo: deliveryNo, reason })
      .then((res: any) => {
        if (res.code == 200) {
          message.success('退回成功');
          getOrderDetail();
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => setLoading(false));
  };
  const uploadProps: UploadProps = {
    disabled:
      orderDetail?.transportOrderInfo?.transportStatus == '5' ||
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
  const cancelProps = {
    title: (
      <>
        <ExclamationCircleOutlined style={{ color: 'red', marginRight: 10 }} />
        回退运输状态提醒
      </>
    ),
    centered: true,
    width: 500,
    closable: false,
    wrapClassName: styles.wrapBox,
    visible: returnModal,
    okText: '确认',
    onOk: () => returnStatus(cancelReason),
    onCancel: () => setReturnModal(false),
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
          运输单详情：{transportOrderNo}（
          <span style={{ color: '#1890ff' }}>{orderStatusObj.statusDesc}</span>）
        </div>
      </Space>
      <Divider>调度信息</Divider>
      <CarrierMsgDetail
        detailInfo={orderDetail}
        getOrderDetail={getOrderDetail}
        from="coldDetail"
      />
      <NodeTable transportOrderNode={orderDetail.transportOrderNode} />
      <MileageCost {...mapPorps} />
      <OtherMsg {...otherProps} />
      <Upload {...uploadProps}>
        <Button
          icon={<UploadOutlined />}
          disabled={
            orderDetail?.transportOrderInfo?.transportStatus == '5' ||
            orderDetail?.transportOrderInfo?.operationStatus == '2' ||
            hasRole('zcnq')
          }
          size="small"
          style={{ marginBottom: 10 }}
        >
          点击上传
        </Button>
        <span style={{ marginLeft: 12, color: '#e21717' }}>
          支持上传图片/word/pdf/ppt/excel文件，文件总大小不超过10M
        </span>
      </Upload>
      <Space size={20} align="center" className={styles.btnGroup}>
        {/* 只有司机已接单并点发车的才可已进行放空处理 */}
        {/* {['3'].includes(orderStatusObj.orderStatus) && orderStatusObj.operationStatus != '2' ? (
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
        )} */}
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
          <Button type="primary" disabled={hasRole('zcnq')} onClick={saveData}>
            保存信息
          </Button>
        ) : (
          <></>
        )}
        {/* {['1', '2', '3'].includes(orderStatusObj.orderStatus) ? (
          <Button type="primary" onClick={confirmCancel}>
            取消运输单
          </Button>
        ) : (
          <></>
        )} */}
        {orderStatusObj.orderStatus == '4' && orderStatusObj.operationStatus == '1' ? (
          <Button type="primary" disabled={hasRole('zcnq')} onClick={() => setReturnModal(true)}>
            退回运输中
          </Button>
        ) : (
          <></>
        )}
        {/* {orderStatusObj.orderStatus == '4' && orderStatusObj.operationStatus == '2' ? (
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
        )} */}
      </Space>
      {/* 确认信息弹窗 */}
      <Modal
        title="确认运输单数据"
        className={styles.btn}
        destroyOnClose={true}
        centered={true}
        visible={confirmVisible}
        footer={[
          <Button
            key="link"
            type="primary"
            size="large"
            loading={loading}
            style={{
              minWidth: 100,
            }}
            onClick={confirmInfo}
          >
            确认
          </Button>,
          <Button
            key="close"
            size="large"
            style={{
              backgroundColor: 'rgb(153,153,153)',
              color: '#fff',
              minWidth: 100,
              marginLeft: 42,
            }}
            onClick={() => {
              setConfirmVisible(false);
            }}
          >
            退回修订
          </Button>,
        ]}
        onCancel={() => {
          setConfirmVisible(false);
        }}
      >
        <p>
          装运单：【
          <span style={{ color: 'rgb(44, 101, 247)', textDecoration: 'underline' }}>
            {transportOrderNo}
          </span>
          】
        </p>
        {/* <p>
          驾驶员：【
          {orderDetail?.transportOrderVehicle?.map((val: any) => val.driverName).toString()}
          】运输任务已完成，数据上报完成，详情可查看【
          <span style={{ color: 'rgb(44, 101, 247)', textDecoration: 'underline' }}>
            运输单详情
          </span>
          】，确认后不可修改，请知悉！！
        </p> */}
        <p>
          当前将对运输单进行结算处理，
          <span style={{ color: 'red' }}>请再次核对运输单和司机上报数据，这些会影响结算，</span>
          确认请点击【确认】，若误操作请【取消】
        </p>
        {/* {noRule ? (
          <p style={{ color: 'rgba(183,0,59,1)' }}>
            <WarningOutlined />
            &nbsp;系统未查询到符合条件的计费规则，请检查和补充！！
          </p>
        ) : null} */}
      </Modal>
      {/* 回退确认弹窗 */}
      <Modal {...cancelProps} style={{ textAlign: 'center' }}>
        <p>退回后，运输单的运输状态会变成运输进行中！</p>
        <p>需司机通过手机端再次操作才可完成运输。</p>
        <p style={{ color: 'red' }}>请仔细核对谨慎操作，一旦确认不可取消！</p>
        <p>确认回退请点击【确认】，若误操作请【取消】！</p>
        <TextArea
          placeholder="输入退回原因"
          value={cancelReason}
          autoSize
          maxLength={MAX_LENGTH}
          showCount
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </Modal>
      {/* 确认信息/取消订单后弹窗 */}
      <Modal
        className={styles.modalStyle}
        visible={editSuccessVisible}
        closable={false}
        destroyOnClose={true}
        maskClosable={false}
        centered={true}
        onCancel={() => {
          setEditSuccessVisible(false);
        }}
        footer={[
          <Button
            key="close"
            size="large"
            style={{
              backgroundColor: 'rgb(153,153,153)',
              color: '#fff',
              minWidth: 100,
            }}
            onClick={() => {
              setEditSuccessVisible(false);
              getOrderDetail();
            }}
          >
            关闭
          </Button>,
          orderStatusObj.orderStatus == '4' && orderStatusObj.operationStatus == '1' ? (
            <Button
              key="close"
              size="large"
              type="primary"
              style={{
                minWidth: 100,
              }}
              loading={nextLoading}
              onClick={handleNext}
            >
              继续下一单
            </Button>
          ) : null,
        ]}
      >
        <div className={styles.tipImg}>
          <CheckCircleFilled style={{ fontSize: 60, color: 'rgb(58, 184, 76)' }} />
          <div className={styles.text}>操作成功</div>
        </div>
      </Modal>
    </div>
  );
}
