import { Input, Modal, message } from 'antd';
import React, { useState } from 'react';

export default function EmptyModal(props: any) {
  const { orderDetail, setOrderDetail, isModalOpen, emptyFn, setIsModalOpen } = props;
  const [emptyMileage, setEmptyMileage] = useState(0); // 最终提交的放空里程，需绑定到orderDetail.transportOrderInfo里
  // 取消放空处理
  const handleCancel = () => {
    setIsModalOpen(false);
  };
  const changeEmptyMileage = (e) => {
    const { value } = e.target;
    if (isNaN(value) || +value < 0) {
      message.warning('请输入正数');
      return;
    }
    const {
      transportOrderInfo,
      transportOrderInfo: { emptyMileage: _emptyMileage },
    } = orderDetail;
    const _transportOrderInfo = { ...transportOrderInfo, emptyMileage: value };
    const _orderDetail = { ...orderDetail, transportOrderInfo: _transportOrderInfo };
    setOrderDetail(_orderDetail);
    setEmptyMileage(value);
  };
  return (
    <Modal
      title="请确认放空的补贴里程，用于计算放空费"
      width="300px"
      visible={isModalOpen}
      onOk={emptyFn}
      onCancel={handleCancel}
    >
      <Input suffix="KM" value={emptyMileage} onChange={changeEmptyMileage} />
    </Modal>
  );
}
