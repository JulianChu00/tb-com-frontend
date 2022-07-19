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

const data=[{
  userId: '123',
  userName: '123',
  nickName: '12',
  phoneNumber: '123',
  sex: '124',
  dept: '124',
  createTime: '124',
  status: '0',
  id: '1',
},{
  userId: '123',
  userName: '123',
  nickName: '12',
  phoneNumber: '123',
  sex: '124',
  dept: '124',
  createTime: '124',
  status: '0',
  id: '2',
},{
  userId: '123',
  userName: '123',
  nickName: '12',
  phoneNumber: '123',
  sex: '124',
  dept: '124',
  createTime: '124',
  status: '1',
  id: '3',
}]
interface EditItem {
  userId: string;
  userName: string;
  nickName: string;
  phoneNumber: string;
  sex: string;
  dept: string;
  createTime: string;
  status: string;
  id: string;
}

export default function UserManage( ) {
  const ref = useRef<ActionType>();
  const [selectItem, setSelectItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  // 显示loading加载
  const [loading, setLoading] = useState(false);
  const [queryParams, setQueryParams] = useCallbackState({
    PageNo: 1,
    PageSize: 30,
    SearchValue: '',
    Sort: {
      Name: 'createTime',
      Direction: 'desc',
    },
    nickName: 'desc',
  });
  const [editItem, setEditItem] = useState<EditItem>({
    userId: '',
    userName: '',
    nickName: '',
    phoneNumber: '',
    sex: '',
    dept: '',
    createTime: '',
    status: '',
    id: '',
  }); //编辑数据
  // row
  const rowSelection = {
    onSelect: (record: any, selected: any, selectedRows: any) => {
      setSelectItem(record);
      setSelectedRowKeys([record.id]);
    },
    onChange: (selectedRowKeys: any, selectedRows: any) => {
      if (!selectedRowKeys.length) {
        setSelectItem({});
        setSelectedRowKeys([]);
      }
    },
  };
  // 删除数据
  const handleDelete = () => {
    const Id=selectItem.id
    UsersDelete({ Id:Id }).then((res) => {
      message.success('删除成功！');
      refreshData();
    });
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
    setSelectItem({})
    setSelectedRowKeys([]);
  };

  // 删除数据确认
  const handleDeleteConfirm=()=>{
    const id=selectItem.id;
    if(!id){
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
    if(!record.id){
      message.error('请先选择一个用户');
      return;
    }
    const userId = record.id;
    setQueryParams({
      ...queryParams,
      userId: userId,
    });
    // const params = { userId };
    setAddFormVisible(true);
    setEditItem(record);
  };
  const columns = [
    {
      title:'用户编号',
      ellipsis: true,
      dataIndex: 'userId',
      width: 200,
      search:false
    },
    {
      title:'用户名称',
      width: 200,
      ellipsis: true,
      dataIndex: 'userName',
    },
    {
      title:'用户昵称',
      width: 100,
      search: false,
      ellipsis: true,
      dataIndex: 'nickName',
    },
    {
      title:'手机',
      width: 100,
      ellipsis: true,
      dataIndex: 'phoneNumber',
    },
    {
      title:'性别',
      search: false,
      ellipsis: true,
      width: 150,
      dataIndex: 'sex',
      renderText:(text: string)=>{
        return <span>{text==='1'?'女':'男'}</span>
      }
    },
    {
      title:'部门',
      search: false,
      ellipsis: true,
      width: 200,
      dataIndex: 'dept',
      // renderFormItem:()=>{
      //   return <OrganizationTreeSelect 
      //   onChange={(val: []) => {
      //     console.log(val,'选择的组织')
      //   }} />;
      // },
      // renderText:(text: any)=>{
      //   return <span>{text?.deptName}</span>
      // }
    },
    {
      title: '创建时间',
      ellipsis: true,
      width: 100,
      dataIndex: 'createTime',
      valueType:'date',
      
    },
    {
      title: '状态',
      ellipsis: true,
      width: 100,
      valueType:'select',
      valueEnum:{
        0: { text: '正常' },
        1: { text: '停用' },
      },
      dataIndex: 'status',
      renderText:(text: string)=>{
        return <span>{text==='0'?'正常':'停用'}</span>
      }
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
      rowKey="id"
      postData={(item) => {
        setLoading(false);
        return item;
      }}
      dataSource={data}
      scroll={{ y: document.documentElement.clientHeight - 380 }}
      search={{defaultCollapsed:true}}
      toolBarRender={()=>[
        <Button
        key="create"
        type="primary"
        onClick={() => {
          // setEditItem({})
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
        let sort = sorter?
          {
            "createTime": "descend"
          }:sorter
          setLoading(true);
          params['PageNo'] = params.current ? params.current :0;
          delete params.current;
          return Users(params);
      }}
      rowSelection={{
        ...rowSelection,
        checkStrictly: true,
        type: 'checkbox',
        selectedRowKeys: selectedRowKeys,
        hideSelectAll: true,
      }}
    />
    </GridContent>

  );
};