import { Button, Modal, Tabs } from 'antd';
import { isArray, isObject } from 'lodash';
import AbnormalItem from './AbnormalItem';
import styles from './dialog.less';
interface dataProps {
  id: number;
  contrastTypeStr: string;
  carNo: string;
  driverName: string;
  driverPhone: number | string;
  currentTransportOrderNo: string;
  currentNodeMileage: number | string;
  contrastTransportOrderNo: string;
  contrastNodeMileage: number | string;
  diffMileage: number | string;
  remark: string;
  handleStatus: number | string;
}
interface abnormalModalProps {
  /** 弹窗是否可见 */
  visible: boolean;
  /** 设置弹窗是否可见 */
  setVisible: (val: boolean) => void;
  /** 数据源，有多条时传递数组 */
  data: dataProps | dataProps[];
  /** 是否开启展示多条异常数据，tab形式切换，data为数组时必须设置为true */
  multiple?: boolean;
  /** 弹窗关闭的回调 */
  onClose?: () => void;
}
const AbnormalModal: React.FC<abnormalModalProps> = ({
  visible,
  setVisible,
  data,
  multiple,
  onClose,
}) => {
  return (
    <Modal
      visible={visible}
      width={650}
      className={styles.abnormalModal}
      closable={true}
      maskClosable={false}
      centered={true}
      title="车辆里程连续性校对异常"
      footer={
        multiple || (isObject(data) && data.handleStatus !== 1)
          ? false
          : [
              <Button
                key="close"
                type="default"
                size="middle"
                onClick={() => {
                  setVisible(false);
                  onClose?.();
                }}
              >
                关闭
              </Button>,
            ]
      }
      onCancel={() => {
        setVisible(false);
        onClose?.();
      }}
    >
      {multiple ? (
        <Tabs size="small">
          {isArray(data) ? (
            data.map((item: dataProps) => {
              return (
                <Tabs.TabPane tab={item.contrastTypeStr} key={item.id}>
                  <AbnormalItem item={item} disabled={item.handleStatus == 1} />
                </Tabs.TabPane>
              );
            })
          ) : (
            <AbnormalItem item={data} disabled={data.handleStatus == 1} />
          )}
        </Tabs>
      ) : (
        <AbnormalItem item={data} disabled={data.handleStatus == 1} />
      )}
    </Modal>
  );
};
export default AbnormalModal;
