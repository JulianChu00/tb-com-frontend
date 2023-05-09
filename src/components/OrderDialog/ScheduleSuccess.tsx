import { CheckCircleFilled } from '@ant-design/icons';
import { Modal, Button } from 'antd';
import styles from './dialog.less';
import { history } from 'umi';
interface DialogObjProps {
  transportOrderNo: string;
  msg: string;
  drivers?: string;
  smsFlag?: string;
}
interface scheduleSuccessProps {
  DialogObj: DialogObjProps;
  dispatchSuccessVisible: boolean;
  toTransportOrderDetail: (val: any) => void;
  getOrderDetail: (orderNo?: any) => void;
  toTransportOrder: () => void;
  setDispatchSuccessVisible: (val: boolean) => void;
  hasNext: boolean;
}
const ScheduleSuccess: React.FC<scheduleSuccessProps> = ({
  dispatchSuccessVisible,
  DialogObj,
  setDispatchSuccessVisible,
  toTransportOrderDetail,
  getOrderDetail,
  toTransportOrder,
  hasNext,
}) => {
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
          style={{
            backgroundColor: 'rgb(58, 184, 76)',
            color: '#fff',
            marginLeft: 42,
            minWidth: 100,
            display: hasNext ? 'block' : 'none',
          }}
          onClick={() => {
            setDispatchSuccessVisible(false);
            getOrderDetail('TBSL2023011304000026');
          }}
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
          onClick={toTransportOrder}
        >
          查看运输单
        </Button>,
      ]}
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
