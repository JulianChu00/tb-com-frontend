/*
 * @fileTile:节点信息弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-17 16:12:58
 * @LastEditTime: 2023-07-27 14:15:20
 */
import React, { useState, useEffect } from 'react';
import { Modal, Table } from 'antd';
import HistoryModal from './HistoryModal';
import ProTable from '@ant-design/pro-table';

import styles from '@/pages/commonStyle.less';
import {
  getCarrierPigHistoryById,
  getCarrierFeedHistoryById,
  getCustomerFeedHistoryById,
  getCustomerPigHistoryById,
} from '@/services/Expense';
interface modalProps {
  nodeModalVisible: boolean;
  setNodeModalVisible: (val: boolean) => void;
  setSelectRowItem: (val: any) => void;
  selectRowItem: any;
  fromType: string;
}
const NodeMsgModal: React.FC<modalProps> = (props) => {
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [histroyData, setHistroyData] = useState([]); //历史数据
  const [loading, setLoading] = useState(false);
  const { nodeModalVisible, setSelectRowItem, setNodeModalVisible, selectRowItem, fromType } =
    props;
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
      dataIndex: 'stateDesc',
      search: false,
      key: 'stateDesc',
      renderText: (text: any, record: any) => {
        if (['regionFeedCarrier', 'regionPigCarrier'].includes(fromType)) {
          return (
            <span>
              {[3, 4].includes(record.stateCode)
                ? '物流内勤已核对'
                : [5, 6].includes(record.stateCode)
                ? '大区财务已复核'
                : text}
            </span>
          );
        }
        return <span>{text}</span>;
      },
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
      dataIndex: 'updateBy',
      search: false,
      key: 'updateBy',
      render:(text:string,record:any)=>{
        return <span>{record.stateOperateNickName}({text})</span>
      }
    },
    {
      title: '操作时间',
      dataIndex: 'updateTime',
      search: false,
      key: 'updateTime',
    },
  ];

  const handleCancel = () => {
    setNodeModalVisible(false);
    setSelectRowItem({});
  };
  // 查看原始数据
  const handlePreviewHistory = (record: any) => {
    setHistoryModalVisible(true);
    setHistroyData([record]);
  };
  // 根据页面来源选择表头
  const showColumns = {
    pigCarrier: getCarrierPigHistoryById, //承运商-生猪
    regionPigCarrier: getCarrierPigHistoryById, //承运商-生猪
    feedCarrier: getCarrierFeedHistoryById, //承运商-饲料
    regionFeedCarrier: getCarrierFeedHistoryById, //承运商-饲料
    pigCustomer: getCustomerPigHistoryById, //客户-生猪
    feedCustomer: getCustomerFeedHistoryById, //客户-生猪
  };
  return (
    <>
      {historyModalVisible ? (
        <HistoryModal
          fromType={fromType}
          histroyData={histroyData}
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
          search={false}
          bordered
          tableAlertRender={false}
          rowKey="id"
          request={async (params) => {
            setLoading(true);
            const { current, pageSize } = params;
            const queryParams = {
              pageNum: current,
              pageSize,
              id: selectRowItem.id,
            };
            return showColumns[fromType](queryParams);
          }}
        />
      </Modal>
    </>
  );
};
export default NodeMsgModal;
