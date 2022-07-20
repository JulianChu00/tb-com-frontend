/*
 * @fileTile: 调度/运输单详情
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 09:46:51
 * @LastEditTime: 2022-07-14 15:11:19
 */
import React, { useState, useEffect } from 'react';
import { ArrowLeftOutlined, CheckCircleFilled } from '@ant-design/icons';
import { Space, Button, Modal } from 'antd';

import BasicMag from './components/BasicMag';
import MileageCost from './components/MileageCost';
import GoodsTable from './components/GoodsTable';
import OtherMsg from './components/OtherMsg';
import DispatchIndex from './components/dispatch/Index';
import styles from './dispatchStyle.less';
import { getOrderDetailInfo } from '@/services/Logistics';
import { Loading } from '@/components/Loading';
import { editOrder, cancelOrder, orderSchedule, editExceptionData } from '@/services/Logistics';

export default function DispatchPage(props: object) {
  const { orderNo, from, orderStatus, dataStatus } = props.location.query;
  const [orderDetail, setOrderDetail] = useState({});
  const [loading, setLoading] = useState(false);
  const [carrierForm, setCarrierForm] = useState(null);
  const [dispatchSuccessVisible, setDispatchSuccessVisible] = useState(false);
  const [editSuccessVisible, setEditSuccessVisible] = useState(false);

  const getOrderDetail = async (orderNo) => {
    setLoading(true);
    const result = await getOrderDetailInfo({ orderNo });
    setLoading(false);
    console.log(result);
    if (result.code == 200) {
      setOrderDetail(result.data);
    } else {
      setOrderDetail({});
    }
  };

  const updateData = (value, key) => {
    let obj = { ...orderDetail, [key]: value };
    setOrderDetail(obj);
  };
  const validateCarrierData = (form) => {
    setCarrierForm(form);
  };

  useEffect(() => {
    getOrderDetail(orderNo);
  }, []);

  const orderDetailProps = {
    detailInfo: orderDetail || {},
    updateData,
    editable: from == 'orderList' && (['1', '2', '4'].includes(orderStatus) || dataStatus == '2'),
    from,
    validateCarrierData,
  };
  const handleEditOrder = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const { data } = await editOrder(orderDetail);
      console.log(orderDetail, data);
    } catch (errInfo) {
      console.log('Edit failed:', errInfo);
    }
  };
  const handleEditAbnomalOrder = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const { data } = await editExceptionData(orderDetail);
      console.log(orderDetail, data);
    } catch (errInfo) {
      console.log('Edit failed:', errInfo);
    }
  };
  const cancelEditOrder = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const { data } = await cancelOrder({ orderNo });
      console.log(data);
    } catch (errInfo) {
      console.log('Edit failed:', errInfo);
    }
  };
  const handleOrderSchedule = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const { data } = await orderSchedule({ orderNo });
      console.log(data);
    } catch (errInfo) {
      console.log('Edit failed:', errInfo);
    }
  };
  const toTransportOrder = () => {
    console.log('查看运输单');
  };
  return (
    <div className={styles.dispatchWarp}>
      <Loading show={loading} tip="加载中" />
      <Space className={styles.pageHeader}>
        <ArrowLeftOutlined />
        <span>返回</span>
      </Space>

      {/* 调度信息 */}
      <DispatchIndex {...orderDetailProps} />
      {/* 基础信息 */}
      <BasicMag {...orderDetailProps} />
      {/* 货物信息 */}
      <GoodsTable {...orderDetailProps} />
      {/* 里程&费用信息 */}
      {from == 'transportOrder' ? <MileageCost {...orderDetailProps} /> : null}
      {/* 其他信息 */}
      {from == 'transportOrder' ? <OtherMsg {...orderDetailProps} /> : null}
      {from == 'orderList' ? (
        <div className={styles.btnGroup}>
          {['1', '4'].includes(orderStatus) ? (
            <Button type="primary" className={styles.marginrgt} onClick={handleOrderSchedule}>
              订单调度
            </Button>
          ) : null}
          {orderStatus == 2 ? (
            <Button
              type="primary"
              className={styles.marginrgt}
              onClick={dataStatus == 1 ? handleEditOrder : handleEditAbnomalOrder}
            >
              修改订单
            </Button>
          ) : null}
          {['1', '2'].includes(orderStatus) ? (
            <Button type="primary" onClick={cancelEditOrder}>
              取消订单
            </Button>
          ) : null}
        </div>
      ) : (
        <div className={styles.btnGroup}>
          <Button type="primary" className={styles.marginrgt} onClick={() => {}}>
            确认信息
          </Button>
          <Button type="primary" onClick={() => {}}>
            取消运输单
          </Button>
        </div>
      )}
      <Modal
        visible={dispatchSuccessVisible}
        title="Title"
        closable={false}
        destroyOnClose={true}
        centered={true}
        onCancel={() => {
          setDispatchSuccessVisible(false);
        }}
        footer={[
          <Button
            key="back"
            onClick={() => {
              setDispatchSuccessVisible(false);
            }}
          >
            关闭
          </Button>,
          <Button key="link" type="primary" onClick={toTransportOrder}>
            查看运输单
          </Button>,
        ]}
      >
        <div>
          <CheckCircleFilled />
          <span>调度成功</span>
        </div>
        <div>
          <CheckCircleFilled />
          <span>已完成调度，运输单号为：</span>
          <a href="javascript:;">TB_ZY_20220719_000001_YSD_0001</a>
        </div>
        <div>
          <CheckCircleFilled />
          <span>已成功发送短信通知驾驶员：</span>
          <a href="javascript:;">吴家园（17389889988）</a>
        </div>
      </Modal>
      <Modal
        visible={editSuccessVisible}
        closable={false}
        destroyOnClose={true}
        centered={true}
        onCancel={() => {
          setEditSuccessVisible(false);
        }}
        footer={[
          <Button
            key="back"
            onClick={() => {
              setEditSuccessVisible(false);
            }}
          >
            关闭
          </Button>,
          <Button
            key="send"
            onClick={() => {
              setEditSuccessVisible(false);
            }}
          >
            发送并关闭
          </Button>,
          <Button key="link" type="primary" onClick={toTransportOrder}>
            查看运输单
          </Button>,
        ]}
      >
        <div className={styles.tipImg}>
          <CheckCircleFilled style={{ fontSize: 36, color: 'green' }} />
          <div className={styles.text}>订单修改成功</div>
        </div>
        <div>
          <CheckCircleFilled />
          同步修改运输单号：<a href="#">TBZY20220719000001_YSD0001</a>
        </div>
        <div>
          <CheckCircleFilled />
          是否发送短信通知驾驶员：<a href="#">吴家园（17389889988）</a>
        </div>
      </Modal>
    </div>
  );
}
