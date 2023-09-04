/*
 * @fileTile: 用户管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2023-08-11 15:25:41
 */

import React, { useState, useRef, useEffect } from 'react';
import { Select, Button, Modal, message, Popconfirm } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import {
  Users,
  UsersDelete,
  getInfoByUserId,
  getDictByType,
  getOwnDeptTree,
  forceLogout,
  resetPwd,
} from '@/services/System';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import AddForm from './AddForm';
import moment from 'moment';
import { PAGE_PROPS } from '@/utils/common';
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

export default function UserManage() {
  const ref = useRef<ActionType>();
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  // 显示loading加载
  const [loading, setLoading] = useState(false);
  const [userRoleApi, setUserRoleApi] = useState([]);
  const [rolesApi, setRolesApi] = useState([]);
  const [userTypeList, setUserTypeList] = useState({});

  const [editItem, setEditItem] = useState<EditItem>({
    userId: 0,
    userName: '',
    nickName: '',
    phonenumber: '',
    sex: '',
    createTime: '',
    status: '',
    remark: '',
    password: '',
    email: '',
  }); //编辑数据

  useEffect(() => {
    queryDictByType();
  }, []);
  const queryDictByType = () => {
    getDictByType({ dictType: 'sys_user_type' }).then((res: any) => {
      if (res.code === 200) {
        const data = {};
        for (let i = 0; i < res.data.length; i++) {
          const it = res.data[i];
          data[it.dictValue] = it.dictLabel;
        }
        setUserTypeList(data);
      } else {
        setUserTypeList([]);
      }
    });
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
  };

  // 删除数据
  const handleDelete = (record: any) => {
    UsersDelete({ ids: [record.userId] }).then((res: any) => {
      if (res.code == 200) {
        message.success('删除成功！');
        refreshData();
      } else {
        message.error(res.msg);
      }
    });
  };

  // 删除数据确认
  const handleDeleteConfirm = (record: any) => {
    confirm({
      title: '确认删除吗?',
      icon: <ExclamationCircleOutlined />,
      okText: '是',
      okType: 'danger',
      cancelText: '否',
      onOk() {
        handleDelete(record);
      },
    });
  };
  // 编辑函数的书写,并且监听userId的改变
  const handleEdit = (record: any) => {
    const userId = record.userId;
    const params = { userId };
    getInfoByUserId({ userId: userId }).then((res: any) => {
      if (res.code == 200) {
        setUserRoleApi(res.data['roleIds']);
        setRolesApi(res.data['roles']);
        setAddFormVisible(true);
      } else {
        setUserRoleApi([]);
        setRolesApi([]);
        setAddFormVisible(true);
      }
    });
    setEditItem(record);
  };
  // 强制下线
  const handelForceLogout = (record: any) => {
    const { online } = record;
    forceLogout({ tokenIds: online }).then((res: any) => {
      if (res.code === 200) {
        message.success('强制下线成功');
        refreshData();
      } else {
        message.error(res.msg || '强制下线成功');
      }
    });
  };
  // 重置密码
  const handleResetPassword = (record: any) => {
    confirm({
      title: '确认重置吗?',
      icon: <ExclamationCircleOutlined />,
      okText: '是',
      okType: 'danger',
      cancelText: '否',
      onOk() {
        resetPwd(record)
          .then((res: any) => {
            if (res.code == 200) {
              message.success('重置成功！');
            } else {
              message.error(res.msg || '重置失败！');
            }
          })
          .catch(() => {
            message.error('重置失败！');
          });
      },
    });
  };

  const columns = [
    {
      title: '登录账号',
      align: 'center',
      width: 80,
      ellipsis: true,
      dataIndex: 'userName',
    },
    {
      title: '用户名称',
      align: 'center',
      width: 80,
      ellipsis: true,
      dataIndex: 'nickName',
    },
    {
      title: '手机号',
      width: 100,
      align: 'center',
      ellipsis: true,
      dataIndex: 'phonenumber',
    },
    {
      title: '角色',
      width: 100,
      align: 'center',
      ellipsis: true,
      search: false,
      dataIndex: 'roleName',
    },
    {
      title: '性别',
      align: 'center',
      ellipsis: true,
      width: 50,
      search: false,
      dataIndex: 'sex',
      valueEnum: {
        0: { text: '男' },
        1: { text: '女' },
      },
      renderText: (text: string) => {
        return <span>{text == '1' ? '女' : '男'}</span>;
      },
    },
    // {
    //   title: '邮箱',
    //   ellipsis: true,
    //   search: false,
    //   align: 'center',
    //   width: 100,
    //   dataIndex: 'email',
    // },
    // {
    //   title: '密码',
    //   align: 'center',
    //   search: false,
    //   ellipsis: true,
    //   width: 100,
    //   dataIndex: 'password',
    // },
    {
      title: '创建时间',
      ellipsis: true,
      align: 'center',
      width: 100,
      search: false,
      dataIndex: 'createTime',
      valueType: 'dateTimeRange',
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '部门名称',
      ellipsis: true,
      align: 'center',
      width: 100,
      valueType: 'treeSelect',
      request: async () => {
        let res: any = await getOwnDeptTree();
        if (res?.code === 200) {
          return res.data;
        }
      },
      fieldProps: {
        filterTreeNode: true,
        showSearch: true,
        dropdownMatchSelectWidth: false,
        autoClearSearchValue: true,
        treeNodeFilterProp: 'label',
        fieldNames: {
          label: 'label',
          value: 'id',
          children: 'children',
        },
      },

      dataIndex: 'deptId',
      render: (text: any, record: any) => {
        const deptName = record.dept == null ? '' : record.dept.deptName;
        record.deptName = deptName;
        return <span>{deptName}</span>;
      },
    },
    {
      title: '状态',
      ellipsis: true,
      width: 50,
      valueType: 'select',
      align: 'center',
      valueEnum: {
        0: { text: '正常' },
        1: { text: '停用' },
      },
      dataIndex: 'status',
      renderText: (text: string) => {
        return <span>{text === '0' ? '正常' : '停用'}</span>;
      },
    },
    {
      title: '备注',
      align: 'center',
      ellipsis: true,
      width: 100,
      dataIndex: 'remark',
    },
    {
      title: '用户类型',
      align: 'center',
      ellipsis: true,
      hideInTable: false,
      width: 100,
      dataIndex: 'userType',
      valueType: 'select',
      valueEnum: userTypeList,

      fieldProps: {
        showArrow: false,
        filterTreeNode: true,
        showSearch: true,
        dropdownMatchSelectWidth: false,
        autoClearSearchValue: true,
        mode: 'multiple',
      },
    },
    {
      title: '最后登录时间',
      align: 'center',
      ellipsis: true,
      hideInTable: false,
      width: 100,
      dataIndex: 'beginLoginDate',
      valueType: 'dateTimeRange',
      search: {
        transform: (value: any) => {
          return {
            beginLoginDate: value[0],
            endLoginDate: value[1],
          };
        },
      },
      render: (text: any, record: any) => {
        return (
          <span>
            {record.loginDate ? moment(record.loginDate).format('YYYY-MM-DD HH:mm:ss') : ''}
          </span>
        );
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
        const { online } = record;
        if (record.userName == 'admin') {
          return <div>不可操作</div>;
        } else {
          return (
            <div>
              <Button type="link" onClick={() => handleDeleteConfirm(record)}>
                删除
              </Button>
              <Button
                type="link"
                onClick={() => {
                  handleEdit(record);
                }}
              >
                编辑
              </Button>
              {online ? (
                <Popconfirm
                  placement="top"
                  title="确定强制下线该账号吗"
                  onConfirm={() => {
                    handelForceLogout(record);
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button type="link">强制下线</Button>
                </Popconfirm>
              ) : (
                ''
              )}
              <Button type="link" onClick={() => handleResetPassword(record)}>
                重置密码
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
    rolesApi,
    userTypeList,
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
        toolBarRender={() => [
          <Button
            key="create"
            type="primary"
            onClick={() => {
              handleEdit({ userId: 0 });
            }}
          >
            新增
          </Button>,
        ]}
        search={{
          labelWidth: 110,
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        request={(params) => {
          setLoading(true);
          const { createTime, current, userType } = params;
          delete params.createTime;
          delete params.current;
          delete params.userType;
          const new_params = {
            ...params,
            pageNum: current,
            userId: params.userId ? params.userId.replace(/\s/g, '') : null,
            userName: params.userName ? params.userName.replace(/\s/g, '') : null,
            nickName: params.nickName ? params.nickName.replace(/\s/g, '') : null,
            phonenumber: params.phonenumber ? params.phonenumber.replace(/\s/g, '') : null,
            'params%5BbeginTime%5D': createTime ? createTime[0] : null,
            'params%5BendTime%5D': createTime ? createTime[1] : null,
            userTypes: Array.isArray(userType) ? userType.toString() : null,
          };
          return Users(new_params);
        }}
        pagination={{ ...PAGE_PROPS}}
      />
    </GridContent>
  );
}
