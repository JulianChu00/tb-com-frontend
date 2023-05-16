/*
 * @fileTile: 冷链-调度界面
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-23 11:38:46
 * @LastEditTime: 2022-08-08 11:36:24
 */
import React, { useState, useEffect } from 'react';
import _ from 'lodash';
import { history } from 'umi';
import { InfoCircleOutlined } from '@ant-design/icons';
import CustomerTable from './components/CustomerTable';
import CarTable from './components/CarTable';
import BasicMsg from './components/BasicMsg';
import { Button, Space, notification, message, Modal } from 'antd';
import { getMomentDate } from '@/utils/utils';
import { LeftOutlined } from '@ant-design/icons';
import {
  getColdDetailInfo,
  smsSend,
  editExceptionDataCold,
  cancelColdOrder,
  editOrderCold,
  orderColdSchedule,
} from '@/services/Logistics';
import styles from './dispatch.less';
import { Loading } from '@/components/Loading';
import ScheduleSuccess from '@/components/OrderDialog/ColdScheduleSuccess';
import EditOrder from '@/components/OrderDialog/EditOrder';

import DispatchResultModal from './components/DispatchResultModal';
interface OrderDetailType {
  orderVehicleList: any; //调度信息列表
  orderInfo: Object; //订单信息
  salesOrderList: any; //订单详情
}

interface OrderStatusObjProps {
  orderStatus: any;
  dataStatus: string | number;
}
export default function DispatchPage(props: any) {
  const { orderNo } = props.location.query; // url传递的参数

  const [basicForm, setBasicForm] = useState({});
  const [orderDetail, setOrderDetail] = useState<OrderDetailType>({
    orderVehicleList: [],
    orderInfo: {},
    salesOrderList: [],
  }); //订单详情数据
  const [dispatchVisible, setDispatchVisible] = useState(false); //订单详情数据
  const [orderStatusObj, setOrderStatusObj] = useState<OrderStatusObjProps>({});
  const [loading, setLoading] = useState(false);
  const [editSuccessVisible, setEditSuccessVisible] = useState(false); // 订单修改/取消订单弹窗
  const [messageParams, setMessageParams] = useState([]); // 发送短信入参
  const [dispatchSuccessVisible, setDispatchSuccessVisible] = useState(false); // 调度成功弹窗
  const [messageLoading, setMessageLoading] = useState(false); // 发送短信loading

  const [dialogObj, setDialogObj] = useState({
    msg: '',
    transportOrderNo: '',
    drivers: '',
    smsFlag: '',
  }); //订单详情数据

  const [editingKeyArr, setEditingKeyArr] = useState<number[]>([]); //当前编辑的客户

  // 获取订单信息
  const getOrderDetail = () => {
    setLoading(true);
    const validateData = (data) => {
      const tempEditingKeyArr = [];
      let regExp1 = /^1(3|4|5|6|7|8|9)\d{9}$/;
      for (let i = 0; i < data.salesOrderList.length; i++) {
        const item = data.salesOrderList[i];
        if (
          !(
            item.salesman &&
            item.salesmanContact &&
            regExp1.test(item.salesmanContact) &&
            item.orderTime &&
            item.customerName &&
            item.customerTelephone &&
            regExp1.test(item.customerTelephone) &&
            item.deliveryTime &&
            item.customerAddr
          )
        ) {
          tempEditingKeyArr.push(i);
        }
      }
      setEditingKeyArr(tempEditingKeyArr);
    };
    getColdDetailInfo({ orderNo }).then((res: any) => {
      if (res.code === 200) {
        setOrderDetail(res.data);
        validateData(res.data);
        setOrderStatusObj({
          orderStatus: res.data.orderInfo?.orderStatus,
          dataStatus: res.data.orderInfo?.dataStatus,
        });
        setLoading(false);
      } else {
        setOrderDetail({});

        setLoading(false);
        message.error(res.msg || '获取订单详情失败');
      }
    });
  };
  useEffect(() => {
    getOrderDetail();
    window.scrollTo({ top: 0 }); // 勿删
  }, []);
  // 发送短信
  const sendMsg = () => {
    setMessageLoading(true);
    smsSend(messageParams)
      .then((res: any) => {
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
  const checkChange = (checkedValues: any) => {
    const messageParamsCopy = [...messageParams];
    messageParamsCopy.forEach((val) => {
      val.changeInfo = checkedValues.join('-');
    });
    setMessageParams(messageParamsCopy);
  };
  // 校验数据
  const handleValidateData = () => {
    // 基础信息中是否有未填

    const errorFields = basicForm.getFieldsError().filter((it: any) => it.errors.length).length;
    if (errorFields) return false;

    const { salesOrderList } = orderDetail;
    // 校验客户信息是否没保存
    if (editingKeyArr.toString()) {
      notification.warning({
        icon: <InfoCircleOutlined style={{ color: 'red' }} />,
        message: <span style={{ color: 'red' }}>提示</span>,
        description: `第${editingKeyArr[0] + 1}条数据没保存哦`,
      });
      return false;
    }
    // 校验货物信息是否没保存
    let editGood = [];
    let editGoodNull = [];
    for (let i = 0; i < salesOrderList.length; i++) {
      let orderGoodsList = salesOrderList[i].orderGoodsList;
      for (let j = 0; j < orderGoodsList.length; j++) {
        let orderGoodsListObj = orderGoodsList[j];
        const { goodsType, productLevel, goodsNumber, goodsAvgWeight } = orderGoodsListObj;
        if (!goodsType || !productLevel || !goodsNumber || !goodsAvgWeight) {
          editGood.push(i + 1);
        }
      }
      if (!orderGoodsList || !orderGoodsList.length) {
        editGoodNull.push(i + 1);
      }
    }
    if (editGoodNull.length) {
      notification.warning({
        icon: <InfoCircleOutlined style={{ color: 'red' }} />,
        message: <span style={{ color: 'red' }}>提示</span>,
        description: (
          <>
            第
            {editGoodNull.map((it) => {
              return <span>【{it}】</span>;
            })}
            条销售单存在货物为空，请追加货物或确认删除销售单
          </>
        ),
      });
      return false;
    }
    let newGoods = [...new Set(editGood)];
    if (newGoods.length) {
      notification.warning({
        icon: <InfoCircleOutlined style={{ color: 'red' }} />,
        message: <span style={{ color: 'red' }}>提示</span>,
        description: (
          <>
            第
            {newGoods.map((it) => {
              return <span>【{it}】</span>;
            })}
            条数据未保存货物信息
          </>
        ),
      });
      return false;
    }
    return true;
  };

  const updateOrderDetail = (val: any, name: string) => {
    setOrderDetail({
      ...orderDetail,
      [name]: val,
    });
  };
  // 点击按钮事件
  const preSubmit = async (type: string) => {
    try {
      handleConfirm(type);
    } catch (error) {
      console.log(error);
    }
  };

  const handleConfirm = (type: string) => {
    const obj = {
      schedule: '订单调度',
      cancel: '取消订单',
      edit: '修改订单',
    };
    // 没校验通过 不能提交
    const isValidate = handleValidateData();
    if (!isValidate) return;
    Modal.confirm({
      content: `确认${obj[type]}吗？`,
      okText: '确认',
      cancelText: '取消',
      centered: true,
      style: {
        zIndex: 9999,
      },
      onOk: () => {
        if (type == 'schedule') {
          handleOrderSchedule();
        } else if (type == 'cancel') {
          cancelEditOrder();
        } else if (type == 'edit') {
          orderStatusObj.dataStatus == 1 ? handleEditOrder() : handleEditAbnomalOrder();
        }
      },
    });
  }; // 修改订单
  const handleEditOrder = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const result: any = await editOrderCold(orderDetail);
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
      const result: any = await editExceptionDataCold(orderDetail);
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
  // 调度安排
  const handleOrderSchedule = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const result: any = await orderColdSchedule(orderDetail);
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
  // 取消订单
  const cancelEditOrder = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const result: any = await cancelColdOrder({ orderNo });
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
  const toTransportOrderDetail = (transportOrderNo: any) => {
    history.push({
      pathname: '/logistics/coldChainOrder/transportOrderDetail',
      query: { transportOrderNo, from: 'transportOrder' },
    });
  };
  const toTransportOrder = () => {
    history.push({
      pathname: '/logistics/coldChainOrder',
      query: {},
    });
  };
  const dispatchProps = {
    dispatchVisible,
    dialogObj,
    setDispatchVisible,
  };
  const scheduleSuccessParams = {
    dispatchSuccessVisible,
    DialogObj: dialogObj,
    setDispatchSuccessVisible,
    toTransportOrderDetail,
    getOrderDetail,
    toTransportOrder,
  };
  const editOrderParams = {
    editSuccessVisible,
    messageLoading,
    DialogObj: dialogObj,
    plainOptions: ['装货送货点信息', '客户或联系方式', '货物信息'],
    setEditSuccessVisible,
    toTransportOrderDetail,
    getOrderDetail,
    toTransportOrder,
    sendMsg,
    checkChange,
  };
  const editable =
    ['1', '2', '4'].includes(orderStatusObj.orderStatus) || orderStatusObj.dataStatus == '2'; //是否可编辑
  const orderStatusDesc = _.get(orderDetail, 'orderInfo.orderStatusDesc', ''); //状态
  return (
    <div className={styles.dispatchWarp}>
      {dispatchVisible ? <DispatchResultModal {...dispatchProps} /> : ''}
      {/* 调度成功弹窗 */}
      <ScheduleSuccess {...scheduleSuccessParams} />
      {/* 修改订单/取消订单弹窗 */}
      <EditOrder {...editOrderParams} />

      <Loading show={loading} tip="加载中" />

      <Space align="baseline" className={styles.pageHeader}>
        <div
          onClick={() => {
            history.push({ pathname: '/logistics/coldOrder/list' });
          }}
        >
          <LeftOutlined />
          <span>订单&调度详情：{orderNo}</span>
          <span style={{ color: '#1890ff' }}>{orderStatusDesc ? `(${orderStatusDesc})` : ''}</span>
        </div>
      </Space>
      {loading ? (
        ''
      ) : (
        <>
          <CarTable
            updateOrderDetail={updateOrderDetail}
            editable={editable}
            orderStatusObj={orderStatusObj}
            orderVehicleList={_.get(orderDetail, 'orderVehicleList', [])}
          />
          <BasicMsg
            orderInfo={{
              ...orderDetail?.orderInfo,
              abutmentTime: getMomentDate(_.get(orderDetail, 'orderInfo.abutmentTime', '')),
              createTime: getMomentDate(_.get(orderDetail, 'orderInfo.createTime', '')),
              planDeliveryTime: getMomentDate(_.get(orderDetail, 'orderInfo.planDeliveryTime', '')),
              actualDeliveryTime: getMomentDate(
                _.get(orderDetail, 'orderInfo.actualDeliveryTime', ''),
              ),
            }}
            editable={editable}
            setBasicForm={setBasicForm}
            updateOrderDetail={updateOrderDetail}
          />
          <CustomerTable
            salesOrderList={orderDetail.salesOrderList}
            editingKeyArr={editingKeyArr}
            updateOrderDetail={updateOrderDetail}
            setEditingKeyArr={setEditingKeyArr}
            editable={editable}
          />
          <div className={styles.btnWarp}>
            <Space>
              {['1', '4'].includes(orderStatusObj.orderStatus) ? (
                <Button
                  type="primary"
                  onClick={() => {
                    preSubmit('schedule');
                  }}
                  htmlType="submit"
                  key="dispatch"
                >
                  调度安排
                </Button>
              ) : null}
              {!orderStatusObj.orderStatus || orderStatusObj.orderStatus == 2 ? (
                <Button
                  type="primary"
                  onClick={() => {
                    preSubmit('edit');
                  }}
                  htmlType="submit"
                  key="edit"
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
                  key="cancle"
                >
                  取消订单
                </Button>
              ) : null}
              <Button
                type="primary"
                onClick={() => {
                  history.push({
                    pathname: '/logistics/coldOrder/list',
                  });
                }}
              >
                返回
              </Button>
            </Space>
          </div>
        </>
      )}
    </div>
  );
}
