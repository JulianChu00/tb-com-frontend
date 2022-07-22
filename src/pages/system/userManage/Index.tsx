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
import moment from 'moment';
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
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
  };

  // 删除数据
  const handleDelete = (record: any) => {
    UsersDelete({ ids: [record.userId] }).then((res: any) => {
      if(res.code==200){
        message.success('删除成功！');
        refreshData();
      }
      else{
        message.error(res.msg)
      }
    });
  };
  
  // 删除数据确认
  const handleDeleteConfirm=(record: any)=>{
    confirm({
      title:'确认删除吗?',
      icon: <ExclamationCircleOutlined />,
      okText: '是',
      okType: 'danger',
      cancelText: '否',
      onOk() {
        handleDelete(record);
      },
    })

  }
  // 编辑函数的书写,并且监听userid的改变
  const handleEdit = (record: any) => {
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
      title:'登录账号',
      align: 'center',
      width: 80,
      ellipsis: true,
      sorter:true,
      dataIndex: 'userName',
    },
    {
      title:'用户名称',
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
      search:false,
      dataIndex: 'sex',
      valueEnum:{
        0: { text: '男' },
        1: { text: '女' },
      },
      renderText:(text: string)=>{
        return <span>{text=='1'?'女':'男'}</span>
      }
    },
    {
      title:'邮箱',
      ellipsis: true,
      sorter:true,
      search:false,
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
      valueType:'dateTimeRange',
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>
      }
    },
    {
      title: '部门名称',
      ellipsis: true,
      align: 'center',
      sorter:true,
      width: 100,
      dataIndex: 'deptName',
      render: (text: any, record: any) => {
        const deptName=record.dept==null?'':record.dept.deptName
        record.deptName=deptName
        return <span>{deptName}</span>
      }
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
    {
      title: '操作',
      width: 100,
      dataIndex: 'action',
      fixed: 'right',
      align: 'center',
      search: false,
      render: (text: string, record: any) => {
          return (
              <div>
                  <Button type="link" 
                  onClick={()=>handleDeleteConfirm(record)}
                >
                删除
                </Button>
                <Button type="link"
                  onClick={() => {
                    handleEdit(record);
                  }}>编辑
              </Button>
              </div>
          );
      },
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
      ]}
      request={(params) => {
        setLoading(true);
        const {createTime,current}=params
        delete params.createTime
        delete params.current
        const new_params={
          ...params,
          // beginTime: createTime?createTime[0]:'',
          // endTime: createTime?createTime[1]:'',
          pageNum: current,
          userId: params.userId ? params.userId.replace(/\s/g, "") : 0,
          userName: params.userName ? params.userName.replace(/\s/g, "") : '',
          nickName: params.nickName ? params.nickName.replace(/\s/g, ""): '',
          phonenumber: params.phonenumber ? params.phonenumber.replace(/\s/g, ""): '',
          'params%5BbeginTime%5D':createTime?createTime[0]:'',
          'params%5BendTime%5D':createTime?createTime[1]:'',
        }
        return Users(new_params)
      }}
      pagination={{pageSize: 10}}
    />
    </GridContent>

  );
};