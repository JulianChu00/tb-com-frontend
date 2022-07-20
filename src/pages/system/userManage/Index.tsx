/*
 * @fileTile: 用户管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2022-07-14 16:27:24
 */


import React, { useState, useRef } from 'react';
import { Select, Button, Modal, message,Tag } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Users, UsersDelete } from '@/services/System';
import { useCallbackState} from '@/utils/utils';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import AddForm from './AddForm';
const { confirm } = Modal;

interface EditItem {
  userId: number;
  userName: string;
  nickName: string;
  phonenumber: string;
  sex: string;
  createTime: string;
  status: string;
  remark: string;
  password: string;
  email: string;
}

export default function UserManage( ) {
  const ref = useRef<ActionType>();
  const [selectItem, setSelectItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  // 显示loading加载
  const [loading, setLoading] = useState(false);
  const [queryParams, setQueryParams] = useCallbackState({
    userId: 'desc',
    userName:'desc',
    nickName: 'desc',
    phonenumber:'desc',
    sex:'desc',
    createTime: 'desc',
    status: 'desc',
    remark: 'desc',
    password:'desc',
    email:'desc',
  });
  const [editItem, setEditItem] = useState<EditItem>({
    userId: 0,
    userName: '',
    nickName: '',
    phonenumber: '',
    sex:'',
    createTime: '',
    status: '',
    remark: '',
    password: '',
    email: '',
  }); //编辑数据
  // row
  const rowSelection = {
    onSelect: (record: any, selected: any, selectedRows: any) => {
      setSelectItem(record);
      setSelectedRowKeys([record.userId]);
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
    const Id=selectItem.userId
    UsersDelete({ Id:Id }).then((res) => {
      message.success('删除成功！');
      refreshData();
    });
  };
  
  // 删除数据确认
  const handleDeleteConfirm=()=>{
    const userId=selectItem.userId;
    if(!userId){
      message.error('请先选择一个用户!')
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
    if(!record.userId){
      message.error('请先选择一个用户');
      return;
    }
    const userId = record.userId;
    setQueryParams({
      ...queryParams,
      userId: userId,
    });
    const params = { userId };
    setAddFormVisible(true);
    setEditItem(record);
  };
  const columns = [
    {
      title:'用户编号',
      ellipsis: true,
      dataIndex: 'userId',
      width: 50,
      align: 'center',
      sorter:true,
    },
    {
      title:'用户姓名',
      align: 'center',
      width: 80,
      ellipsis: true,
      sorter:true,
      dataIndex: 'userName',
    },
    {
      title:'用户昵称',
      align: 'center',
      width: 80,
      ellipsis: true,
      sorter:true,
      dataIndex: 'nickName',
    },
    {
      title:'手机号',
      width: 100,
      align: 'center',
      ellipsis: true,
      sorter:true,
      dataIndex: 'phonenumber',
    },
    {
      title:'性别',
      align: 'center',
      ellipsis: true,
      sorter:true,
      width: 50,
      dataIndex: 'sex',
      renderText:(text: string)=>{
        return <span>{text==='1'?'女':'男'}</span>
      }
    },
    {
      title:'邮箱',
      ellipsis: true,
      sorter:true,
      align: 'center',
      width: 100,
      dataIndex: 'email',
    },
    {
      title:'密码',
      align: 'center',
      search: false,
      ellipsis: true,
      sorter:true,
      width: 100,
      dataIndex: 'password',
    },
    {
      title: '创建时间',
      ellipsis: true,
      align: 'center',
      sorter:true,
      width: 100,
      dataIndex: 'createTime',
      valueType:'dateTime',
    },
    {
      title: '状态',
      ellipsis: true,
      sorter:true,
      width: 50,
      valueType:'select',
      align: 'center',
      valueEnum:{
        0: { text: '正常' },
        1: { text: '停用' },
      },
      dataIndex: 'status',
      renderText:(text: string)=>{
        return <span>{text==='0'?'正常':'停用'}</span>
      }
    },
    {
      title: '备注',
      align: 'center',
      ellipsis: true,
      width: 100,
      search: false,
      sorter:true,
      dataIndex: 'remark',
    },
  ];

  // 新增/编辑用户弹窗参数
  const addformProps = {
    editItem,
    setEditItem,
    addFormVisible,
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
      rowKey="userId"
      postData={(item) => {
        setLoading(false);
        return item;
      }}
      scroll={{ y: document.documentElement.clientHeight - 380 }}
      search={{defaultCollapsed:true}}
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
      request={(params, sorter) => {
        setLoading(true);
        return Users(params);
      }}
      pagination={{pageSize: 10}}
      rowSelection={{
        ...rowSelection,
        checkStrictly: true,
        type: 'radio',
        selectedRowKeys: selectedRowKeys,
        hideSelectAll: true,
      }}
    />
    </GridContent>

  );
};