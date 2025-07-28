import { useState, useEffect } from 'react';
import { LeftOutlined } from '@ant-design/icons';
import { Space, Button, Modal, message } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import BasicMagFeed from './components/BasicMagFeed';
import GoodsTable from './components/GoodsTable';
import DispatchIndex from './components/dispatch/Index';
import styles from './dispatchStyle.less';
import { createFeedOrder, createOrderSchedule, checkCarCarrierDriverBatch } from '@/services/Logistics';
import { Loading } from '@/components/Loading';
import { history } from 'umi';
import ScheduleSuccess from '@/components/OrderDialog/ScheduleSuccess';
import { cloneDeep, merge } from 'lodash';
import { getAllLevelLoadingFactory } from '@/services/Common';
import moment from 'moment';
import { defaultOrderData } from '@/utils/common';

const orderStatusObj = { orderStatus: '1', dataStatus: '1' };

export default function DispatchPage(props: any) {
  const { from } = props?.location.query; // url传递的参数
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  const { userName, nickName, dept } = userInfo;
  // 获取当前用户角色
  const userRoles = sessionStorage.getItem('userRoles');
  // 是否特殊角色-运输业务部调度专员 ysywbddzy-sz，ysywbddzy-sl
  const specialRoles =
    userRoles &&
    userRoles
      ?.split(',')
      ?.some((val) =>
        ['ysywbddzy-sz', 'ysywbddzy-sl', 'zbgl', 'jnddqddjs', 'sddqddjs'].includes(val),
      );
  const [orderDetail, setOrderDetail] = useState<any>(
    merge(cloneDeep(defaultOrderData), {
      orderInfo: {
        createTime: moment().format('YYYY-MM-DD HH:mm:ss'),
        dispatcherName: nickName,
        dispatcher: userName,
        createBy: userName,
        deptNo: `${dept?.deptId}`,
        deptName: dept?.deptName,
        belongRegionId: `${dept?.deptId}`,
        belongRegion: dept?.deptName,
        orderType: '1',
        orderTypeDesc: '饲料运输订单',
      },
    }),
  );
  const [loading, setLoading] = useState(false);
  const [dispatchSuccessVisible, setDispatchSuccessVisible] = useState(false); // 调度成功弹窗
  const [allPigType, setAllPigType] = useState([]); // 所有生猪类型下拉
  const [allFeedType, setAllFeedType] = useState([]); // 所有饲料类型下拉
  const [scheduleConfirm, setScheduleConfirm] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [saveConfirm, setSaveConfirm] = useState(false);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [DialogObj, setDialogObj] = useState({
    msg: '',
    transportOrderNo: '',
    drivers: '',
    smsFlag: '',
    lastOrderNo: '',
  }); // 弹窗内容

  const updateData = (value: any, key: any) => {
    const obj = { ...orderDetail, [key]: value };
    const orderNode = obj.orderNode;
    const orderType = obj.orderInfo.orderType; //1:饲料 其他猪只
    const orderVehicle = obj.orderVehicle; //车辆信息
    const kaiwuIndex = orderVehicle.findIndex((item) => item.manageCompanyCode == 100);
    let new_orderNode = defaultOrderData.orderNode;
    // 编辑的是节点数据
    if (key === 'orderNode') {
      new_orderNode = orderNode.map((item) => {
        if (item.orderNodeName === '洗消点') {
          return {
            ...item,
            nodeRequired: obj.orderInfo.orderType == '2' ? 1 : 0,
          };
        } else {
          return {
            ...item,
          };
        }
      });
    } else {
      // 饲料订单  开物物流 carrierId=100 不要采样点、洗消点
      // 饲料订单 非开物物流 只需要打钩装卸货点 且不需要码表
      // 猪只订单不变
      if (orderType == '1') {
        if (kaiwuIndex > -1) {
          new_orderNode = orderNode
            .filter((item) => !['采样点', '洗消点'].includes(item.orderNodeName))
            .map((item) => {
              // 起点、终点的货物不需要
              if (['1', '6'].includes(item.orderNodeCode)) {
                return {
                  ...item,
                  nodeRequired: 1,
                  timeRequired: 1,
                  addressRequired: 1,
                  orderGoodsRequired: 0,
                  attachmentRequired: 1,
                  mileageRequired: 1,
                };
              } else {
                return {
                  ...item,
                  nodeRequired: 1,
                  timeRequired: 1,
                  addressRequired: 1,
                  orderGoodsRequired: 1,
                  attachmentRequired: 1,
                  mileageRequired: 1,
                };
              }
            });
        } else {
          new_orderNode = defaultOrderData.orderNode.map((item) => {
            if (['4', '5'].includes(item.orderNodeCode)) {
              return {
                ...item,
                nodeRequired: 1,
                timeRequired: 1,
                addressRequired: 1,
                orderGoodsRequired: 1,
                attachmentRequired: 1,
                mileageRequired: 0,
              };
            } else {
              return {
                ...item,
                nodeRequired: 0,
                timeRequired: 0,
                addressRequired: 0,
                orderGoodsRequired: 0,
                attachmentRequired: 0,
                mileageRequired: 0,
              };
            }
          });
        }
      } else {
        new_orderNode = defaultOrderData.orderNode.map((item) => {
          if (item.orderNodeName === '洗消点') {
            return {
              ...item,
              nodeRequired: 1,
            };
          } else {
            return {
              ...item,
            };
          }
        });
      }
    }

    setOrderDetail({
      ...obj,
      orderNode: new_orderNode,
    });
  };

  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      setAllLevelLoadingFactory(res.data || []);
    });
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { goods_type_pig = [], goods_type_feed = [] } = allDicts;
    setAllPigType(goods_type_pig);
    setAllFeedType(goods_type_feed);
  };
  useEffect(() => {
    getListByDict();
    getAllFactory();
    window.scrollTo({ top: 0 }); // 勿删
  }, []);
  const updateOrderDetail = (val: any) => {
    setOrderDetail({
      ...orderDetail,
      ...val,
    });
  };
  const orderDetailProps = {
    orderStatusObj,
    updateOrderDetail,
    detailInfo: orderDetail || {},
    updateData,
    editable: true,
    from,
    allLevelLoadingFactory,
    specialRoles,
  };
  const basicProps = {
    ...orderDetailProps,
    fromCreate: true,
  };
  const goodsProps = {
    ...orderDetailProps,
    allPigType,
    allFeedType,
  };
  const handleParams = (obj: any) => {
    const params = cloneDeep(obj);
    if (params?.orderInfo?.loadingFarmId?.includes('_add')) {
      params.orderInfo.loadingFarmId = '-1';
    }
    if (params?.orderInfo?.unloadingFarmId?.includes('_add')) {
      params.orderInfo.unloadingFarmId = '-1';
    }
    const unloadingFarmDescArr = params.orderInfo.unloadingFarmDesc.split('/');
    unloadingFarmDescArr.shift();
    const unloadingPath = unloadingFarmDescArr?.reduce((a, b) => {
      return a + (a ? '/' : '') + b;
    }, '');
    params.orderInfo.unloadingFarmDesc = unloadingPath;
    const loadingFarmDescArr = params.orderInfo.loadingFarmDesc.split('/');
    loadingFarmDescArr.shift();
    const loadingPath = loadingFarmDescArr?.reduce((a, b) => {
      return a + (a ? '/' : '') + b;
    }, '');
    params.orderInfo.loadingFarmDesc = loadingPath;
    params.orderNode = params?.orderNode?.map((val: any) => {
      if (val.id?.toString().includes('_add_')) val.id = null;
      let nodeType;
      if (['起点', '采样点', '洗消点', '终点'].includes(val.orderNodeName)) {
        nodeType = '0';
      } else if (val.orderNodeName === '装货点') {
        nodeType = '1';
      } else if (val.orderNodeName === '卸货点') {
        nodeType = '2';
      }
      return {
        ...val,
        id: val.id?.toString().includes('_add_') ? null : val.id,
        orderNodeCode: val.orderNodeCode?.includes('_add') ? '-1' : val.orderNodeCode,
        nodeType: val.nodeType ?? nodeType,
      };
    });
    return params;
  };
  // 保存（创建）订单
  const handleSave = async () => {
    try {
      setSaveConfirm(false);
      setLoading(true);
      const params = handleParams(orderDetail);
      const result: any = await createFeedOrder(params);
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      message.success(result.msg);
      history.replace({
        pathname: '/logistics/order/dispatchFeed',
        query: { orderNo: result.data, from: 'orderList' },
      });
    } catch (err) {
      setLoading(false);
      message.error(err?.msg || err);
    }
  };
  // 调度安排
  const handleOrderSchedule = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const params = handleParams(orderDetail);
      const result: any = await createOrderSchedule(params);
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const smsDataList = result.data?.smsParams;
      const lastOrderNo = result.data?.lastOrderNo;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '调度成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
          lastOrderNo,
        });
        setDispatchSuccessVisible(true);
        return;
      }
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
        lastOrderNo,
      });

      setDispatchSuccessVisible(true);
    } catch (err: any) {
      setLoading(false);
      message.error(err?.msg || err);
    }
  };
  const validateData = () => {
    const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
    return new Promise<void>((resolve, reject) => {
      const { orderVehicle, orderInfo, orderGoods, orderNode } = orderDetail;
      if (
        !(
          orderInfo.loadingFarmId &&
          orderInfo.unloadingFarmId &&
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
        return reject('基础信息不全');
      }
      if (specialRoles && !orderInfo.belongRegionId) {
        return reject('基础信息不全');
      }
      if (
        !phoneReg.test(orderInfo.loadingPointTelephone) ||
        !phoneReg.test(orderInfo.unloadingPointTelephone)
      ) {
        return reject('装货点或卸货点联系方式格式不对');
      }
      orderVehicle.forEach((ele: any) => {
        if (!(ele.carNo && ele.carrierName && ele.driverName && ele.telephone)) {
          return reject('车辆重新选择或者更新数据');
        }
        if (!phoneReg.test(ele.telephone)) {
          return reject('车辆信息中联系方式格式不对');
        }
        if (ele.isEditing) {
          return reject('请保存车辆信息');
        }
      });
      // 生猪类运输订单以及天邦自营车辆需要判断起点和终点的时间、地点和里程是否勾选
      // 生猪转运运输订单洗消点必选
      if (['2', '3', '5'].includes(orderInfo.orderType)) {
        const requireNode = orderNode.some((val: any) => {
          if (
            orderVehicle.some((it: any) => it.carAttributeCode == '2') &&
            ['起点', '终点'].includes(val.orderNodeName) &&
            (val.timeRequired != '1' || val.mileageRequired != '1' || val.addressRequired != '1')
          ) {
            return true;
          } else if (
            val.orderNodeName == '洗消点' &&
            orderInfo.orderType == '2' &&
            (val.timeRequired != '1' ||
              val.mileageRequired != '1' ||
              val.addressRequired != '1' ||
              val.orderGoodsRequired != '1' ||
              val.attachmentRequired != '1')
          ) {
            return true;
          } else {
            return false;
          }
        });
        if (requireNode) {
          return reject('请勾选起点，终点或洗消点中的必选项');
        }
      }
      const noNodeName = orderNode.some((val: any) => !val.orderNodeName);
      if (noNodeName) reject('请填写运输节点或删除未填写节点');

      orderGoods.forEach((ele: any) => {
        if (!(ele.goodsType && ele.goodsNumber && ele.goodsAvgWeight)) {
          return reject('货物信息不全');
        }
      });
      resolve(true);
    });
  };
  const confirm = async (type: string) => {
    if (type === 'cancel') {
      setCancelConfirm(true);
      return;
    }
    const params = orderDetail.orderVehicle;
    const checkResult: any = await checkCarCarrierDriverBatch(params);
    let isOk = false;
    if (checkResult.code == 500) {
      if (checkResult.msg === '001') {
        Modal.warning({
          title: '操作提示',
          content: (
            <>
              <span>当前订单中车辆及其关联信息发生变更，或未通过审核，</span>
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
            isOk = false;
            return;
          },
          onCancel: () => {
            handleGoOn(type);
          },
        });
      }
    } else {
      isOk = true;
    }
    if (isOk) {
      handleGoOn(type);
    }
  };
  // 接上一步继续操作
  const handleGoOn = (type: string) => {
    if (type === 'schedule') {
      setScheduleConfirm(true);
    } else if (type === 'edit') {
      setSaveConfirm(true);
    }
  };
  // 确认订单调度
  const scheduleOk = () => {
    if (orderStatusObj.orderStatus == '1') {
      const newOrderNode = orderDetail.orderNode;
      newOrderNode.forEach((item) => {
        if (item.nodeRequired == '1') {
          item.timeRequired === null && (item.timeRequired = 1);
          item.addressRequired === null && (item.addressRequired = 1);
          item.attachmentRequired === null && (item.attachmentRequired = 1);
          item.mileageRequired === null && (item.mileageRequired = 1);
        }
        if ((item.orderNodeCode == '4' || item.orderNodeCode == '5') && item.nodeRequired == '1') {
          item.orderGoodsRequired === null && (item.orderGoodsRequired = 1);
        }
      });
      updateData(newOrderNode, 'orderNode');
    }
    handleOrderSchedule();
    setScheduleConfirm(false);
  };
  // 取消订单调度
  const scheduleCancel = () => {
    setScheduleConfirm(false);
  };

  // 取消取消
  const cancelCancel = () => {
    setCancelConfirm(false);
  };
  const preSubmit = async (type: string) => {
    try {
      await validateData();
      confirm(type);
    } catch (error) {
      console.log(error);
      message.error(error);
    }
  };
  const toTransportOrder = () => {
    history.push({
      pathname: '/logistics/transportOrder',
      query: {},
    });
  };
  const toTransportOrderDetail = (transportOrderNo: any) => {
    history.replace({
      pathname: '/logistics/transportOrder/transportOrderDetail',
      query: { transportOrderNo, from: 'transportOrder' },
    });
  };
  const scheduleSuccessParams = {
    dispatchSuccessVisible,
    DialogObj,
    setDispatchSuccessVisible,
    toTransportOrderDetail,
    toTransportOrder,
  };
  return (
    <>
      <div className={styles.dispatchWarp}>
        <Loading show={loading} tip="加载中" />
        <Space align="baseline" className={styles.pageHeader}>
          <div
            onClick={() => {
              history.go(-1);
            }}
          >
            <LeftOutlined />
            新增饲料订单申请
          </div>
        </Space>
        {/* 基础信息 */}
        <BasicMagFeed {...basicProps} />
        {/* 调度信息 */}
        <DispatchIndex {...orderDetailProps} />
        {/* 货物信息 */}
        <GoodsTable {...goodsProps} />
        {/* 按钮组 */}
        <Space size={20} className={styles.btnGroup}>
          {/* <Button
            type="primary"
            onClick={() => {
              preSubmit('schedule');
            }}
          >
            订单调度
          </Button> */}
          <Button
            type="primary"
            onClick={() => {
              preSubmit('edit');
            }}
          >
            提交
          </Button>
          <Button
            type="primary"
            onClick={() => {
              setCancelConfirm(true);
            }}
          >
            取消
          </Button>
        </Space>
        {/* 调度成功弹窗 */}
        <ScheduleSuccess {...scheduleSuccessParams} />
        <Modal
          title="确认订单调度"
          visible={scheduleConfirm}
          centered={true}
          onOk={scheduleOk}
          onCancel={scheduleCancel}
        >
          <p>
            请确认订单信息、货物信息和车辆信息、运费归属、装卸货场等关键信息，确认后将生成对应运输单。
          </p>
          <p>确认请点击【确认】，若误操作请【取消】！</p>
        </Modal>
        <Modal
          title="确认提交订单"
          visible={saveConfirm}
          centered={true}
          onOk={handleSave}
          onCancel={() => setSaveConfirm(false)}
        >
          <p>提交后即可生成新的待调度订单，是否确认提交？</p>
        </Modal>
        <Modal
          title="确认取消订单"
          visible={cancelConfirm}
          centered={true}
          onOk={() => history.go(-1)}
          onCancel={cancelCancel}
        >
          <p>退出后页面数据将不会提交，是否确认退出？</p>
          <p>退出请点击【确认】，若误操作请【取消】！</p>
        </Modal>
      </div>
    </>
  );
}
