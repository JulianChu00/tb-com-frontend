/*
 * @fileTile:
 * @Description: 操作日志
 * @Autor: zsf
 * @Date: 2024-01-22 15:55:24
 * @LastEditTime: 2024-01-29 14:00:53
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, Modal, message } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { operlogList, roleListApi } from '@/services/System';
import moment from 'moment';
import { PAGE_PROPS } from '@/utils/common';
import { ProFormInstance } from '@ant-design/pro-components';
import { exportData } from '@/utils/utils';
const { confirm } = Modal;

export default function RoleManage() {
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [sysLogModule, setSysLogModule] = useState([]); //操作类型
  const [sysOperSource, setSysOperSource] = useState([]); //数据来源
  const [roleList, setRoleList] = useState([]); //角色列表
  const formRef = useRef<ProFormInstance>(); //表格表单

  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { sys_log_module, sys_oper_source } = allDicts;
    setSysLogModule(sys_log_module);
    setSysOperSource(sys_oper_source);
  };
  const getRoleListApi = () => {
    roleListApi({ pageNum: 1, pageSize: 99999999 }).then((res: any) => {
      setRoleList(res.data);
    });
  };
  useEffect(() => {
    getListByDict();
    getRoleListApi();
  }, []);
  const columns = [
    {
      title: '序号',
      width: 50,
      ellipsis: true,
      dataIndex: 'operId',
      search: false,
    },
    {
      title: '日志标题',
      width: 100,
      ellipsis: true,
      search: false,
      dataIndex: 'title',
    },
    {
      title: '日志内容',
      width: 150,
      ellipsis: true,
      dataIndex: 'operParam',
      formItemProps: { label: '关键词' },
    },
    {
      title: '操作类型',
      ellipsis: true,
      width: 100,
      dataIndex: 'module',
      valueType: 'select',
      key: 'moduleList',
      fieldProps: {
        options: sysLogModule,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
        mode: 'multiple',

        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '数据来源',
      ellipsis: true,
      width: 100,
      dataIndex: 'operatorType',
      key: 'operatorTypeList',
      valueType: 'select',
      fieldProps: {
        options: sysOperSource,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
        mode: 'multiple',
      },
      render: (_, record: any) => {
        const current = sysOperSource.find((it) => it.dictValue == record.operatorType);
        return <span>{current?.dictLabel}</span>;
      },
    },

    {
      title: '创建时间',
      width: 100,
      ellipsis: true,
      dataIndex: 'createTime',
      valueType: 'dateRange',
      initialValue:[moment(),moment()],
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '角色',
      width: 100,
      ellipsis: true,
      dataIndex: 'roleName',
      key: 'roleList',
      valueType: 'select',
      fieldProps: {
        options: roleList,
        fieldNames: {
          label: 'roleName',
          value: 'roleId',
        },
        mode: 'multiple',

        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '操作人',
      width: 100,
      ellipsis: true,
      dataIndex: 'operName',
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
 

 

  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  const downLoadData = () => {
    const formParams = formRef?.current?.getFieldsValue();
    const { current, pageSize, createTime, ...rest } = formParams;
    const new_params = {
      ...rest,
      pageNum: current,
      pageSize:99999999999,
      beginTime: createTime ? moment(createTime[0]).format('YYYY-MM-DD 00:00:00') : '',
      endTime: createTime ? moment(createTime[1]).format('YYYY-MM-DD 23:59:59') : '',
    };
    setExportLoading(true);
    exportData(
      '/system/operlog/export',
      { ...new_params },
      setExportLoading,
      `操作日志.xlsx`,
      'post',
    );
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
        ]}
        pagination={{ ...PAGE_PROPS }}
        request={(params) => {
          setLoading(true);
          const { current, pageSize, createTime, ...rest } = params;
          const new_params = {
            ...rest,
            pageNum: current,
            pageSize,
            beginTime: createTime ? moment(createTime[0]).format('YYYY-MM-DD 00:00:00') : '',
            endTime: createTime ? moment(createTime[1]).format('YYYY-MM-DD 23:59:59') : '',
          };
          return operlogList(new_params);
        }}
      />
    </GridContent>
  );
}
