/*
 * @fileTile:
 * @Description: 关联猪场弹窗
 * @Autor: zsf
 * @Date: 2023-02-27 09:54:49
 * @LastEditTime: 2023-02-27 10:29:20
 */

import React from 'react';
import { Modal, Table } from 'antd';

interface AssociatedFarmProps {
  associatedFarmVisible: boolean;
  selectItem: any;
  setAssociatedFarmVisible: (val: boolean) => void;
}
const AssociatedFarmModal: React.FC<AssociatedFarmProps> = (props: any) => {
  const { associatedFarmVisible, selectItem, setAssociatedFarmVisible } = props;
  const handleOk = () => {};
  const handleCancel = () => {
    setAssociatedFarmVisible(false);
  };
  const columns = [
    {
      title: '部门(猪场)-状态正常的',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'SAP部门',
      dataIndex: 'age',
      key: 'age',
    },
    {
      title: '状态',
      dataIndex: 'address',
      key: 'address',
    },
  ];
  return (
    <Modal
      title={`关联猪场【${selectItem.depName}】`}
      okText="更新"
      visible={associatedFarmVisible}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Table columns={columns} dataSource={[]} />
    </Modal>
  );
};
export default AssociatedFarmModal;
