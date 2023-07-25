/*
 * @fileTile: 角色管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2023-07-17 16:21:19
 */

import React, { useState, useRef } from 'react';
import { Button, message } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { roleListApi, getRoleMenuTreeSelectList } from '@/services/System';
import moment from 'moment';
import AddForm from './AddForm';

interface EditItem {
  roleSort: string;
  roleId: string;
  createTime: string;
  roleName: string;
  status: string;
  remark: string;
}
export default function RoleManage() {
  const columns = [
    {
      title: '参数ID',
      width: 50,
      ellipsis: true,
      dataIndex: 'roleId',
      align: 'center',
      search: false,
    },
    {
      title: '参数名称',
      width: 100,
      ellipsis: true,
      dataIndex: 'roleName',
      align: 'center',
    },
    {
      title: '参数值',
      width: 150,
      ellipsis: true,
      search: false,
      align: 'center',
      dataIndex: 'createTime',
      valueType: 'dateTimeRange',
    },
    {
      title: '来源系统',
      ellipsis: true,
      width: 50,
      dataIndex: 'status',
      align: 'center',
      valueEnum: {
        0: { text: '正常' },
        1: { text: '停用' },
      },
      renderText: (text: string, record: any) => {
        if (record.status == 0) {
          return <span>正常</span>;
        } else {
          return <span>停用</span>;
        }
      },
    },
    {
      title: '关联大区',
      width: 100,
      search: false,
      ellipsis: true,
      dataIndex: 'remark',
      align: 'center',
    },
    {
      title: '关联人员',
      width: 100,
      search: false,
      ellipsis: true,
      dataIndex: 'remark',
      align: 'center',
    },
    {
      title: '创建时间',
      width: 100,
      ellipsis: true,
      dataIndex: 'remark',
      align: 'center',
      valueType: 'dateRange',
      initialValue: [moment().startOf('month'), moment(new Date())],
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
        return (
          <Button
            type="link"
            onClick={() => {
              handleEdit(record);
            }}
          >
            编辑关联信息
          </Button>
        );
      },
    },
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [roleMenuApi, setRoleMenuApi] = useState([]);
  const [editItem, setEditItem] = useState<EditItem>({
    roleSort: '',
    roleId: '',
    createTime: '',
    roleName: '',
    status: '',
    remark: '',
  }); //编辑数据
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
  };

  // 编辑函数的书写,并且监听userid的改变
  const handleEdit = (record: any) => {
    setAddFormVisible(true);
  };
  const addFormProps = {
    addFormVisible,
    setAddFormVisible,
    refreshData,
  };
  return (
    <GridContent>
      {addFormVisible ? <AddForm {...addFormProps} /> : ''}
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        options={false}
        tableAlertRender={false}
        rowKey="roleId"
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        scroll={{ y: document.documentElement.clientHeight - 380 }}
        headerTitle={
          <Button
            key="create"
            onClick={() => {
              setEditItem({});
              setAddFormVisible(true);
            }}
          >
            批量更新
          </Button>
        }
        pagination={{ pageSize: 20 }}
        request={(params) => {
          setLoading(true);
          const { createTime, current } = params;
          delete params.createTime;
          delete params.current;
          const new_params = {
            // ...params,
            pageNum: current,
            pageSize: 20,
            // roleSort: params.roleSort ? params.roleSort.replace(/\s/g, '') : null,
            // roleId: params.roleId ? params.roleId.replace(/\s/g, '') : null,
            // roleName: params.roleName ? params.roleName.replace(/\s/g, '') : null,
            // 'params%5BbeginTime%5D': createTime ? createTime[0] : null,
            // 'params%5BendTime%5D': createTime ? createTime[1] : null,
          };
          return roleListApi(new_params);
        }}
      />
    </GridContent>
  );
}
