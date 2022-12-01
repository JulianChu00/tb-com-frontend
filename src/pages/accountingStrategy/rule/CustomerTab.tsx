/*
 * @fileTile:
 * @Description:计费规则-客户结算规则
 * @Autor: zsf
 * @Date: 2022-12-01 13:32:32
 * @LastEditTime: 2022-12-01 14:18:14
 */

import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react';

import { GridContent } from '@ant-design/pro-layout';
import type { ActionType, ProFormInstance } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import {
  SearchOutlined,
  EditOutlined,
  MessageOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { Tooltip, Space } from 'antd';
import { useCallbackState, formatDictData } from '@/utils/utils';
import styles from './ruleStyle.less';

import PaginationIndex from '@/pages/expense/components/PaginationIndex';
export default function CustomerTab() {
  const tableRef = useRef<ActionType>();

  const [tableData, setTableData] = useState([]); //表格数据
  const [totalData, setTotalData] = useState(0); //表格总数

  const [loading, setLoading] = useState(false);
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); // 车辆性质下拉（子属性）
  const [carTypeList, setCarTypeList] = useState([]); // 车辆类型下拉
  const [orderTypeList, setOrderTypeList] = useState([]); // 业务类型下拉

  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { car_sub_attribute = [], car_type = [], order_type = [] } = allDicts;
    setCarSubAttributeList(car_sub_attribute);
    setCarTypeList(car_type);
    setOrderTypeList(order_type);
  };
  //   初始化列表
  const queryDataList = (params?: any) => {};
  useEffect(() => {
    queryDataList();
    getListByDict();
  }, []);
  //   重置
  const handleReset = () => {
    tableRef?.current?.reset();
    handlePageParams({
      pageNum: 1,
      pageSize: 20,
    });
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryDataList(data);
    });
  };
  const columns = [
    {
      title: '大区',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      hideInTable: true,
    },
    {
      title: '业务类型',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      valueType: 'select',
      valueEnum: formatDictData(orderTypeList),
      hideInTable: true,
    },
    {
      title: '车辆属性',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      valueType: 'select',
      valueEnum: formatDictData(carSubAttributeList),
      hideInTable: true,
    },
    {
      title: '车辆类型',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
      },
      valueEnum: formatDictData(carTypeList),
      hideInTable: true,
    },
    {
      title: '计费条件',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      align: 'center',
      search: false,
      children: [
        {
          title: '大区',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: '业务类型',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: '车辆属性',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: '车辆类型',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
      ],
    },
    {
      title: '计费项（【√】表示该计费项为手动输入，【--】代表该计费项无需结算）',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      align: 'center',
      search: false,

      children: [
        {
          title: () => {
            return (
              <>
                <span>调车费</span>
                <br />
                <span>（元/KM）</span>
              </>
            );
          },
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: () => {
            return (
              <>
                <span>放空费</span>
                <br />
                <span>（元/KM）</span>
              </>
            );
          },
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: () => {
            return (
              <>
                <span>空车费</span>
                <br />
                <span>（元/KM）</span>
              </>
            );
          },
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: () => {
            return (
              <>
                <span>尿素费</span>
                <br />
                <span>（元/KM）</span>
              </>
            );
          },
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: '里程运费',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: '固定费用计费项',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: () => {
            return (
              <>
                <span>租赁费</span>
                <br />
                <span>（包月）</span>
              </>
            );
          },
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
      ],
    },
    {
      title: '费率',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      search: false,
      children: [
        {
          title: '里程单价',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
        {
          title: '吨位单价',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 100,
          align: 'center',
        },
      ],
    },
    {
      title: '计费开关',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      search: false,
      onCell: () => {
        return { rowSpan: 2 };
      },
    },
    {
      title: '操作',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      search: false,

      render: () => {
        return (
          <Space size="middle" className={styles.action}>
            <SearchOutlined />
            <EditOutlined />
            <MessageOutlined />
            <InfoCircleOutlined />
          </Space>
        );
      },
    },
  ];

  return (
    <GridContent>
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={tableRef}
        pagination={false}
        options={false}
        bordered
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        rowKey="id"
        search={{
          defaultCollapsed: false,
          span: 6,
        }}
        dataSource={tableData}
        onSubmit={queryDataList}
        onReset={handleReset}
        toolBarRender={() => [
          <Space size="large" className={styles.explain}>
            <span>
              <SearchOutlined /> 单个固定费用
            </span>
            <span>
              <EditOutlined /> 修改
            </span>
            <span>
              <MessageOutlined /> 说明
            </span>
            <span>
              <InfoCircleOutlined /> 备注
            </span>
          </Space>,
        ]}
      />
      <PaginationIndex
        total={totalData}
        pageSize={pageParams.pageSize}
        current={pageParams.pageNum}
        onChangePage={(page: number, pageSize: number) => {
          let obj = {
            pageNum: page,
            pageSize: pageSize,
          };
          handlePageParams(obj);
        }}
      />
    </GridContent>
  );
}
