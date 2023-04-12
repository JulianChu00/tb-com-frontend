import React, { useState } from 'react';
import { Radio, Modal, Space } from 'antd';
import type { RadioChangeEvent } from 'antd';
interface TrunkRoutePolicyModalType {
  trunkRoutePolicyVisible: boolean;
  isPigOrder: boolean;
  trunkRoutePolicy: any;
  setTrunkRoutePolicyVisible: (val: boolean) => void;
  handleConfirmTruck: (val: any, cal: () => void) => void;
}
const TrunkRoutePolicyModal: React.FC<TrunkRoutePolicyModalType> = (props) => {
  const {
    trunkRoutePolicyVisible,
    isPigOrder,
    trunkRoutePolicy,
    setTrunkRoutePolicyVisible,
    handleConfirmTruck,
  } = props;

  //   导航偏好设置：饲料业务默认用2 不走高速；生猪类业务默认用9 高速优先 尽量躲避拥堵
  const [selectPolicy, setSelectPolicy] = useState(isPigOrder ? '9' : '2');
  const handleOk = () => {
    handleConfirmTruck(selectPolicy, handleCancel);
  };
  const handleCancel = () => {
    setTrunkRoutePolicyVisible(false);
  };
  const handleChange = (e: RadioChangeEvent) => {
    setSelectPolicy(e.target.value);
  };
  return (
    <Modal
      title="导航偏好设置"
      visible={trunkRoutePolicyVisible}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Radio.Group onChange={handleChange} value={selectPolicy}>
        <Space direction="vertical">
          {trunkRoutePolicy.map((item: any) => {
            return <Radio value={item.dictValue}>{item.dictLabel}</Radio>;
          })}
        </Space>
      </Radio.Group>
    </Modal>
  );
};
export default TrunkRoutePolicyModal;
