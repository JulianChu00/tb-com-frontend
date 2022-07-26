/*
 * @fileTile: 用户管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2022-07-14 16:27:24
 */


import React, { useState, useRef,useEffect } from 'react';
import { Select, Button, Modal, message,Tag } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Users, UsersDelete,getInfoByUserId } from '@/services/System';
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
  const [userRoleApi,setUserRoleApi]=useState([])
  const [rolesApi,setRolesApi]=useState([])
  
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
  // 编辑函数的书写,并且监听userId的改变
  const handleEdit = (record: any) => {
    const userId = record.userId;
    const params = { userId };
    getInfoByUserId({ userId: userId }).then((res: any) => {
      if (res.code == 200) {
        setUserRoleApi(res.data['roleIds'])
        setRolesApi(res.data['roles'])
        setAddFormVisible(true);
      } else {
        setUserRoleApi([])
        setRolesApi([])
        setAddFormVisible(true);
      }
      })
      setEditItem(record);
  };

  const columns = [
    {
      title:'用户编号',
      ellipsis: true,
      dataIndex: 'userId',
      width: 50,
      align: 'center',
    },
    {
      title:'登录账号',
      align: 'center',
      width: 80,
      ellipsis: true,
      dataIndex: 'userName',
    },
    {
      title:'用户名称',
      align: 'center',
      width: 80,
      ellipsis: true,
      dataIndex: 'nickName',
    },
    {
      title:'手机号',
      width: 100,
      align: 'center',
      ellipsis: true,
      dataIndex: 'phonenumber',
    },
    {
      title:'性别',
      align: 'center',
      ellipsis: true,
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
      width: 100,
      dataIndex: 'password',
    },
    {
      title: '创建时间',
      ellipsis: true,
      align: 'center',
      width: 100,
      search: false,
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
      search: false,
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
        if(record.userName=='admin'){ return <div>不可操作</div>}
        else{  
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
        }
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
    userRoleApi,
    rolesApi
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
      search={{
        defaultCollapsed: false, //默认是否关闭 false:默认展开
      }}
      request={(params) => {
        setLoading(true);
        const {createTime,current}=params
        delete params.createTime
        delete params.current
        const new_params={
          ...params,
          pageNum: current,
          userId: params.userId ? params.userId.replace(/\s/g, "") : null,
          userName: params.userName ? params.userName.replace(/\s/g, "") : null,
          nickName: params.nickName ? params.nickName.replace(/\s/g, ""): null,
          phonenumber: params.phonenumber ? params.phonenumber.replace(/\s/g, ""): null,
          'params%5BbeginTime%5D':createTime?createTime[0]:null,
          'params%5BendTime%5D':createTime?createTime[1]:null,
        }
        return Users(new_params)
      }}
      pagination={{pageSize: 10}}
    />
    </GridContent>

  );
};