/*
 * @fileTile:
 * @Description:加油记录明细
 * @Autor: zsf
 * @Date: 2023-12-19 10:52:05
 * @LastEditTime: 2023-12-21 14:13:35
 */
import React, { useEffect, useState } from 'react';
import ProTable from '@ant-design/pro-table';
import { PAGE_PROPS } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Image } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AddForm from './AddForm';
import ImagePreview from '@/components/ImagePreview';
export default function Index() {
  const envHost = sessionStorage.getItem('host');

  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [imgVisible, setImgVisible] = useState(false); //加油图片预览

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
      title: '所属车辆',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'selest',
      width: 120,
      ellipsis: true,
    },
    {
      title: '车型',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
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
      title: '加油时间',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '加油城市',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '加油站名称',
      key: 'orderType',
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '加油量（升）',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      align: 'right',
      width: 120,
      ellipsis: true,
      renderText: (text: string | number, record: any) => {
        return (
          <span
            onClick={() => {
              handlePreview(record);
            }}
          >
            {text}
          </span>
        );
      },
    },
    {
      title: '品种',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
      width: 120,
      ellipsis: true,
    },
    {
      title: '单价（元/升）',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '金额（元）',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
      align: 'right',
      width: 120,
      ellipsis: true,
    },
    {
      title: '付款方式',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
      width: 120,
      ellipsis: true,
    },
    {
      title: '系统自动读取',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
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
      dataIndex: 'orderType',
      valueType: 'dateRange',
      width: 120,
      ellipsis: true,
    },
  ];
  //   预览图片
  const handlePreview = (record: any) => {
    setImgVisible(true);
  };
  const refreshData = () => {};
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };
  const downLoadData = () => {};
  const handleEdit = () => {
    setAddFormVisible(true);
  };
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {},
    selectedRowKeys: selectRowKey,
  };

  const addFormProps = {
    addFormVisible,
    editItem,
    setEditItem,
    setAddFormVisible,
    refreshData,
  };
  const imgIds = [958271, 958272, 958273];
  return (
    <>
      <AddForm {...addFormProps} />
      {/* 附件左右切换预览 */}
      <ImagePreview imgIds={imgIds} imgVisible={imgVisible} setImgVisible={setImgVisible} />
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
          <Tooltip title="自定义列">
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
              key="edit"
              type="primary"
              onClick={handleEdit}
              //   disabled={selectRowKey && selectRowKey.length === 1}
            >
              修改
            </Button>
          </Space>
        }
      />
    </>
  );
}
