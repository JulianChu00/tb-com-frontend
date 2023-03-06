/*
 * @fileTile:
 * @Description: 关联猪场弹窗
 * @Autor: zsf
 * @Date: 2023-02-27 09:54:49
 * @LastEditTime: 2023-03-06 10:09:05
 */

import React, { useEffect, useState } from 'react';
import { Modal, Table, message } from 'antd';
import {  getFeedUnitByCompanyCodes } from '@/services/Freight';
interface AssociatedFarmProps {
  associatedFarmVisible: boolean;
  selectItem: any;
  setAssociatedFarmVisible: (val: boolean) => void;
}
const AssociatedFarmModal: React.FC<AssociatedFarmProps> = (props: any) => {
  const { associatedFarmVisible, selectItem, setAssociatedFarmVisible } = props;
  const [tableData, setTableData] = useState([]);

  const handleOk = () => {};
  const handleCancel = () => {
    setAssociatedFarmVisible(false);
  };
  const initData = () => {
    getFeedUnitByCompanyCodes([selectItem.code]).then((res: any) => {
      if (res.code) {
        setTableData(res.data);
      } else {
        setTableData([]);
        message.error(res.msg || '查询猪场失败');
      }
    });
  };
  useEffect(() => {
    initData();
  }, [selectItem]);
  const columns = [
    {
      title: '部门(猪场)-状态正常的',
      dataIndex: 'farmName',
      key: 'farmName',
      width: '40%',
    },
    {
      title: 'SAP部门',
      dataIndex: 'sapDepartmentName',
      key: 'sapDepartmentName',
      width: '40%',
    },
    {
      title: '状态',
      dataIndex: 'delFlag',
      key: 'delFlag',
      width: '20%',
      render: (text: any) => {
        return <span>{text == 0 ? '开' : '关'}</span>;
      },
    },
  ];
  return (
    <Modal
      title={`关联猪场【${selectItem.depName}】`}
      okText="更新"
      visible={associatedFarmVisible}
      onOk={handleOk}
      onCancel={handleCancel}
      width="600px"
    >
      <Table
        columns={columns}
        dataSource={tableData}
        size="small"
        scroll={{ y: 300 }}
        pagination={false}
      />
    </Modal>
  );
};
export default AssociatedFarmModal;
