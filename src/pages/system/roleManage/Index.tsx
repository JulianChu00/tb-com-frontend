/*
 * @fileTile: 角色管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2022-07-13 09:49:43
 */


import React, { useState, useRef } from 'react';
import { useCallbackState} from '@/utils/utils';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Modal,Button,  message} from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { roleListApi, delRoleApi } from '@/services/System';
import AddForm from './AddForm';
const { confirm } = Modal;

interface EditItem {
  roleSort: string;
  roleId: string;
  createTime: string;
  roleName: string;
  status: string;
  remark: string;
}
export default function RoleManage( ) {
  const columns = [
    {
      title:'序号',
      ellipsis: true,
      dataIndex: 'roleSort',
      align: 'center',
      sorter:true,
      width: 50,
    },
    {
      title:'账号',
      width: 50,
      ellipsis: true,
      sorter:true,
      dataIndex: 'roleId',
      align: 'center',
    },
    {
      title:'姓名',
      width: 100,
      ellipsis: true,
      sorter:true,
      dataIndex: 'roleName',
      align: 'center',
    },
    {
      title:'创建时间',
      width: 150,
      ellipsis: true,
      sorter:true,
      align: 'center',
      dataIndex: 'createTime',
      valueType:'dateTime',
    },
    {
      title:'状态',
      ellipsis: true,
      width: 50,
      dataIndex: 'status',
      align: 'center',
      sorter:true,
      valueEnum: {
        0: { text: '正常' },
        1: { text: '停用' },
      },
      renderText: (text: string,record: any) => {
        if(record.status==0){
          return <span >正常</span>;
        }
        else{
          return <span>停用</span>;
        }
      }
    },
    {
      title:'备注',
      width: 100,
      sorter:true,
      search: false,
      ellipsis: true,
      dataIndex: 'remark',
      align: 'center',
    },
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [selectItem, setSelectItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [queryParams, setQueryParams] = useCallbackState({
    roleSort: 'desc',
    roleId:'desc',
    createTime: 'desc',
    roleName: 'desc',
    status: 'desc',
    remark:'desc',
  });
  const [editItem, setEditItem] = useState<EditItem>({
    roleSort: '',
    roleId: '',
    createTime: '',
    roleName: '',
    status: '',
    remark:'',
  }); //编辑数据

  const rowSelection = {
    onSelect: (record: any, selected: any, selectedRows: any) => {
      setSelectItem(record);
      setSelectedRowKeys([record.roleId]);
    },
    onChange: (selectedRowKeys: any, selectedRows: any) => {
      if (!selectedRowKeys.length) {
        setSelectItem({});
        setSelectedRowKeys([]);
      }
    },
  };
   // 刷新列表
   const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
    setSelectItem({})
    setSelectedRowKeys([]);
  };
  // 删除数据
  const handleDelete = () => {
    const roleId=selectItem.roleId
    // console.log(selectedRowKeys,111)
    delRoleApi({ roleId }).then((res) => {
      message.success('删除成功！');
      refreshData();
    });
  };
  // 删除数据确认
  const handleDeleteConfirm=()=>{
    const roleId=selectItem.roleId;
    if(!roleId){
      message.error('请先选择一个角色!')
      return
    }
    confirm({
      title:'确认删除吗?',
      icon: <ExclamationCircleOutlined />,
      okText: '是',
      okType: 'danger',
      cancelText: '否',
      onOk() {
        handleDelete();
      },
    })

  }
  // 编辑函数的书写,并且监听userid的改变
  const handleEdit = () => {
    const record=selectItem;
    if(!record.roleId){
      message.error('请先选择一个用户');
      return;
    }
    const userId = record.roleId;
    setQueryParams({
      ...queryParams,
      userId: userId,
    });
    const params = { userId };
    setAddFormVisible(true);
    setEditItem(record);
  };
  // 新增/编辑弹窗参数
  const addformProps = {
    addFormVisible,
    editItem,
    setEditItem,
    setAddFormVisible,
    refreshData,
  };

  return (
    <GridContent>
    {addFormVisible && <AddForm {...addformProps} />}
    <ProTable
      columns={columns}
      loading={loading}
      actionRef={ref}
      options={false}
      tableAlertRender={false}
      rowKey="roleId"
      postData={(item) => {
        setLoading(false);
        return item;
      }}
      scroll={{ y: document.documentElement.clientHeight - 380 }}
      rowSelection={{
        ...rowSelection,
        checkStrictly: true,
        type: 'radio',
        selectedRowKeys: selectedRowKeys,
        hideSelectAll: true,
      }}
      toolBarRender={()=>[
        <Button
        key="create"
        type="primary"
        onClick={() => {
          setEditItem({})
          setAddFormVisible(true)
        }}
      >
        新增
      </Button>,
        <Button danger 
          onClick={()=>handleDeleteConfirm()}
        >
        删除
        </Button>,
        <Button
          onClick={() => {
            handleEdit();
          }}>编辑
      </Button>
      ]}
      pagination={{pageSize: 10}}
      request={(params, sorter) => {
        setLoading(true);
        return roleListApi(params)
      }}
    />
  </GridContent>
  );
}
