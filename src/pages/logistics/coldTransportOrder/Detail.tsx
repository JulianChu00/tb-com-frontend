import React from 'react';
import { history } from 'umi';
import { useState, useEffect } from 'react';
import { LeftOutlined } from '@ant-design/icons';
import styles from '../orderListManage/dispatchStyle.less';
import { Loading } from '@/components/Loading';
import { Button, Divider, Modal, Space, message } from 'antd';
import NodeTable from './components/NodeTable';
import MapModal from '@/pages/logistics/transportOrderManage/MapModal';
import MileageCost from './components/MileageCost';
import CarrierMsgDetail from '@/pages/logistics/orderListManage/components/dispatch/CarrierMsgDetail';
import OtherMsg from '@/pages/logistics/orderListManage/components/OtherMsg';
import { hasRole } from '@/utils/utils';
import EmptyModal from './components/EmptyModal';
import CancelModel from '@/pages/logistics/transportOrderManage/CancelModel';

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
  const cancelOrder=()=>{
    setCancelModalVisible(false);
  }
  const cancelModalProps = {
    cancelModalVisible,
    differentUser,
    transportOrderNo:111,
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
  return (
    <div className={styles.dispatchWarp}>
      <MapModal {...mapPorps} />
      {isModalOpen ? <EmptyModal {...emptyModalProps} /> : ''}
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
