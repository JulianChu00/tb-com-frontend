import { CheckCircleFilled } from '@ant-design/icons';
import { Modal, Button, message } from 'antd';
import styles from './dialog.less';
import { history } from 'umi';
import { uniq } from 'lodash';
import { getOrderList } from '@/services/Logistics';
import { useState } from 'react';
interface DialogObjProps {
  transportOrderNo: string;
  msg: string;
  drivers?: string;
  smsFlag?: string;
  lastOrderNo?: any;
  smsDataList: any[];
}
interface scheduleSuccessProps {
  DialogObj: DialogObjProps;
  dispatchSuccessVisible: boolean;
  toTransportOrderDetail: (val: any) => void;
  getOrderDetail?: (orderNo?: any) => void;
  toTransportOrder: () => void;
  setDispatchSuccessVisible: (val: boolean) => void;
}
const ScheduleSuccess: React.FC<scheduleSuccessProps> = ({
  dispatchSuccessVisible,
  DialogObj,
  setDispatchSuccessVisible,
  toTransportOrderDetail,
  getOrderDetail,
  toTransportOrder,
}) => {
  const [nextLoading, setNextLoading] = useState(false);
  const transportList = DialogObj.transportOrderNo.split(',') || [];
  // 查看调度详情
  const checkDetail = () => {
    // toTransportOrder();
    if (transportList && transportList.length === 1) {
      toTransportOrderDetail(transportList[0]);
    } else {
      getOrderDetail?.();
      setDispatchSuccessVisible(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const handleNext = async () => {
    setNextLoading(true);
    try {
      const params = JSON.parse(localStorage.getItem('orderQuery'));
      const result = await getOrderList(params);
      setNextLoading(false);
      if (!result?.data?.length) {
        message.info('当前没有可继续调度的订单');
        return;
      }
      setDispatchSuccessVisible(false);
      // history.replace 不刷新页面，需手动调用接口
      history.replace({
        pathname: '/logistics/order/dispatch',
        query: { orderNo: result?.data?.[0]?.orderNo || '', from: 'orderList' },
      });
      getOrderDetail?.(result?.data?.[0]?.orderNo || '');
      window.scrollTo({ top: 0, behavior: 'smooth' }); // 勿删
    } catch (error) {
      setNextLoading(false);
      console.log(error);
    }
  };
  return (
    <Modal
      visible={dispatchSuccessVisible}
      className={styles.modalStyle}
      closable={true}
      destroyOnClose={true}
      centered={true}
      // cancelText="关闭"
      // okText="查看运输单"
      footer={[
        <Button
          key="close1"
          size="large"
          style={{
            backgroundColor: 'rgb(153,153,153)',
            color: '#fff',
            minWidth: 100,
          }}
          onClick={() => {
            setDispatchSuccessVisible(false);
            history.go(-1);
          }}
        >
          关闭
        </Button>,
        <Button
          key="send1"
          size="large"
          loading={nextLoading}
          style={{
            backgroundColor: 'rgb(58, 184, 76)',
            color: '#fff',
            marginLeft: 42,
            minWidth: 100,
            // display: DialogObj.lastOrderNo ? 'block' : 'none',
          }}
          onClick={handleNext}
        >
          调度下一单
        </Button>,
        <Button
          key="link1"
          type="primary"
          size="large"
          style={{
            minWidth: 100,
            marginLeft: 42,
            display: DialogObj.transportOrderNo ? 'block' : 'none',
          }}
          onClick={checkDetail}
        >
          查看调度详情
        </Button>,
      ]}
      onCancel={() => {
        setDispatchSuccessVisible(false);
        if (getOrderDetail) {
          getOrderDetail();
        } else {
          history.go(-1);
        }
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
                <a
                  className={styles.item}
                  key={idx + val}
                  onClick={() => {
                    toTransportOrderDetail(val);
                  }}
                >
                  {val}
                </a>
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
  );
};
export default ScheduleSuccess;
