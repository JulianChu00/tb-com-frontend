/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-17 17:44:54
 * @LastEditTime: 2024-01-19 10:38:51
 */
import ProTable from '@ant-design/pro-table';
import { Button, Modal, Table } from 'antd';
import moment from 'moment';
import React from 'react';

export default function EtcAbnormalModal(props: any) {
  const { abnormalVisible, abnormalData, setAbnormalVisible, handleGoonImportFile, importLoading } =
    props;
  const handleCancel = () => {
    setAbnormalVisible(false);
  };
  const columns = [
    {
      title: '位置',
      key: 'lineNo',
      dataIndex: 'lineNo',
      width: 80,
      align: 'center',
      ellipsis: true,
      render: (_, { lineNo }) => {
        return <span>序号：{lineNo}</span>;
      },
    },
    {
      title: '异常说明',
      key: 'exceptionInfo',
      dataIndex: 'exceptionInfo',
      width: 240,
      ellipsis: true,
      align: 'center',
      render: (_, { exceptionInfo }) => {
        return <span style={{ color: 'red' }}>{exceptionInfo}</span>;
      },
    },
    {
      title: '交易时间',
      key: 'createTime',
      dataIndex: 'createTime',
      width: 150,
      ellipsis: true,
      align: 'center',
      render: (_, { createTime }) => {
        return <span>{moment(createTime).format('YYYY-MM-DD HH:mm:ss')}</span>;
      },
    },
    {
      title: '车牌号',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      width: 100,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '金额',
      key: 'amount',
      dataIndex: 'amount',
      width: 100,
      ellipsis: true,
      align: 'right',
    },
  ];
  return (
    <Modal
      width={1000}
      forceRender //关联form
      title="查看异常数据"
      destroyOnClose={true}
      visible={abnormalVisible}
      onCancel={handleCancel}
      bodyStyle={{ height: 700, overflow: 'auto' }}
      onOk={handleGoonImportFile}
      okText="确认继续导入"
      okButtonProps={{
        loading: importLoading,
      }}
    >
      <div style={{ color: 'red', marginBottom: 12 }}>
        *说明：以下是根据导入月度消费清单文件中数据与系统中数据校验匹配后的情况，根据提示复核后确认是否继续导入！
      </div>
      <div style={{ color: 'gray', marginBottom: 12, fontSize: 16 }}>
        <span>
          校验成功条数：<span style={{ color: 'green' }}>{abnormalData?.successCount ?? 0}</span>
        </span>
        <span style={{ marginLeft: 10 }}>
          &nbsp;校验异常条数：<span style={{ color: 'red' }}>{abnormalData?.errorCount ?? 0}</span>
        </span>
      </div>
      <ProTable
        search={false}
        toolBarRender={false}
        bordered
        size="small"
        dataSource={abnormalData?.errorList || []}
        columns={columns}
        scroll={{ x: '100%', y: 500 }}
      />
    </Modal>
  );
}
