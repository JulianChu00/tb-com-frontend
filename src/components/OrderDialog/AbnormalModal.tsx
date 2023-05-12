import { Button, Modal, Tabs } from 'antd';
import AbnormalItem from './AbnormalItem';
import styles from './dialog.less';

interface abnormalModalProps {
  abnormalVisible: boolean;
  setAbnormalVisible: (val: boolean) => void;
  data: any[] | object;
  multiple?: boolean;
  disabled?: boolean;
  onClose?: () => void;
}
const AbnormalModal: React.FC<abnormalModalProps> = ({
  abnormalVisible,
  setAbnormalVisible,
  data,
  multiple,
  disabled,
  onClose,
}) => {
  return (
    <Modal
      visible={abnormalVisible}
      width={650}
      className={styles.abnormalModal}
      closable={true}
      maskClosable={false}
      centered={true}
      title="车辆里程连续性校对异常"
      footer={
        multiple || !disabled
          ? false
          : [
              <Button
                key="close"
                type="default"
                size="middle"
                onClick={() => {
                  setAbnormalVisible(false);
                  onClose?.();
                }}
              >
                关闭
              </Button>,
            ]
      }
      onCancel={() => {
        setAbnormalVisible(false);
        onClose?.();
      }}
    >
      {multiple ? (
        <Tabs size="small">
          {data?.map((item: any) => {
            return (
              <Tabs.TabPane tab={item.contrastTypeStr} key={item.id}>
                <AbnormalItem item={item} disabled={disabled} />
              </Tabs.TabPane>
            );
          }) || null}
        </Tabs>
      ) : (
        <AbnormalItem item={data} disabled={disabled} />
      )}
    </Modal>
  );
};
export default AbnormalModal;
