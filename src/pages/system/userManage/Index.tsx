/*
 * @fileTile: 用户管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2022-07-14 16:27:24
 */


import React, { useState, useRef } from 'react';
import { Modal,Button,  message,Popconfirm } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import AddForm from './AddForm';
import {systemUserList} from '@/services/System'
import OrganizationTreeSelect from '@/components/organization/OrganizationTreeSelect'
interface EditItem {
  CustomerCode: string;
  CustomerName: string;
  Relation: string;
  Email: string;
  Note: string;
  Address: string;
  ContactPerson: string;
  ContactPhone: string;
  OfficePhone: string;
  Id: string;
  Area: Array<string>;
}

export default function UserManage(props: any) {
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
      dataIndex: 'phonenumber',
    },
    {
      title:'性别',
      search: false,
      ellipsis: true,
      width: 150,
      dataIndex: 'sex',
      renderText:(text:string)=>{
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
      renderText:(text:any)=>{
        return <span>{text?.deptName}</span>
      }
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
      renderText:(text:string)=>{
        return <span>{text==='0'?'正常':'停用'}</span>
      }
      
    },

    {
      title: '操作',
      width: 200,
      dataIndex: 'actionMan',
      key: 'action',
      fixed: 'right',
      search:false,
      render: (text: string, record: any) => {
        return (
          <div>
            <Button
              type="link"
              onClick={() => {
                handleEdit(record.Id);
              }}
            >
              编辑
            </Button>
            <Popconfirm
              title="确定删除吗？"
              okText="确定"
              cancelText="取消"
              onConfirm={() => {
                handleDelete(record.Id);
              }}
            >
              <Button danger type="link">
                删除
              </Button>
            </Popconfirm>
          </div>
        );
      },
    },
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [selectItem, setSelectItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);


  const [editItem, setEditItem] = useState<EditItem>({
    CustomerCode: '',
    CustomerName: '',
    Relation: '',
    Email: '',
    Note: '',
    Address: '',
    ContactPerson: '',
    ContactPhone: '',
    OfficePhone: '',
    Id: '',
    Area: [],
  }); //编辑数据

  // 点击编辑
  const handleEdit = (Id:string) => {
  
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
    setSelectItem({})
    setSelectedRowKeys([]);
  };


  // 删除数据
  const handleDelete = (Id:string) => {
   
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
    <AddForm {...addformProps} />
    <ProTable
      columns={columns}
      loading={loading}
      actionRef={ref}
      options={false}
      tableAlertRender={false}
      rowKey="Id"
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
              setAddFormVisible(true);
            }}
          >
            新增
          </Button>
        
      ]}
      request={(params, sorter) => {
        setLoading(true);
        params['pageNum'] = params.current ? params.current : 0;
        delete params.current;
        return systemUserList(params)
  
      }}
    >
    </ProTable>
  </GridContent>
  );
}
