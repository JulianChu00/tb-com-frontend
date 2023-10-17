import React, { useState, useRef, useEffect } from 'react';
import { Button, Tag } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { PAGE_PROPS } from '@/utils/common';
import { getOwnRoleRegionList } from '@/services/Common';
import { exportData, getCurrentDate } from '@/utils/utils';
import { getOrderApplyUnlockList } from '@/services/Statistics';
import { ProFormInstance } from '@ant-design/pro-components';
export default function Index() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单

  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [deptList, setDeptList] = useState([]); //组织&部门列表

  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data);
      }
    });
  };
  useEffect(() => {
    getUserRegionList();
  }, []);
  const downLoadData = () => {
    const formParams = formRef?.current?.getFieldsValue();
    const { current, pageSize, deptId, orderNo, submitTime, submitName, approverTime } = formParams;
    const newParams = {
      pageNum: current,
      pageSize,
      deptId,
      orderNo: orderNo && orderNo.trim(),
      submitName: submitName && submitName.trim(),
      submitTimeStart: submitTime ? submitTime[0] : '',
      submitTimeEnd: submitTime ? submitTime[1] : '',
      approverTimeStart: approverTime ? approverTime[1] : '',
      approverTimeEnd: approverTime ? approverTime[1] : '',
    };
    setExportLoading(true);
    exportData(
      '/logistics/orderApplyUnlock/exportList',
      { ...newParams },
      setExportLoading,
      '业务操作解锁.xlsx',
    );
  };
  const columns = [
    {
      title: '大区',
      ellipsis: true,
      dataIndex: 'deptName',
      key: 'deptId',
      width: 200,
      align: 'center',
      valueType: 'select',
      fieldProps: {
        options: deptList,
        fieldNames: {
          label: 'deptName',
          value: 'deptId',
        },
      },
      order: 7,
    },
    {
      title: '申请人员',
      width: 100,
      ellipsis: true,
      dataIndex: 'submitName',
      initialValue: '0',
      align: 'center',
      search: false,
    },
    {
      title: '申请日期',
      width: 200,
      ellipsis: true,
      align: 'center',
      dataIndex: 'submitTime',
      valueType: 'dateRange',
      order: 3,
      render: (text: string, record: any) => {
        return <span>{record.submitTime}</span>;
      },
    },
    {
      title: '解锁类型',
      width: 200,
      ellipsis: true,
      dataIndex: 'applyType',
      align: 'center',
      valueType: 'select',
      fieldProps: {
        options: [
          {
            value: '1',
            label: '跨月补录订单',
          },
          {
            value: '2',
            label: '运输单结算超时',
          },
        ],
      },
      order: 6,
    },
    {
      title: '单据号',
      ellipsis: true,
      width: 150,
      dataIndex: 'orderNo',
      align: 'center',
      order: 5,
    },
    {
      title: '用户名称',
      ellipsis: true,
      width: 150,
      dataIndex: 'submitName',
      align: 'center',
      order: 4,
      hideInTable: true,
    },
    {
      title: '审批日期',
      ellipsis: true,
      width: 150,
      dataIndex: 'approverTime',
      key: 'approverTime',
      align: 'center',
      valueType: 'dateRange',
      order: 1,
    },
    {
      title: '审批人',
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'approverName',
      order: 2,
    },
    {
      title: '状态',
      search: false,
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'applyStatus',
      renderText: (text: number) => {
        const statusMap = {
          0: '草稿',
          1: '待审批',
          2: '通过',
          3: '驳回',
          4: '删除',
        };
        const colorMap = {
          0: '#ccc',
          1: '#108ee9',
          2: '#108ee9',
          3: '#f50',
          4: '#cd201f',
        };
        return <Tag color={colorMap[text]}>{statusMap[text]}</Tag>;
      },
    },
    {
      title: '审批时间',
      ellipsis: true,
      width: 100,
      align: 'center',
      search: false,
      dataIndex: 'approverTime',
    },
    {
      title: '操作',
      search: false,
      ellipsis: true,
      align: 'center',
      width: 100,
      dataIndex: 'action',
    },
  ];
  return (
    <GridContent>
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        pagination={{ ...PAGE_PROPS }}
        scroll={{ x: 1200 }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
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
        ]}
        request={(params) => {
          setLoading(true);
          const { current, pageSize, deptId, orderNo, submitTime, submitName, approverTime } =
            params;
          const newParams = {
            pageNum: current,
            pageSize,
            deptId,
            orderNo: orderNo && orderNo.trim(),
            submitName: submitName && submitName.trim(),
            submitTimeStart: submitTime ? submitTime[0] : '',
            submitTimeEnd: submitTime ? submitTime[1] : '',
            approverTimeStart: approverTime ? approverTime[1] : '',
            approverTimeEnd: approverTime ? approverTime[1] : '',
          };
          return getOrderApplyUnlockList(newParams);
        }}
      />
    </GridContent>
  );
}
