import { CheckCircleFilled } from '@ant-design/icons';
import { Modal } from 'antd';
import styles from './dialog.less';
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
  getOrderDetail: () => void;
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
  return (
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
                    key={val}
                    style={{
                      display:
                        idx == DialogObj.transportOrderNo.split(',').length - 1 ? 'none' : 'inline',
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
  );
};
export default ScheduleSuccess;
