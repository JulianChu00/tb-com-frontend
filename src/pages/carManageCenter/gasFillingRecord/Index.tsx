/*
 * @fileTile:
 * @Description:加油记录明细
 * @Autor: zsf
 * @Date: 2023-12-19 10:52:05
 * @LastEditTime: 2023-12-21 14:13:35
 */
import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { DATE_RANGE, PAGE_PROPS, paymentMethodColor } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Image } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AddForm from './AddForm';
import ImagePreview from '@/components/ImagePreview';
import { getFormatDate } from '@/utils/utils';
export default function Index() {
  const ref = useRef<ActionType>();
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
      title: '所属车辆',
      key: 'belongCar',
      dataIndex: 'belongCar',
      valueType: 'selest',
      width: 100,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '车型',
      key: 'carType',
      search: false,
      dataIndex: 'carType',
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
      title: '加油时间',
      key: 'fuelTime',
      search: false,
      dataIndex: 'fuelTime',
      width: 100,
      ellipsis: true,
      align: 'center',
      render: (text: any, { fuelTime }: any) => {
        const date = getFormatDate(fuelTime).split(' ');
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
      title: '加油城市',
      key: 'fuelCity',
      search: false,
      dataIndex: 'fuelCity',
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '加油站名称',
      key: 'fuelStation',
      dataIndex: 'fuelStation',
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '加油量（升）',
      key: 'fuelVolume',
      search: false,
      dataIndex: 'fuelVolume',
      align: 'right',
      width: 110,
      ellipsis: true,
      render: (text: string | number, record: any) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
            onClick={() => {
              handlePreview(record);
            }}
          >
            {record.fuelVolume}
          </span>
        );
      },
    },
    {
      title: '品种',
      key: 'fuelType',
      dataIndex: 'fuelType',
      valueType: 'select',
      valueEnum: {
        1: '0号柴油',
        2: '-10号柴油',
        3: '-20号柴油',
        4: '尾气处理液',
      },
      width: 100,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '单价（元/升）',
      key: 'unit',
      search: false,
      dataIndex: 'unit',
      width: 110,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '金额（元）',
      key: 'amount',
      dataIndex: 'amount',
      search: false,
      align: 'right',
      width: 100,
      ellipsis: true,
      render: (_, { amount }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {amount}
          </span>
        );
      },
    },
    {
      title: '付款方式',
      key: 'paymentMethod',
      dataIndex: 'paymentMethod',
      valueType: 'select',
      valueEnum: {
        1: '中石油卡支付',
        2: '中石化卡支付',
        3: '中石化积分支付',
        4: '现金支付',
      },
      width: 110,
      ellipsis: true,
      align: 'center',
      render: (_, { paymentMethod }) => {
        return <span style={{ color: paymentMethodColor[paymentMethod] }}>{paymentMethod}</span>;
      },
    },
    {
      title: '系统自动读取',
      key: 'automaticallyRead',
      search: false,
      dataIndex: 'automaticallyRead',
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
      dataIndex: 'creatTime',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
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
  //   预览图片
  const handlePreview = (record: any) => {
    setImgVisible(true);
  };
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };
  const downLoadData = () => {};
  const handleEdit = () => {
    setAddFormVisible(true);
  };
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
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
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        rowKey="id"
        actionRef={ref}
        rowSelection={rowSelection}
        tableAlertRender={false}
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
