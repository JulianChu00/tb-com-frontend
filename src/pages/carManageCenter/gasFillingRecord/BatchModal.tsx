/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-24 09:33:22
 * @LastEditTime: 2024-01-24 10:17:32
 */
import React, { useState } from 'react';
import { Modal, Input, Button } from 'antd';
export default function BatchModal(props: any) {
  const { batchHandleVisible, setBatchHandleVisible } = props;
  const [reason, setReason] = useState('');
  const handleCancel = () => {
    setBatchHandleVisible(false);
  };

  const handleSubmit = (type: string) => {};
  return (
    <Modal
      visible={batchHandleVisible}
      onCancel={handleCancel}
      footer={[
        <Button
          onClick={() => {
            handleSubmit('pass');
          }}
        >
          通过
        </Button>,
        <Button
          danger
          onClick={() => {
            handleSubmit('return');
          }}
        >
          驳回
        </Button>,
      ]}
    >
      <p>请确认是否对勾选的数据进行批量处理，驳回需要输入理由</p>
      <p style={{ color: 'red' }}>*修改申请处理通过后，列表会自动更新最新的数据</p>
      <Input.TextArea
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
        }}
        placeholder="请输入驳回理由"
        maxLength={100}
        showCount
        rows={3}
      />
    </Modal>
  );
}
