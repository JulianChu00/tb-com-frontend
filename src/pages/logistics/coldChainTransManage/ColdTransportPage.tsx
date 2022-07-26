//查看运输单信息--冷链
import React, { useState, useEffect } from 'react';
import { ArrowLeftOutlined, CheckCircleFilled } from '@ant-design/icons';
import { Space, Button, Modal, message } from 'antd';
import styles from './coldTransportPageStyle.less';
import { Loading } from '@/components/Loading';
import { logisticsOrderStatusList } from '@/utils/common';//物流订单的状态
import { getColdOrderDetailInfo } from '@/services/Logistics';//订单详情

import Dispatch from './components/Dispatch';//调度信息
import OrderInfoIndex from './components/OrderInfo/Index';//订单信息
import MileageCostMsg from './components/MileageCostMsg';//里程&费用信息
import OtherMsg from './components/OtherMsg';//其他信息
//运输单列表
const new_list={
  orderGoods:[{
    createBy: "admin",
    createTime: "2022-07-25 12:52:27",
    customerAddr: null,
    customerName: null,
    customerTelphone: null,
    deliveryTime: null,
    goodsAvgWeight: 44,
    goodsName: null,
    goodsNumber: 44,
    goodsStatus: null,
    goodsType: "生猪",
    id: 242,
    mark: 0,
    orderNo: "TBSL20220725001018",
    params: {},
    remark: null,
    searchValue: null,
    updateBy: null,
    updateTime: null,
  }],
  orderInfo:{
    carNumber: null,
    carRequire: null,
    createBy: "admin",
    createTime: "2022-07-25 09:23:55",
    dataStatus: "1",
    deadline: null,
    deptName: "东营大区",
    deptNo: "103",
    dispatcher: null,
    dispatcherTelephone: null,
    fileId: null,
    fileName: "TBWL20220725001018",
    fileUploadId: "48",
    freightAttribution: "定远汉世伟",
    id: 210,
    loadingPlace: "藕塘育肥场（安徽省滁州市定远县大栾村）",
    loadingPlaceLatitude: null,
    loadingPlaceLongitude: null,
    loadingPointContact: "殷敏",
    loadingPointTelephone: "13585195861",
    loadingTime: "2022-07-22 16:00",
    orderCreatePerson: null,
    orderDate: "2022-07-25 09:23:55",
    orderName: null,
    orderNo: "TBSL20220725001018",
    orderOriginator: null,
    orderOriginatorTelephone: null,
    orderSource: null,
    orderStatus: "2",
    orderStatusDesc: "进行中",
    orderType: "3",
    orderTypeDesc: "肥猪送宰订单",
    params: {},
    remark: null,
    searchValue: null,
    telephone: null,
    unloadingPlace: "天邦股份临泉屠宰场（安徽省阜阳市临泉县杨桥镇创业路与新安中路交叉口东南260米）",
    unloadingPlaceLatitude: null,
    unloadingPlaceLongitude: null,
    unloadingPointContact: "王霸",
    unloadingPointTelephone: "13585195862",
    updateBy: "admin",
    updateTime: "2022-07-25 12:52:27",
    urgentStatus: "1",
  },
  orderNode:[{
    addressRequired: null,
    attachmentRequired: null,
    createBy: "admin",
    createTime: "2022-07-25 09:23:55",
    id: 1302,
    mark: 0,
    mileageRequired: null,
    nodeRequired: 0,
    orderGoodsRequired: null,
    orderNo: "TBSL20220725001018",
    orderNodeCode: "1",
    orderNodeName: "起点",
    orderNodeSort: "1",
    otherRequired: null,
    params: {},
    remark: null,
    searchValue: null,
    timeRequired: null,
    updateBy: "admin",
    updateTime: "2022-07-25 12:52:27"
  },{
    addressRequired: null,
    attachmentRequired: null,
    createBy: "admin",
    createTime: "2022-07-25 09:23:55",
    id: 1303,
    mark: 0,
    mileageRequired: null,
    nodeRequired: 1,
    orderGoodsRequired: null,
    orderNo: "TBSL20220725001018",
    orderNodeCode: "2",
    orderNodeName: "采样点",
    orderNodeSort: "2",
    otherRequired: null,
    params: {},
    remark: null,
    searchValue: null,
    timeRequired: null,
    updateBy: "admin",
    updateTime: "2022-07-25 12:52:27",
  },{
    addressRequired: null,
    attachmentRequired: null,
    createBy: "admin",
    createTime: "2022-07-25 09:23:55",
    id: 1304,
    mark: 0,
    mileageRequired: null,
    nodeRequired: 1,
    orderGoodsRequired: null,
    orderNo: "TBSL20220725001018",
    orderNodeCode: "3",
    orderNodeName: "洗消点",
    orderNodeSort: "3",
    otherRequired: null,
    params: {},
    remark: null,
    searchValue: null,
    timeRequired: null,
    updateBy: "admin",
    updateTime: "2022-07-25 12:52:27",
  }],
  orderVehicle:[{
    carNo: "开物物流",
    carrierId: null,
    carrierName: "开物物流",
    createBy: "admin",
    createTime: "2022-07-25 12:52:27",
    driverId: null,
    driverName: "开物物流",
    id: 728,
    mark: 0,
    orderNo: "TBSL20220725001018",
    params: {},
    remark: null,
    searchValue: null,
    telephone: "15650865856",
    transportOrderNo: "TBSL20220725001018YSD0004",
    updateBy: "admin",
    updateTime: "2022-07-25 12:45:26",
  },{
    carNo: "开物物流",
    carrierId: null,
    carrierName: "开物物流",
    createBy: "admin",
    createTime: "2022-07-25 12:52:27",
    driverId: null,
    driverName: "开物物流",
    id: 729,
    mark: 0,
    orderNo: "TBSL20220725001018",
    params: {},
    remark: null,
    searchValue: null,
    telephone: "15650865856",
    transportOrderNo: "TBSL20220725001018YSD0005",
    updateBy: "admin",
    updateTime: "2022-07-25 12:45:26",
  }]
}

interface OrderStatusObjProps {
  orderStatus: any;
  dataStatus: string | number;
}

export default function DispatchPage(props: object) {
  const [loading, setLoading] = useState(false);
  const { transportPermitFileId, from } = props.location.query; // url传递的参数
  const [orderStatusObj, setOrderStatusObj] = useState<OrderStatusObjProps>({}); 
  const [orderDetail, setOrderDetail] = useState({});


  //订单详情接口
  const getOrderDetail = async () => {
    // setLoading(true);
    // const result = await getColdOrderDetailInfo({ transportPermitFileId });
    // setLoading(false);
    // if (result.code !== 200) {
    //   message.error(result.msg);
    //   return;
    // }
    // setOrderDetail(result.data);
    // setOrderStatusObj({
    //   orderStatus: result.data.orderInfo?.orderStatus,
    //   dataStatus: result.data.orderInfo?.dataStatus,
    // });
    setOrderDetail(new_list);
    setOrderStatusObj({
      orderStatus: new_list.orderInfo?.orderStatus,
      dataStatus: new_list.orderInfo?.dataStatus,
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
    detailInfo: orderDetail || {},
    updateData,
    editable:
      from == 'coldOrderList' &&
      (['1', '2', '4'].includes(orderStatusObj.orderStatus) || orderStatusObj.dataStatus == '2'),
    from,
    orderStatusObj,
  };


  return (
    <div className={styles.dispatchWarp}>
       {/* <Loading show={loading} tip="加载中" /> */}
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
          订单&调度详情：{transportPermitFileId}（
          <span style={{ color: '#1890ff' }}>
            {logisticsOrderStatusList[orderStatusObj.orderStatus]}
          </span>
          ）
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
      <div className={styles.btnGroup}>
          <Button type="primary" className={styles.marginrgt} onClick={() => {}}>
            确认信息
          </Button>
          <Button type="primary" onClick={() => {}}>
            取消运输单
          </Button>
        </div>
    </div>
  );
}
