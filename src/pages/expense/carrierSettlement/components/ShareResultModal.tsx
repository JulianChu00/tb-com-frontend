/*
 * @fileTile:包月分摊结果
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-22 16:02:13
 * @LastEditTime: 2022-11-22 16:03:42
 */
import React from 'react';
import { Modal } from 'antd';

export default function ShareResultModal() {
  return (
    <Modal title="Basic Modal" open={isModalOpen} onOk={handleOk} onCancel={handleCancel}>
      <p>Some contents...</p>
      <p>Some contents...</p>
      <p>Some contents...</p>
    </Modal>
  );
}
