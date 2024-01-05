/*
 * @fileTile:
 * @Description: 过路费月结明细
 * @Autor: zsf
 * @Date: 2023-12-21 14:54:01
 * @LastEditTime: 2023-12-21 15:00:46
 */

import React, { useEffect, useState } from 'react';
import ProTable from '@ant-design/pro-table';
import { PAGE_PROPS } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Tag } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import UploadModal from '../components/UploadModal';
export default function Index() {
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [uploadVisible, setUploadVisible] = useState(false); //导入
  const [uploadType, setUploadType] = useState(''); //导入类型

  const columns = [
    {
      title: '账期区间',
      key: 'orderType',
      dataIndex: 'orderType',
      hideInTable: true,
      valueType: 'dateRange',
      width: 120,
      ellipsis: true,
    },
    {
      title: '月份',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '交易流水',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '所属车辆',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '卡号',
      key: 'orderType',
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '交易地点',
      key: 'orderType',
      dataIndex: 'orderType',
      hideInTable: true,
      width: 120,
      ellipsis: true,
    },
    {
      title: '操作人',
      key: 'orderType',
      dataIndex: 'orderType',
      hideInTable: true,
      width: 120,
      ellipsis: true,
    },
    {
      title: '支付方式',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
      width: 120,
      ellipsis: true,
    },
    {
      title: '交易类型',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
      width: 120,
      ellipsis: true,
      render: () => {
        // return <Tag  color="success">#f50</Tag>
        return <Tag color="processing">#f50</Tag>;
      },
    },

    {
      title: '交易时间',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'dateRange',
      width: 120,
      ellipsis: true,
    },

    {
      title: '金额',
      key: 'orderType',
      dataIndex: 'orderType',
      align: 'right',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '余额（元）',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
      align: 'right',
      width: 120,
      ellipsis: true,
    },
    {
      title: '数据来源',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
      width: 120,
      ellipsis: true,
    },
    {
      title: '备注',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '创建时间',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
  ];

  const refreshData = () => {};
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };
  const downLoadData = () => {};
  //   导入弹窗
  const handleImport = (type: string) => {
    setUploadVisible(true);
    setUploadType(type);
  };
  const handleDelete = () => {};
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {},
    selectedRowKeys: selectRowKey,
  };
  const uploadProps = {
    uploadType,
    uploadVisible,
    setUploadVisible,
  };

  return (
    <>
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}
      <ProTable
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        rowSelection={{
          ...rowSelection,
          type: 'checkbox',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
        toolBarRender={() => [
          <Button
            key="export"
            type="primary"
            disabled={exportLoading}
            loading={exportLoading}
            onClick={() => {
              downLoadData();
            }}
          >
            导出
          </Button>,
          <Tooltip title="自定义列" key="setting">
            <Popconfirm
              key="setting"
              icon={<></>}
              placement="bottomRight"
              showCancel={false}
              title={
                <Transfer
                  dataSource={columns}
                  listStyle={{ height: 470, width: 220 }}
                  titles={['显示列', '隐藏列']}
                  targetKeys={targetKeys}
                  onChange={onTransferChange}
                  render={(item) => item.title}
                />
              }
            >
              <Button type="link" size="large" icon={<SettingOutlined />} />
            </Popconfirm>
          </Tooltip>,
        ]}
        headerTitle={
          <Space>
            <Button
              key="import1"
              type="primary"
              onClick={() => {
                handleImport('zsh');
              }}
              //   disabled={selectRowKey && selectRowKey.length === 1}
            >
              导入ETC月结消费交易明细清单
            </Button>
            <Button
              key="delete"
              onClick={handleDelete}
              danger
              //   disabled={selectRowKey && selectRowKey.length === 1}
            >
              批量删除
            </Button>
          </Space>
        }
      />
    </>
  );
}
