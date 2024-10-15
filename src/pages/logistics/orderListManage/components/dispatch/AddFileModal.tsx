import { Modal } from 'antd';
import React from 'react';

export default function AddFileModal(props: any) {
  const { isModalOpen } = props;
  const handleOk = () => {};
  const handleCancel = () => {};
  return (
    <Modal title="Basic Modal" open={isModalOpen} onOk={handleOk} onCancel={handleCancel}>
      <p>Some contents...</p>
      <p>Some contents...</p>
      <p>Some contents...</p>
    </Modal>
  );
}
