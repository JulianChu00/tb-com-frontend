/*
 * @fileTile:
 * @Description: 操作日志
 * @Autor: zsf
 * @Date: 2024-01-22 15:55:24
 * @LastEditTime: 2024-01-22 16:09:52
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, Modal, message } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { breedingRegionList, syncBreedingRegion } from '@/services/System';
import moment from 'moment';
import { PAGE_PROPS } from '@/utils/common';
import { ProFormInstance } from '@ant-design/pro-components';
import { exportData } from '@/utils/utils';
const { confirm } = Modal;

export default function RoleManage() {
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const formRef = useRef<ProFormInstance>(); //表格表单

  const columns = [
    {
      title: '关键词',
      dataIndex: 'id',
      key: 'ss',
      hideInTable: true,
    },
    {
      title: '序号',
      width: 50,
      ellipsis: true,
      dataIndex: 'id',
      search: false,
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '日志标题',
      width: 100,
      ellipsis: true,
      search: false,
      dataIndex: 'paramName',
    },
    {
      title: '日志内容',
      width: 150,
      ellipsis: true,
      search: false,
      dataIndex: 'paramValue',
    },
    {
      title: '操作类型',
      ellipsis: true,
      width: 50,
      dataIndex: 'dataSource',
      valueType: 'select',
      valueEnum: {
        all: { text: '全部' },
        养殖系统: { text: '养殖系统' },
        饲料系统: { text: '饲料系统' },
        其他系统: { text: '其他系统' },
      },
    },
    {
      title: '数据来源',
      ellipsis: true,
      width: 50,
      dataIndex: 'dataSource',
      valueType: 'select',

      valueEnum: {
        all: { text: '全部' },
        养殖系统: { text: '养殖系统' },
        饲料系统: { text: '饲料系统' },
        其他系统: { text: '其他系统' },
      },
    },

    {
      title: '创建时间',
      width: 100,
      ellipsis: true,
      dataIndex: 'createTime',
      valueType: 'dateRange',
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '角色',
      width: 100,
      ellipsis: true,
      dataIndex: 'js',
      valueType: 'select',
      valueEnum: {
        all: { text: '全部' },
        养殖系统: { text: '养殖系统' },
        饲料系统: { text: '饲料系统' },
        其他系统: { text: '其他系统' },
      },
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '操作人',
      width: 100,
      ellipsis: true,
      dataIndex: 'czr',
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '操作',
      width: 100,
      dataIndex: 'action',
      fixed: 'right',
      align: 'center',
      search: false,
      render: (text: string, record: any) => {
        return <Button type="link">查看</Button>;
      },
    },
  ];
  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
  };

  const handleDelete = () => {
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定删除所选数据吗？',
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk() {
        console.log('OK');
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };

  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  const downLoadData = () => {
    const formParams = formRef?.current?.getFieldsValue();
    const { createTime, ...rest } = formParams;

    // setExportLoading(true);
    // let newParams = {
    //   pageNum: 1,
    //   pageSize: 99999999999,
    //   createTimeStart: createTime ? moment(createTime[0]).format('YYYY-MM-DD 00:00:00') : '',
    //   createTimeEnd: createTime ? moment(createTime[1]).format('YYYY-MM-DD 23:59:59') : '',
    //   ...rest,
    // };
    // exportData(
    //   '',
    //   { ...newParams },
    //   setExportLoading,
    //   ``,
    //   'post',
    // );
  };

  return (
    <GridContent>
      <ProTable
        formRef={formRef}
        columns={columns}
        loading={loading}
        actionRef={ref}
        options={false}
        tableAlertRender={false}
        rowKey="roleId"
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        rowSelection={{
          ...rowSelection,
          type: 'checkbox',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        scroll={{ y: document.documentElement.clientHeight - 380 }}
        headerTitle={
          <Button key="create" danger onClick={handleDelete} disabled={!selectRowKey.length}>
            批量删除
          </Button>
        }
        toolBarRender={() => {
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
          </Button>;
        }}
        pagination={{ ...PAGE_PROPS }}
        request={(params) => {
          setLoading(true);
          const { createTime, current, dataSource, pageSize, paramName } = params;
          const new_params = {
            pageNum: current,
            pageSize,
            paramName,
            startTime: createTime && createTime[0],
            endTime: createTime && createTime[1],
            dataSource: dataSource === 'all' ? '' : dataSource,
          };
          return breedingRegionList(new_params);
        }}
      />
    </GridContent>
  );
}
