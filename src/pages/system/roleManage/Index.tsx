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
import OrganizationTreeSelect from '@/components/organization/OrganizationTreeSelect';
const { confirm } = Modal;

const data=[{
  CustomerCode: '124',//序号
  CustomerName: '124',//账号
  dept: '流程部',
  createTime: '2011-2-3',
  ContactPerson: '张三',//姓名
  ContactPhone: '123436',//手机
  sex: '0',
  id: '1',
},
{
  CustomerCode: '124',//序号
  CustomerName: '124',//账号
  dept: '流程部',
  createTime: '2011-2-3',
  ContactPerson: '张三',//姓名
  ContactPhone: '123436',//手机
  sex: '0',
  id: '2',
},
{
  CustomerCode: '124',//序号
  CustomerName: '124',//账号
  dept: '流程部',
  createTime: '2011-2-3',
  ContactPerson: '张三',//姓名
  ContactPhone: '123436',//手机
  sex: '0',
  id: '3',
}]
interface EditItem {
  CustomerCode: string;//序号
  CustomerName: string;//账号
  dept: string;
  createTime: string;
  ContactPerson: string;//姓名
  ContactPhone: string;//手机
  sex: string;
  id: string;
  // Area: Array<string>;
}

export default function RoleManage( ) {
  const columns = [
    {
      title:'序号',
      ellipsis: true,
      dataIndex: 'CustomerCode',
      width: 200,
      search:false
    },
    {
      title:'账号',
      width: 200,
      ellipsis: true,
      dataIndex: 'CustomerName',
    },
    {
      title:'姓名',
      width: 100,
      search: false,
      ellipsis: true,
      dataIndex: 'ContactPerson',
    },
    {
      title:'手机',
      width: 100,
      search: false,
      ellipsis: true,
      dataIndex: 'ContactPhone',
    },
    {
      title:'性别',
      search: false,
      ellipsis: true,
      width: 150,
      dataIndex: 'sex',
    },
    {
      title:'部门',
      search: true,
      ellipsis: true,
      width: 200,
      dataIndex: 'dept',
      // renderFormItem:()=>{
      //   return <OrganizationTreeSelect 
      //   onChange={(val: []) => {
      //     console.log(val,'选择的组织')
      //   }} />;
      // }
    },
    {
      title: '创建时间',
      search: false,
      ellipsis: true,
      width: 100,
      dataIndex: 'createTime',
    }
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [selectItem, setSelectItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [queryParams, setQueryParams] = useCallbackState({
    PageNo: 1,
    PageSize: 30,
    SearchValue: '',
    Sort: {
      Name: 'createTime',
      Direction: 'desc',
    },
    ContactPerson: 'desc',
  });
  const [editItem, setEditItem] = useState<EditItem>({
    CustomerCode: '',
    CustomerName: '',
    dept: '',
    createTime: '',
    ContactPerson: '',
    ContactPhone: '',
    sex: '',
    id: '',
    // Area: [],
  }); //编辑数据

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
   // 刷新列表
   const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
    setSelectItem({})
    setSelectedRowKeys([]);
  };
  // 删除数据
  const handleDelete = () => {
    const id=selectItem.id
    delRoleApi({ id:id }).then((res) => {
      message.success('删除成功！');
      refreshData();
    });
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
      dataSource={data}
      loading={loading}
      actionRef={ref}
      options={false}
      tableAlertRender={false}
      rowKey="id"
      postData={(item) => {
        setLoading(false);
        return item;
      }}
      scroll={{ y: document.documentElement.clientHeight - 380 }}
      rowSelection={{
        ...rowSelection,
        checkStrictly: true,
        type: 'checkbox',
        selectedRowKeys: selectedRowKeys,
        hideSelectAll: true,
      }}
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
        if(params.CustomerCode){
          params.Code=params.CustomerCode
        }
        if(params.CustomerName){
          params.Name=params.CustomerName
        }
        params['PageNo'] = params.current ? params.current : 0;
        delete params.current;
        delete params.CustomerCode;
        delete params.CustomerName;
        return roleListApi(params)
  
      }}
    />
  </GridContent>
  );
}
