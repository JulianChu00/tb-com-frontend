/*
 * @fileTile: 角色管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2023-08-11 15:26:01
 */


import React, { useState, useRef } from 'react';
import { useCallbackState} from '@/utils/utils';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Modal,Button,  message} from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { roleListApi, delRoleApi,getRoleMenuTreeSelectList } from '@/services/System';
import AddForm from './AddForm';
import { PAGE_PROPS } from '@/utils/common';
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
      search: false,
      width: 50,
    },
    {
      title:'角色编号',
      width: 50,
      ellipsis: true,
      dataIndex: 'roleId',
      align: 'center',
    },
    {
      title:'角色名称',
      width: 100,
      ellipsis: true,
      dataIndex: 'roleName',
      align: 'center',
    },
    {
      title:'创建时间',
      width: 150,
      ellipsis: true,
      search: false,
      align: 'center',
      dataIndex: 'createTime',
      valueType:'dateTimeRange',
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>
      }
    },
    {
      title:'状态',
      ellipsis: true,
      width: 50,
      dataIndex: 'status',
      align: 'center',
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
      search: false,
      ellipsis: true,
      dataIndex: 'remark',
      align: 'center',
    },
    {
      title: '操作',
      width: 100,
      dataIndex: 'action',
      fixed: 'right',
      align: 'center',
      search: false,
      render: (text: string, record: any) => {
        if(record.roleId==1){ return <div>不可操作</div>}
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

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [roleMenuApi,setRoleMenuApi]=useState([])
  const [editItem, setEditItem] = useState<EditItem>({
    roleSort: '',
    roleId: '',
    createTime: '',
    roleName: '',
    status: '',
    remark:'',
  }); //编辑数据
   // 刷新列表
   const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
  };
  // 删除数据
  const handleDelete = (record: any) => {
      delRoleApi({ ids: [record.roleId] }).then((res: any) => {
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
    if(record.remark=='超级管理员'){message.error('不允许操作超级管理员！');}
    else{
      const roleId = record.roleId;
      const params = { roleId };
      getRoleMenuTreeSelectList({ roleId: roleId }).then((res: any) => {
        if (res.code == 200) {
          setRoleMenuApi(res.checkedKeys)
          setAddFormVisible(true);
        } else {
          setRoleMenuApi([])
          setAddFormVisible(true);
        }
        })
        setEditItem(record);
    }
  };
  // 新增/编辑弹窗参数
  const addformProps = {
    addFormVisible,
    editItem,
    setEditItem,
    setAddFormVisible,
    refreshData,
    roleMenuApi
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
      search={{
        defaultCollapsed: false, //默认是否关闭 false:默认展开
      }}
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
      </Button>
      ]}
      pagination={{...PAGE_PROPS}}
      request={(params) => {
        setLoading(true);
        const {createTime,current}=params
        delete params.createTime
        delete params.current
        const new_params={
          ...params,
          pageNum: current,
          roleSort: params.roleSort? params.roleSort.replace(/\s/g, ""): null,
          roleId: params.roleId ? params.roleId.replace(/\s/g, ""): null,
          roleName: params.roleName ? params.roleName.replace(/\s/g, ""): null,
          'params%5BbeginTime%5D':createTime?createTime[0]:null,
          'params%5BendTime%5D':createTime?createTime[1]:null,
        }
        return roleListApi(new_params)
      }}
    />
  </GridContent>
  );
}
