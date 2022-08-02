//查看运输单信息--冷链
import React, { useState, useEffect } from 'react';
import { CheckCircleFilled, LeftOutlined } from '@ant-design/icons';
import { Space, Button, Modal, message } from 'antd';
import styles from './coldTransportPageStyle.less';
import { Loading } from '@/components/Loading';
import {
  getColdOrderDetailInfo,
  cancelColdTransportOrder,
  confirmColdTransportOrder,
  saveColdTransportOrder,
} from '@/services/Logistics';

import Dispatch from './components/Dispatch'; //调度信息
import OrderInfoIndex from './components/OrderInfo/Index'; //订单信息
import MileageCostMsg from './components/MileageCostMsg'; //里程&费用信息
import OtherMsg from './components/OtherMsg'; //其他信息
interface OrderStatusObjProps {
  orderStatus: any;
  statusDesc: string;
  operationStatus: string;
}

export default function DispatchPage(props: object) {
  const [loading, setLoading] = useState(false);
  const { transportOrderNo, from } = props.location.query; // url传递的参数
  const [orderStatusObj, setOrderStatusObj] = useState<OrderStatusObjProps>({});
  const [orderDetail, setOrderDetail] = useState<any>({});
  const [editSuccessVisible, setEditSuccessVisible] = useState(false); // 订单修改/取消订单弹窗
  const [confirmVisible, setConfirmVisible] = useState(false);

  //订单详情接口
  const getOrderDetail = async () => {
    try {
      const result: any = await getColdOrderDetailInfo({
        transportOrderNo: transportOrderNo,
      });
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      setOrderDetail(result.data);
      setOrderStatusObj({
        orderStatus: result.data.transportOrderInfo?.status,
        statusDesc: result.data.transportOrderInfo?.statusDesc,
        operationStatus: result.data.transportOrderInfo?.operationStatus,
      });
    } catch (error) {
      setLoading(false);
      setOrderDetail({});
    }
  };
  const updateData = (value: any, key: any) => {
    const obj = { ...orderDetail, [key]: value };
    setOrderDetail(obj);
  };
  useEffect(() => {
    getOrderDetail();
  }, []);

  const orderDetailProps = {
    detailInfo: orderDetail || {},
    updateData,
    editable: false,
    from,
  };
  // 确认信息
  const confirmInfo = async () => {
    setConfirmVisible(false);
    try {
      setLoading(true);
      const result: any = await confirmColdTransportOrder(orderDetail);
      setLoading(false);
      if (result.code != 200) {
        message.error(result.msg);
        return;
      }
      setEditSuccessVisible(true);
    } catch (error: any) {
      setLoading(false);
      message.error(error);
    }
  };
  const validateData = () => {
    return new Promise<void>((resolve, reject) => {
      const nodeRequiredList = orderDetail.nodeRequiredList;
      const mileageAndFeeInfo = orderDetail.mileageAndFeeInfo;
      const { freightInfo, journeyInfo } = mileageAndFeeInfo;
      const validateKey = [
        'fillInMileage',
        'loadedVehicleMileage',
        'starPointMileage',
        'loadingMileage',
        'unloadingMileage',
        'roadToll',
        'washingConsumption',
        'boardAndLodging',
        'nucleicAcidTestingFee',
      ];
      nodeRequiredList.forEach((ele: any) => {
        if (
          (ele.timeRequired == 1 && !ele.timeValue) ||
          (ele.addressRequired == 1 && !ele.addressValue) ||
          (ele.mileageRequired == 1 && !ele.mileageValue) ||
          (ele.orderGoodsRequired == 1 && !ele.orderGoodsValue) ||
          (ele.attachmentRequired == 1 && !ele.attachmentValue)
        ) {
          reject([false, '请通知司机完善节点信息后再操作']);
        }
      });
      for (const key in journeyInfo) {
        if (Object.prototype.hasOwnProperty.call(journeyInfo, key) && validateKey.includes(key)) {
          if (journeyInfo[key] === null) {
            reject([false, null]);
          }
        }
      }
      for (const key in freightInfo) {
        if (Object.prototype.hasOwnProperty.call(freightInfo, key) && validateKey.includes(key)) {
          if (freightInfo[key] === null) {
            reject([false, null]);
          }
        }
      }
      resolve(true);
    });
  };
  const validateFn = async () => {
    try {
      const result = await validateData();
      console.log(result);
      setConfirmVisible(true);
    } catch (error: any) {
      console.log(error);

      if (error && !error[0] && error[1]) message.error(error[1]);
    }
  };

  // 取消运输单
  const cancelOrder = async () => {
    try {
      setLoading(true);
      const result: any = await cancelColdTransportOrder({ transportOrderNo });
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      setEditSuccessVisible(true);
    } catch (err: any) {
      setLoading(false);
      message.error(err.msg);
    }
  };
  // 保存
  const save = async () => {
    try {
      setLoading(true);
      const { mileageAndFeeInfo, transportOrderInfo } = orderDetail;
      const result: any = await saveColdTransportOrder({ mileageAndFeeInfo, transportOrderInfo });
      setLoading(false);
      if (result.code != 200) {
        message.error(result.msg);
        return;
      }
      setEditSuccessVisible(true);
    } catch (error: any) {
      setLoading(false);
      message.error(error);
    }
  };
  const confirmCancel = () => {
    Modal.confirm({
      content: '确认取消运输单吗？',
      okText: '确认',
      cancelText: '取消',
      centered: true,
      onOk: () => {
        cancelOrder();
      },
    });
  };
  return (
    <div className={styles.dispatchWarp}>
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
      {/* 调度信息 */}
      <Dispatch {...orderDetailProps} />
      {/* 订单信息 */}
      <OrderInfoIndex {...orderDetailProps} />
      {/* 里程&费用信息 */}
      <MileageCostMsg {...orderDetailProps} />
      {/* 其他信息 */}
      <OtherMsg {...orderDetailProps} />
      {/* 按钮组 */}
      <Space size={20} className={styles.btnGroup}>
        <Button
          type="primary"
          style={{
            display: ['3', '4'].includes(orderStatusObj.orderStatus) ? 'block' : 'none',
          }}
          onClick={validateFn}
        >
          确认信息
        </Button>
        <Button
          type="primary"
          style={{
            display:
              ['3', '4'].includes(orderStatusObj.orderStatus) &&
              orderStatusObj.operationStatus != '2'
                ? 'block'
                : 'none',
          }}
          onClick={save}
        >
          保存信息
        </Button>
        <Button
          type="primary"
          style={{
            display: ['1', '2', '3'].includes(orderStatusObj.orderStatus) ? 'block' : 'none',
          }}
          onClick={confirmCancel}
        >
          取消运输单
        </Button>
        <Button
          type="primary"
          onClick={() => {
            history.go(-1);
          }}
        >
          返回
        </Button>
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
          运输单：【
          <span style={{ color: 'rgb(44, 101, 247)', textDecoration: 'underline' }}>
            {transportOrderNo}
          </span>
          】
        </p>
        <p>
          驾驶员：【
          {orderDetail?.transportOrderVehicle?.map((val: any) => val.driverName).toString()}
          】运输任务已完成，数据上报完成，详情可查看【
          <span style={{ color: 'rgb(44, 101, 247)', textDecoration: 'underline' }}>
            运输单详情
          </span>
          】，确认后不可修改，请知悉！！
        </p>
      </Modal>
      {/* 确认信息/取消订单后弹窗 */}
      <Modal
        className={styles.modalStyle}
        visible={editSuccessVisible}
        closable={false}
        destroyOnClose={true}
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
