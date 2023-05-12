import { Modal, Tabs } from 'antd';
import AbnormalItem from './AbnormalItem';

interface abnormalModalProps {
  abnormalVisible: boolean;
  setAbnormalVisible: (val: boolean) => void;
  abnormalList: any[];
}
const AbnormalModal: React.FC<abnormalModalProps> = ({
  abnormalVisible,
  setAbnormalVisible,
  abnormalList,
}) => {
  return (
    <Modal
      visible={abnormalVisible}
      width={650}
      closable={true}
      maskClosable={false}
      centered={true}
      title="车辆里程连续性校对异常"
      footer={false}
      onCancel={() => {
        setAbnormalVisible(false);
      }}
    >
      <Tabs size="small">
        {abnormalList.map((item) => {
          return (
            <Tabs.TabPane tab={item.contrastTypeStr} key={item.id}>
              <AbnormalItem item={item} disabled={false} />
            </Tabs.TabPane>
          );
        })}
      </Tabs>
    </Modal>
  );
};
export default AbnormalModal;
