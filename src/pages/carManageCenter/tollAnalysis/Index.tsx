/*
 * @fileTile:
 * @Description: 过路费记录明细
 * @Autor: zsf
 * @Date: 2023-12-21 14:12:06
 * @LastEditTime: 2023-12-21 14:28:11
 */
import React, { useEffect, useState } from 'react';
import ProTable from '@ant-design/pro-table';
import { DATE_RANGE, PAGE_PROPS } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Image } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AddForm from './AddForm';
import ImagePreview from '@/components/ImagePreview';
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
  const [imgVisible, setImgVisible] = useState(false); //加油图片预览
  const [uploadVisible, setUploadVisible] = useState(false); //导入
  const [uploadType, setUploadType] = useState(''); //导入类型

  const columns = [
    {
      title: '账期区间',
      key: 'orderType',
      dataIndex: 'orderType',
      hideInTable: true,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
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
      title: '关联运输单',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '过路费起止站点',
      key: 'orderType',
      dataIndex: 'orderType',
      formItemProps: { label: '站点' },
      width: 120,
      ellipsis: true,
    },
    {
      title: '重车过路费',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '重车交易时间',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '空车过路费',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '空车交易时间',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '总金额（元）',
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
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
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
  //   导入弹窗
  const handleImport = (type: string) => {
    setUploadVisible(true);
    setUploadType(type);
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
  const uploadProps = {
    uploadType,
    uploadVisible,
    setUploadVisible,
  };
  const imgIds = [958271, 958272, 958273];
  return (
    <>
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}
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
              key="edit"
              type="primary"
              onClick={handleImport}
              //   disabled={selectRowKey && selectRowKey.length === 1}
            >
              导入月度分析基础数据
            </Button>
          </Space>
        }
      />
    </>
  );
}
