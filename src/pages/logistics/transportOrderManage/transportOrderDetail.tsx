/* eslint-disable @typescript-eslint/no-unused-expressions */
/*
 * @fileTile: 调度/运输单详情
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 09:46:51
 * @LastEditTime: 2022-07-14 15:11:19
 */
import React, { useState, useEffect } from 'react';
import { ArrowLeftOutlined, CheckCircleFilled } from '@ant-design/icons';
import { Space, Button, Modal, message } from 'antd';

import BasicMag from '../orderListManage/components/BasicMag';
import MileageCost from '../orderListManage/components/MileageCost';
import GoodsTable from '../orderListManage/components/GoodsTable';
import OtherMsg from '../orderListManage/components/OtherMsg';
import DispatchIndex from '../orderListManage/components/dispatch/Index';
import styles from '../orderListManage/dispatchStyle.less';
import {
  cancelTransportOrder,
  confirmTransportOrder,
  getOrderDetailInfo,
  getTransportOrderDetailInfo,
} from '@/services/Logistics';
import { Loading } from '@/components/Loading';
import { editOrder, orderSchedule, editExceptionData, smsSend } from '@/services/Logistics';
import { logisticsOrderStatusList } from '@/utils/common';

interface OrderStatusObjProps {
  orderStatus: any;
  statusDesc: string;
}

export default function transportOrderDetail(props: object) {
  const { transportOrderNo, from } = props.location.query; // url传递的参数
  const [orderDetail, setOrderDetail] = useState({});
  const [loading, setLoading] = useState(false);
  const [orderStatusObj, setOrderStatusObj] = useState<OrderStatusObjProps>({});
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [dispatchSuccessVisible, setDispatchSuccessVisible] = useState(false); // 调度成功弹窗
  const [editSuccessVisible, setEditSuccessVisible] = useState(false); // 订单修改/取消订单弹窗
  const [messageLoading, setMessageLoading] = useState(false); // 发送短信loading
  const [messageParams, setMessageParams] = useState([]); // 发送短信入参
  const [DialogObj, setDialogObj] = useState({
    msg: '',
    transportOrderNo: '',
    drivers: '',
    smsFlag: '',
  }); // 弹窗内容

  const getOrderDetail = async () => {
    setLoading(true);
    try {
      const result = await getTransportOrderDetailInfo({
        transportOrderNo: transportOrderNo || 'TBTZ20220719001004YSD0026',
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
  // 取消运输单
  const cancelOrder = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const result: any = await cancelTransportOrder({ transportOrderNo });
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      setEditSuccessVisible(true);
    } catch (err) {
      setLoading(false);
      message.error(err.msg);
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
  const toTransportOrder = ({}) => {
    history.push({
      pathname: '/logistics/transportOrder',
      query: { from: 'orderList' },
    });
  };
  // 确认信息
  const confirmInfo = async () => {
    setConfirmVisible(false);
    try {
      setLoading(true);
      const result = await confirmTransportOrder(orderDetail);
      setLoading(false);
      if (result.code != 200) {
        message.error(result.msg);
        return;
      }
      setEditSuccessVisible(true);
    } catch (error) {
      setLoading(false);
      message.error(error);
    }
  };
  const orderDetailProps = {
    detailInfo: orderDetail || {},
    updateData,
    editable: false,
    from,
  };
  return (
    <div className={styles.dispatchWarp}>
      <Loading show={loading} tip="加载中" />
      <Button
        type="primary"
        icon={<ArrowLeftOutlined />}
        className={styles.marginrgt}
        onClick={() => {
          history.go(-1);
        }}
      >
        返回
      </Button>
      <Space align="baseline" className={styles.pageHeader}>
        <div>
          运输单详情：{transportOrderNo}（
          <span style={{ color: '#1890ff' }}>{orderStatusObj.statusDesc}</span>）
        </div>
      </Space>
      {/* 调度信息 */}
      <DispatchIndex {...orderDetailProps} />
      {/* 基础信息 */}
      <BasicMag {...orderDetailProps} />
      {/* 货物信息 */}
      <GoodsTable {...orderDetailProps} />
      {/* 里程&费用信息 */}
      <MileageCost {...orderDetailProps} />
      {/* 其他信息 */}
      <OtherMsg {...orderDetailProps} />
      {/* 按钮组 */}
      <div className={styles.btnGroup}>
        <Button
          type="primary"
          className={styles.marginrgt}
          style={{
            display: ['3', '4'].includes(orderStatusObj.orderStatus) ? 'block' : 'none',
          }}
          onClick={() => {
            setConfirmVisible(true);
          }}
        >
          确认信息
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
      </div>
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
          驾驶员：【{orderDetail?.transportOrderVehicle?.map((val) => val.driverName).toString()}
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
