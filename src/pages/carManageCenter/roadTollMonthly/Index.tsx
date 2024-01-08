/*
 * @fileTile:
 * @Description: 过路费月结明细
 * @Autor: zsf
 * @Date: 2023-12-21 14:54:01
 * @LastEditTime: 2023-12-21 15:00:46
 */

import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { DATE_RANGE, PAGE_PROPS, transactionTypeColor } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Tag } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import UploadModal from '../components/UploadModal';
import { getFormatDate } from '@/utils/utils';
export default function Index() {
  const ref = useRef<ActionType>();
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
      key: 'accountPeriod',
      dataIndex: 'accountPeriod',
      hideInTable: true,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '月份',
      key: 'month',
      dataIndex: 'month',
      search: false,
      width: 80,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '交易流水',
      key: 'transactionFlow',
      dataIndex: 'transactionFlow',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '所属车辆',
      key: 'belongCar',
      dataIndex: 'belongCar',
      search: false,
      width: 100,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '卡号',
      key: 'cardNo',
      dataIndex: 'cardNo',
      width: 180,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '交易地点',
      key: 'transactionPlace',
      dataIndex: 'transactionPlace',
      hideInTable: true,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '操作人',
      key: 'operater',
      dataIndex: 'operater',
      hideInTable: true,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '支付方式',
      key: 'paymentMethod',
      dataIndex: 'paymentMethod',
      valueType: 'select',
      valueEnum: {
        1: 'ETC卡消费',
        2: '现金消费',
      },
      width: 100,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '交易类型',
      key: 'transactionType',
      dataIndex: 'transactionType',
      valueType: 'select',
      valueEnum: {
        1: '充值',
        2: '扣减',
        3: '消费',
      },
      width: 90,
      ellipsis: true,
      align: 'center',
      render: (_, { transactionType }) => {
        return (
          <span style={{ color: transactionTypeColor[transactionType] }}>{transactionType}</span>
        );
      },
    },

    {
      title: '交易时间',
      key: 'transactionTime',
      dataIndex: 'transactionTime',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 100,
      ellipsis: true,
      align: 'center',
      render: (text: any, { transactionTime }: any) => {
        const date = getFormatDate(transactionTime).split(' ');
        return (
          <>
            <span style={{ fontSize: 12 }}>{date[0]}</span>
            <br />
            <span style={{ fontSize: 12 }}>{date[1]}</span>
          </>
        );
      },
    },

    {
      title: '金额',
      key: 'amount',
      dataIndex: 'amount',
      align: 'right',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '余额（元）',
      key: 'cardIntegral',
      dataIndex: 'cardIntegral',
      search: false,
      align: 'right',
      width: 100,
      ellipsis: true,
      render: (_, { cardIntegral }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {cardIntegral}
          </span>
        );
      },
    },
    {
      title: '数据来源',
      key: 'dataSource',
      dataIndex: 'dataSource',
      valueType: 'select',
      valueEnum: {
        1: '物流系统',
        2: '邦运通',
        3: '人工导入',
      },
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '备注',
      key: 'remark',
      search: false,
      dataIndex: 'remark',
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '创建时间',
      key: 'creatTime',
      search: false,
      dataIndex: 'creatTime',
      width: 100,
      ellipsis: true,
      align: 'center',
      render: (text: any, { creatTime }: any) => {
        const date = getFormatDate(creatTime).split(' ');
        return (
          <>
            <span style={{ fontSize: 12 }}>{date[0]}</span>
            <br />
            <span style={{ fontSize: 12 }}>{date[1]}</span>
          </>
        );
      },
    },
  ];

  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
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
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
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
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        rowKey="id"
        tableAlertRender={false}
        actionRef={ref}
        rowSelection={rowSelection}
        request={(params) => {
          //     setLoading(true);
          //     const {
          //       current,
          //       pageSize,
          //     } = params;
          //     const newParams = {
          //       pageNum: current,
          //       pageSize,
          //     };
          return {
            data: [
              {
                id: 1,
                initBalance: 80000,
                costAmount: 30000,
                estimatedBalance: 50000,
                monthlyCostAmount: 150000,
                monthlyReconciliationBalance: 70000,
                cardIntegral: 2000,
                saleCompany: '中石化',
                lastRecharge: '2024-01-04 08:40:32',
                lastRechargePeriod: '2024-01-04～2024-01-05',
                lastRefuel: '2024-01-04 08:40:32',
                assignDate: '2024-01-01 08:40:32',
                cardType: '借记卡',
                cardNo: '5632214254564234',
                cardholder: '谷昌洋',
                validityPeriod: '2055-12-31',
                cardStatus: '正常',
                belongCar: '苏A12345',
                carType: '9.6米恒温车',
                lastUse: '2024-01-04 08:40:32',
                remark: '谷昌洋666',
                creatTime: '2024-01-03 08:40:32',
                paymentMethod: '现金支付',
                unit: 8.15,
                fuelType: '0号柴油',
                fuelVolume: 300,
                fuelStation: '铁心桥加油站',
                fuelCity: '南京',
                fuelTime: '2024-01-05 18:03:25',
                amount: 2543.25,
                month: '01',
                transactionTime: '2024-01-05 18:03:25',
                transactionType: '消费',
              },
              {
                id: 2,
                initBalance: 80000,
                costAmount: 30000,
                estimatedBalance: 50000,
                monthlyCostAmount: 150000,
                monthlyReconciliationBalance: 70000,
                cardIntegral: 2000,
                saleCompany: '中石油',
                lastRecharge: '2024-01-04 08:40:32',
                lastRechargePeriod: '2024-01-04～2024-01-05',
                lastRefuel: '2024-01-04 08:40:32',
                assignDate: '2024-01-01 08:40:32',
                cardType: '借记卡',
                cardNo: '5632214254564234',
                cardholder: '谷昌洋',
                validityPeriod: '2055-12-31',
                cardStatus: '挂失',
                belongCar: '苏B12345',
                carType: '9.6米恒温车',
                lastUse: '2024-01-04 08:40:32',
                remark: '谷昌洋666',
                creatTime: '2024-01-03 08:40:32',
                paymentMethod: '中石化卡支付',
                unit: 8.15,
                fuelType: '0号柴油',
                fuelVolume: 300,
                fuelStation: '铁心桥加油站',
                fuelCity: '南京',
                fuelTime: '2024-01-05 18:03:25',
                amount: 2543.25,
                month: '01',
                transactionTime: '2024-01-05 18:03:25',
                transactionType: '充值',
              },
            ],
            success: true,
            total: 2,
          };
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
