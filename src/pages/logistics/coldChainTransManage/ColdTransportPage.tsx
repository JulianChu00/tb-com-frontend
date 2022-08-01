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
} from '@/services/Logistics'; //订单详情

import Dispatch from './components/Dispatch'; //调度信息
import OrderInfoIndex from './components/OrderInfo/Index'; //订单信息
import MileageCostMsg from './components/MileageCostMsg'; //里程&费用信息
import OtherMsg from './components/OtherMsg'; //其他信息
//运输单列表
const new_list = {
  orderNo: '订单号111',
  schedulingInfoList: [
    {
      carrier: '承运商-凯高物流',
      transportOrderNo: '运输单号',
      plateNumber: '苏A88888',
      driverName: '驾驶员11',
      mobilePhone: '15626337465',
      remarks: '备注111',
    },
  ], //调度信息列表
  orderInfo: {
    salesOrderNo: '销售订单号',
    abutmentTime: '2022-09-22', //靠台时间
    loadingPlace: '装货地点',
    orderType: '24', //订单类型
    freightAttribution: '运费归属',
    createBy: '创建人',
    createTime: '2022-04-23',
    urgentStatus: '是', //是否加急
    remark: '备注说明',
  }, //订单信息
  orderDetailList: [
    {
      name: '张三',
      goodsTime: '2022-1-2',
      address: '江苏省南京市',
      ywy: '张三',
      ywylxfs: '16744366743',
      ywyxdsj: '2022-6-4',
      index: 1,
      khlxfs: '13465334561',
      goods: [
        {
          goodsId: '货物Id1',
          typeOfGoods: '腊肉',
          productLevel: '良好',
          goodsNumber: '87',
          goodsWeight: '95',
        },
        {
          goodsId: '货物Id2',
          typeOfGoods: '肉脯',
          productLevel: '优良',
          goodsNumber: '99',
          goodsWeight: '34',
        },
      ],
    },
    {
      name: '李四',
      goodsTime: '2022-10-2',
      address: '安徽省',
      khlxfs: '13465334561',
      index: 2,
      ywy: '张三',
      ywylxfs: '16744366743',
      ywyxdsj: '2022-6-4',
      goods: [
        {
          goodsId: '猪肉Id3',
          typeOfGoods: '排骨',
          productLevel: '优良',
          goodsNumber: '87',
          goodsWeight: '56',
        },
      ],
    },
  ], //订单详情
  mileageAndFeeInfo: {
    yunshuquanchenlichen: 180,
    chongchelichen: 200,
    kaotailichen: 50,
    xiehuojieshulichen: 54,
    beizhuxinxi: '天邦股份',
    guolufei: 99,
    xixiaofei: 100,
    shisufei: 150,
    hesuanjiancefei: 88,
    qitafeiyong: 50,
    beizhuxinxiy: '红楼梦',
    journeyInfo: {
      fillInMileage: '0.00',
      fillInMileageId: null,
      loadedVehicleMileage: '0.00',
      loadedVehicleMileageId: null,
      loadingMileage: null,
      loadingMileageId: null,
      navigationMileage: null,
      navigationMileageId: null,
      nodeRemark: null,
      settlementMileage: null,
      settlementMileageId: null,
      starPointMileage: null,
      starPointMileageId: null,
      unloadingMileage: null,
      unloadingMileageId: null,
    },
  },
  transportOrderInfo: {
    status: '4',
  },
  remark: '其他信息',
};

interface OrderStatusObjProps {
  orderStatus: any;
  statusDesc: string;
  operationStatus: string;
}

export default function DispatchPage(props: object) {
  const [loading, setLoading] = useState(false);
  const { transportOrderNo, from } = props.location.query; // url传递的参数
  const [orderStatusObj, setOrderStatusObj] = useState<OrderStatusObjProps>({});
  const [orderDetail, setOrderDetail] = useState(new_list);
  const [editSuccessVisible, setEditSuccessVisible] = useState(false); // 订单修改/取消订单弹窗
  const [confirmVisible, setConfirmVisible] = useState(false);

  //订单详情接口
  const getOrderDetail = async () => {
    try {
      const result = await getColdOrderDetailInfo({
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
    // setOrderDetail(new_list);
    // setOrderStatusObj({
    //   orderStatus: new_list.orderInfo?.orderStatus,
    //   dataStatus: new_list.orderInfo?.dataStatus,
    // });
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
      // setLoading(true);
      // const result = await confirmColdTransportOrder(orderDetail);
      // setLoading(false);
      // if (result.code != 200) {
      //   message.error(result.msg);
      //   return;
      // }
      // setEditSuccessVisible(true);
    } catch (error) {
      // setLoading(false);
      // message.error(error);
    }
  };
  // 取消运输单
  const cancelOrder = async () => {
    try {
      // setLoading(true);
      // const result: any = await cancelColdTransportOrder({ transportOrderNo });
      // setLoading(false);
      // if (result.code !== 200) {
      //   message.error(result.msg);
      //   return;
      // }
      // setEditSuccessVisible(true);
    } catch (err) {
      // setLoading(false);
      // message.error(err.msg);
    }
  };
  // 保存
  const save = async () => {
    // try {
    //   setLoading(true);
    //   const { mileageAndFeeInfo, transportOrderInfo } = orderDetail;
    //   const result = await saveTransportOrder({ mileageAndFeeInfo, transportOrderInfo });
    //   setLoading(false);
    //   if (result.code != 200) {
    //     message.error(result.msg);
    //     return;
    //   }
    //   setEditSuccessVisible(true);
    // } catch (error) {
    //   setLoading(false);
    //   message.error(error);
    // }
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
          // style={{
          //   display: ['3', '4'].includes(orderStatusObj.orderStatus) ? 'block' : 'none',
          // }}
          // onClick={() => {
          //   setConfirmVisible(true);
          // }}
        >
          确认信息
        </Button>
        <Button
          type="primary"
          // style={{
          //   display:
          //     ['3', '4'].includes(orderStatusObj.orderStatus) &&
          //     orderStatusObj.operationStatus != '2'
          //       ? 'block'
          //       : 'none',
          // }}
          onClick={save}
        >
          保存信息
        </Button>
        <Button
          type="primary"
          // style={{
          //   display: ['1', '2', '3'].includes(orderStatusObj.orderStatus) ? 'block' : 'none',
          // }}
          // onClick={confirmCancel}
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
