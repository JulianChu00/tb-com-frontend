/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-01-12 09:13:22
 * @LastEditTime: 2023-01-12 11:33:48
 */
import React, { useState } from 'react';
import { Input, Modal } from 'antd';
import { MAX_LENGTH } from '@/utils/common';
const { TextArea } = Input;
export default function CancelModel(props: any) {
  const [cancelReason, setCancelReason] = useState('');
  const {
    cancelModalVisible,
    orderDetail,
    transportOrderNo,
    differentUser,
    setCancelModalVisible,
    cancelOk,
  } = props;
  const cancelCancel = () => {
    setCancelModalVisible(false);
  };
  return (
    <Modal
      title="确认取消运输单"
      visible={cancelModalVisible}
      onOk={() => cancelOk(cancelReason)}
      onCancel={cancelCancel}
    >
      <p>
        取消运输单后司机将无法继续上传数据和其他操作，运输单也不可编辑且不生成结算单。请确保操作订单【
        <span style={{ color: '#00a1ff' }}>{transportOrderNo}</span>】。
      </p>
      {differentUser ? (
        <p>
          当前订单创建人为【
          <span style={{ color: 'red' }}>
            {orderDetail?.transportOrderInfo?.dispatcherName}-
            {orderDetail?.transportOrderInfo?.dispatcher}
          </span>
          】。
        </p>
      ) : (
        ''
      )}
      <p>请再次核对是否取消，确认请点击【确认】，若误操作请【取消】！</p>
      <TextArea
        placeholder="输入取消原因"
        value={cancelReason}
        autoSize
        maxLength={MAX_LENGTH}
        showCount
        onChange={(e) => setCancelReason(e.target.value)}
      />
    </Modal>
  );
}
