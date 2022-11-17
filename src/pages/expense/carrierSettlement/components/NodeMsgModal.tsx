/*
 * @fileTile:节点信息弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-17 16:12:58
 * @LastEditTime: 2022-11-17 17:41:13
 */
import React, { useState, useEffect } from 'react';
import { Modal, Table } from 'antd';
import HistoryModal from './HistoryModal';
import ProTable from '@ant-design/pro-table';

import styles from '@/pages/commonStyle.less';
import { getPigHistoryById } from '@/services/Expense';
interface modalProps {
  nodeModalVisible: boolean;
  setNodeModalVisible: (val: boolean) => void;
  selectRowKey: string | number;
}
const NodeMsgModal: React.FC<modalProps> = (props) => {
  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
      search: false,
    },
    {
      title: '节点项',
      dataIndex: 'age',
      search: false,
      key: 'age',
    },
    {
      title: '原始数据',
      dataIndex: 'address',
      search: false,
      key: 'address',
      render: (text: string, record: any) => {
        return (
          <span
            className={styles.operateText}
            onClick={() => {
              handlePreviewHistory(record);
            }}
          >
            点击查看
          </span>
        );
      },
    },
    {
      title: '操作人',
      dataIndex: 'aa',
      search: false,
      key: 'aa',
    },
    {
      title: '操作时间',
      dataIndex: 'bb',
      search: false,
      key: 'bb',
    },
  ];
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const { nodeModalVisible, setNodeModalVisible, selectRowKey } = props;
  const handleCancel = () => {
    setNodeModalVisible(false);
  };
  // 查看原始数据
  const handlePreviewHistory = (record: any) => {
    setHistoryModalVisible(true);
  };
  return (
    <>
      {historyModalVisible ? (
        <HistoryModal
          historyModalVisible={historyModalVisible}
          setHistoryModalVisible={setHistoryModalVisible}
        />
      ) : (
        ''
      )}
      <Modal
        width={700}
        title="节点信息"
        visible={nodeModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <ProTable
          className={styles.proTable}
          columns={columns}
          loading={loading}
          options={false}
          postData={(item) => {
            setLoading(false);
            return item;
          }}
          bordered
          tableAlertRender={false}
          scroll={{ x: 1200 }}
          rowKey="id"
          request={async (params) => {
            setLoading(true);
            const { current, pageSize } = params;
            const queryParams = {
              pageNum: current,
              pageSize,
              id: selectRowKey,
            };
            return getPigHistoryById(queryParams);
          }}
        />
      </Modal>
    </>
  );
};
export default NodeMsgModal;
