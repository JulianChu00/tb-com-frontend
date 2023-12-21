/*
 * @fileTile:
 * @Description: ETC卡管理
 * @Autor: zsf
 * @Date: 2023-12-21 11:30:48
 * @LastEditTime: 2023-12-21 15:26:49
 */
import React, { useEffect, useState } from 'react';
import ProTable from '@ant-design/pro-table';
import { PAGE_PROPS } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import styles from '../carManage.less';
export default function Index() {
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据

  const columns = [
    {
      title: '序号',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
    },
    {
      title: '卡类型',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
      hideInTable: true,
    },
    {
      title: '卡号',
      key: 'orderType',
      dataIndex: 'orderType',
    },
    {
      title: '持卡人',
      key: 'orderType',
      dataIndex: 'orderType',
      hideInTable: true,
    },
    {
      title: '有效期',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '卡状态',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
    },
    {
      title: '所属车辆',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
    },
    {
      title: '车型',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '有效日期',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'dateRange',
    },
    {
      title: '最近一次使用',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '备注',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
    },
    {
      title: '创建时间',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'dateRange',
    },
    {
      title: '操作',
      key: 'action',
      search: false,
      dataIndex: 'action',
      render: () => {
        return (
          <>
            <Button type="link">加油记录</Button>
            <Button type="link">交易记录</Button>
          </>
        );
      },
    },
  ];
  const refreshData = () => {};
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };
  const downLoadData = () => {};

  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {},
    selectedRowKeys: selectRowKey,
  };
  return (
    <>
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
              key="create"
              type="primary"
              onClick={() => {
                setAddFormVisible(true);
              }}
            >
              新增
            </Button>
            <Button key="edit" type="primary">
              修改
            </Button>
            <Button key="delete" type="primary">
              删除
            </Button>
            <Button key="unbind" danger>
              解除绑定
            </Button>
            <Button key="top-up">充值(分配)金额</Button>
            <Space size="large">
              <div>
                <span className={styles.statisticTitle}>总消费金额：</span>
                <span className={styles.statisticValue}>232332</span>
              </div>
              <div>
                <span className={styles.statisticTitle}>储值账户余额：</span>
                <span className={styles.statisticValue}>232332</span>
              </div>
            </Space>
          </Space>
        }
        // request={(params) => {
        //     setLoading(true);
        //     const {
        //       current,
        //       pageSize,
        //     } = params;
        //     const newParams = {
        //       pageNum: current,
        //       pageSize,
        //     };
        //     return queryAuditList(newParams);
        //   }}
      />
    </>
  );
}
