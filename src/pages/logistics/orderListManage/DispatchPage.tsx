/* eslint-disable @typescript-eslint/no-unused-expressions */
/*
 * @fileTile: 调度/运输单详情
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 09:46:51
 * @LastEditTime: 2022-07-14 15:11:19
 */
import React, { useState, useEffect } from 'react';
import { CheckCircleFilled, LeftOutlined } from '@ant-design/icons';
import { Space, Button, Modal, message, Checkbox } from 'antd';

import BasicMag from './components/BasicMag';
import GoodsTable from './components/GoodsTable';
import DispatchIndex from './components/dispatch/Index';
import styles from './dispatchStyle.less';
import { getOrderDetailInfo } from '@/services/Logistics';
import { Loading } from '@/components/Loading';
import { history } from 'umi';
import {
  editOrder,
  cancelOrder,
  orderSchedule,
  editExceptionData,
  smsSend,
} from '@/services/Logistics';
import { logisticsOrderStatusList } from '@/utils/common';

interface OrderStatusObjProps {
  orderStatus: any;
  dataStatus: string | number;
}
export default function DispatchPage(props: object) {
  const { orderNo, from } = props.location.query; // url传递的参数
  const [orderDetail, setOrderDetail] = useState({});
  const [loading, setLoading] = useState(false);
  const [orderStatusObj, setOrderStatusObj] = useState<OrderStatusObjProps>({});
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
  const plainOptions = ['装货送货点信息', '客户或联系方式', '货物信息', '路线节点信息'];
  const getOrderDetail = async () => {
    setLoading(true);
    const result = await getOrderDetailInfo({ orderNo });
    setLoading(false);
    if (result.code !== 200) {
      message.error(result.msg);
      return;
    }
    setOrderDetail(result.data);
    setOrderStatusObj({
      orderStatus: result.data.orderInfo?.orderStatus,
      dataStatus: result.data.orderInfo?.dataStatus,
    });
  };

  const updateData = (value: any, key: any) => {
    const obj = { ...orderDetail, [key]: value };
    setOrderDetail(obj);
  };

  useEffect(() => {
    getOrderDetail();
  }, []);

  const orderDetailProps = {
    orderStatusObj,
    detailInfo: orderDetail || {},
    updateData,
    editable:
      ['1', '2', '4'].includes(orderStatusObj.orderStatus) || orderStatusObj.dataStatus == '2',
    from,
  };
  // 修改订单
  const handleEditOrder = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const result: any = await editOrder(orderDetail);
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const smsDataList = result.data?.smsParams;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '订单修改成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
        });
        setEditSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: '订单修改成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
      });
      setEditSuccessVisible(true);
    } catch (err) {
      setLoading(false);
      message.error(err.msg);
    }
  };
  // 修改异常
  const handleEditAbnomalOrder = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      setLoading(true);
      const result = await editExceptionData(orderDetail);
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const smsDataList = result.data?.smsParams;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '订单修改成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
        });
        setEditSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: '订单修改成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
      });
      setEditSuccessVisible(true);
    } catch (err) {
      setLoading(false);
      message.error(err.msg);
    }
  };
  // 取消订单
  const cancelEditOrder = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const result: any = await cancelOrder({ orderNo });
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const smsDataList = result.data?.smsParams;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '订单取消成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
        });
        setEditSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: '订单取消成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
      });
      setEditSuccessVisible(true);
    } catch (err) {
      setLoading(false);
      message.error(err.msg);
    }
  };
  // 调度安排
  const handleOrderSchedule = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const result = await orderSchedule(orderDetail);
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const smsDataList = result.data?.smsParams;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '调度成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
        });
        setDispatchSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: '调度成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
      });
      setDispatchSuccessVisible(true);
    } catch (err) {
      setLoading(false);
      message.error(err.msg);
    }
  };
  // 发送短信
  const sendMsg = () => {
    setMessageLoading(true);
    smsSend(messageParams)
      .then((res) => {
        setMessageLoading(false);
        setEditSuccessVisible(false);
        getOrderDetail();
        if (res.code == 200) {
          message.success('短信发送成功');
        } else {
          message.error(res.msg);
        }
      })
      .catch((err) => {
        console.log(err);
        message.error(err.msg);
        setMessageLoading(false);
        setEditSuccessVisible(false);
      });
  };
  const validateData = () => {
    const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
    return new Promise<void>((resolve, reject) => {
      const orderVehicle = orderDetail.orderVehicle;
      const orderInfo = orderDetail.orderInfo;
      const orderGoods = orderDetail.orderGoods;
      if (
        !(
          orderInfo.loadingTime &&
          orderInfo.loadingPlace &&
          orderInfo.loadingPointContact &&
          orderInfo.loadingPointTelephone &&
          orderInfo.unloadingPlace &&
          orderInfo.unloadingPointContact &&
          orderInfo.unloadingPointTelephone &&
          orderInfo.freightAttribution &&
          orderInfo.urgentStatus &&
          orderInfo.orderType
        )
      ) {
        reject(false);
      }
      if (
        !phoneReg.test(orderInfo.loadingPointTelephone) ||
        !phoneReg.test(orderInfo.unloadingPointTelephone)
      ) {
        reject(false);
      }
      orderVehicle.forEach((ele) => {
        if (!(ele.carNo && ele.carrierName && ele.driverName && ele.telephone)) {
          reject(false);
        }
        if (!phoneReg.test(ele.telephone)) {
          reject(false);
        }
      });
      orderGoods.forEach((ele) => {
        if (!(ele.goodsType && ele.goodsNumber && ele.goodsAvgWeight)) {
          reject(false);
        }
      });
      resolve(true);
    });
  };
  const confirm = (type: string) => {
    const obj = {
      schedule: '订单调度',
      cancel: '取消订单',
      edit: '修改订单',
    };
    Modal.confirm({
      content: `确认${obj[type]}吗？`,
      okText: '确认',
      cancelText: '取消',
      centered: true,
      onOk: () => {
        if (type == 'schedule') {
          if (orderStatusObj.orderStatus == '1') {
            const newOrderNode = orderDetail.orderNode;
            newOrderNode.forEach((item) => {
              if (item.nodeRequired == '1') {
                item.timeRequired === null && (item.timeRequired = 1);
                item.addressRequired === null && (item.addressRequired = 1);
                item.attachmentRequired === null && (item.attachmentRequired = 1);
                item.mileageRequired === null && (item.mileageRequired = 1);
              }
              if (
                (item.orderNodeCode == '4' || item.orderNodeCode == '5') &&
                item.nodeRequired == '1'
              ) {
                item.orderGoodsRequired === null && (item.orderGoodsRequired = 1);
              }
            });
            updateData(newOrderNode, 'orderNode');
          }
          handleOrderSchedule();
        } else if (type == 'cancel') {
          cancelEditOrder();
        } else if (type == 'edit') {
          orderStatusObj.dataStatus == 1 ? handleEditOrder() : handleEditAbnomalOrder();
        }
      },
    });
  };
  const preSubmit = async (type: string) => {
    try {
      const res = await validateData();
      console.log(res);
      confirm(type);
    } catch (error) {
      console.log(error);
    }
  };
  const toTransportOrder = ({}) => {
    history.push({
      pathname: '/logistics/transportOrder',
      query: {},
    });
  };
  const toTransportOrderDetail = (transportOrderNo: any) => {
    history.push({
      pathname: '/logistics/transportOrderDetail',
      query: { transportOrderNo, from: 'transportOrder' },
    });
  };
  const checkChange = (checkedValues: any) => {
    const messageParamsCopy = [...messageParams];
    messageParamsCopy.forEach((val) => {
      val.changeInfo = checkedValues.join('-');
    });
    setMessageParams(messageParamsCopy);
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
          订单&调度详情：{orderNo}（
          <span style={{ color: '#1890ff' }}>
            {logisticsOrderStatusList[orderStatusObj.orderStatus]}
          </span>
          ）
        </div>
      </Space>

      {/* 调度信息 */}
      {Object.keys(orderStatusObj || {}).length > 0 ? (
        <DispatchIndex {...orderDetailProps} />
      ) : (
        <></>
      )}
      {/* 基础信息 */}
      <BasicMag {...orderDetailProps} />
      {/* 货物信息 */}
      <GoodsTable {...orderDetailProps} />
      {/* 按钮组 */}
      <Space size={20} className={styles.btnGroup}>
        {['1', '4'].includes(orderStatusObj.orderStatus) ? (
          <Button
            type="primary"
            onClick={() => {
              preSubmit('schedule');
            }}
          >
            订单调度
          </Button>
        ) : null}
        {!orderStatusObj.orderStatus || orderStatusObj.orderStatus == 2 ? (
          <Button
            type="primary"
            onClick={() => {
              preSubmit('edit');
            }}
          >
            修改订单
          </Button>
        ) : null}
        {['1', '2'].includes(orderStatusObj.orderStatus) ? (
          <Button
            type="primary"
            onClick={() => {
              preSubmit('cancel');
            }}
          >
            取消订单
          </Button>
        ) : null}
        <Button
          type="primary"
          onClick={() => {
            history.go(-1);
          }}
        >
          返回
        </Button>
      </Space>
      {/* 调度成功弹窗 */}
      <Modal
        visible={dispatchSuccessVisible}
        className={styles.modalStyle}
        closable={false}
        destroyOnClose={true}
        centered={true}
        cancelText="关闭"
        okText="查看运输单"
        cancelButtonProps={{
          size: 'large',
          style: {
            backgroundColor: 'rgb(153,153,153)',
            color: '#fff',
            minWidth: 100,
          },
        }}
        okButtonProps={{
          size: 'large',
          type: 'primary',
          style: { marginLeft: 42, display: DialogObj.transportOrderNo ? 'block' : 'none' },
        }}
        onOk={toTransportOrder}
        onCancel={() => {
          setDispatchSuccessVisible(false);
          getOrderDetail();
        }}
      >
        <div className={styles.tipImg}>
          <CheckCircleFilled style={{ fontSize: 60, color: 'rgb(58, 184, 76)' }} />
          <div className={styles.text}>{DialogObj.msg}</div>
        </div>
        <div
          className={styles.mainContent}
          style={{ display: DialogObj.transportOrderNo || DialogObj.drivers ? 'block' : 'none' }}
        >
          <div
            className={styles.lineInfo}
            style={{ display: DialogObj.transportOrderNo ? 'block' : 'none' }}
          >
            <CheckCircleFilled className={styles.smallIcon} />
            <span>
              已完成调度，运输单号为：
              {DialogObj.transportOrderNo.split(',').map((val, idx) => {
                return (
                  <>
                    <a
                      key={val}
                      onClick={() => {
                        toTransportOrderDetail(val);
                      }}
                    >
                      {val}
                    </a>
                    <span
                      style={{
                        display:
                          idx == DialogObj.transportOrderNo.split(',').length - 1
                            ? 'none'
                            : 'inline',
                      }}
                    >
                      ,
                    </span>
                  </>
                );
              })}
            </span>
          </div>
          <div
            className={styles.lineInfo}
            style={{ display: DialogObj.smsFlag == 'Y' ? 'block' : 'none' }}
          >
            <CheckCircleFilled className={styles.smallIcon} />
            <span>
              已成功发送短信通知驾驶员：<a>{DialogObj.drivers}</a>
            </span>
          </div>
        </div>
      </Modal>
      {/* 修改订单/取消订单弹窗 */}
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
            disabled={messageLoading}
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
          <Button
            key="send"
            size="large"
            loading={messageLoading}
            style={{
              backgroundColor: 'rgb(58,185,119)',
              color: '#fff',
              marginLeft: 42,
              minWidth: 100,
              display: DialogObj.smsFlag == 'Y' ? 'block' : 'none',
            }}
            onClick={sendMsg}
          >
            发送并关闭
          </Button>,
          <Button
            key="link"
            type="primary"
            size="large"
            disabled={messageLoading}
            style={{
              minWidth: 100,
              marginLeft: 42,
              display: DialogObj.transportOrderNo ? 'block' : 'none',
            }}
            onClick={toTransportOrder}
          >
            查看运输单
          </Button>,
        ]}
      >
        <div className={styles.tipImg}>
          <CheckCircleFilled style={{ fontSize: 60, color: 'rgb(58, 184, 76)' }} />
          <div className={styles.text}>{DialogObj.msg}</div>
        </div>
        {
          <div
            className={styles.mainContent}
            style={{ display: DialogObj.transportOrderNo || DialogObj.drivers ? 'block' : 'none' }}
          >
            <div
              className={styles.lineInfo}
              style={{ display: DialogObj.transportOrderNo ? 'block' : 'none' }}
            >
              <CheckCircleFilled className={styles.smallIcon} />
              <span>
                同步修改运输单号：
                {DialogObj.transportOrderNo.split(',').map((val, idx) => {
                  return (
                    <>
                      <a
                        key={val}
                        onClick={() => {
                          toTransportOrderDetail(val);
                        }}
                      >
                        {val}
                      </a>
                      <span
                        style={{
                          display:
                            idx == DialogObj.transportOrderNo.split(',').length - 1
                              ? 'none'
                              : 'inline',
                        }}
                      >
                        ,
                      </span>
                    </>
                  );
                })}
              </span>
            </div>
            <div
              className={styles.lineInfo}
              style={{ display: DialogObj.smsFlag == 'Y' ? 'block' : 'none' }}
            >
              <CheckCircleFilled className={styles.smallIcon} />
              <span>
                是否发送短信通知驾驶员：<a>{DialogObj.drivers}</a>
              </span>
              <p style={{ marginTop: 14 }}>
                <CheckCircleFilled className={styles.smallIcon} />
                务必选择变更类型
              </p>
              <Checkbox.Group
                options={plainOptions}
                defaultValue={['装货送货点信息']}
                onChange={checkChange}
              />
            </div>
          </div>
        }
      </Modal>
    </div>
  );
}
