/*
 * @fileTile: 用户管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2024-09-09 16:32:09
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, Modal, message, Popconfirm } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import {
  Users,
  UsersDelete,
  getInfoByUserId,
  getDictByType,
  forceLogout,
  resetPwd,
} from '@/services/System';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import moment from 'moment';
import { PAGE_PROPS } from '@/utils/common';
import { getOwnRoleRegionList, getSecondLevelFarm } from '@/services/Common';
import { getFullPath } from '@/utils/utils';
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
export default function UserManage() {
  const ref = useRef<ActionType>();
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  // 显示loading加载
  const [loading, setLoading] = useState(false);
  const [userRoleApi, setUserRoleApi] = useState([]);
  const [rolesApi, setRolesApi] = useState([]);
  const [userTypeList, setUserTypeList] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState<any>([]);
  const [farmList, setFarmList] = useState<any>([]);
  const [curRow, setCurRow] = useState({});
  const [farmValue, setFarmValue] = useState([]);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [deptList, setDeptList] = useState([]); //组织&部门列表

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

  const showModal = (row: any) => {
    setCurRow(row);
    setIsModalOpen(true);
    if (!row.sysUserFarmRels?.length) return;
    const values: any = [],
      options: any = [];
    row.sysUserFarmRels.forEach((val: any) => {
      const fullOption = getFullPath(allLevelLoadingFactory, val.farmCode);
      options.push(fullOption);
      values.push(fullOption.map((it: any) => it.value));
    });
    setFarmValue(values);
    setFarmList(options);
  };

  // 获取所有装卸货厂
  const getAllFactory = () => {
    getSecondLevelFarm().then((res: any) => {
      if (res.code === 200) {
        setAllLevelLoadingFactory(res.data);
      } else {
        setAllLevelLoadingFactory([]);
      }
    });
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
  useEffect(() => {
    queryDictByType();
    getAllFactory();
    getUserRegionList();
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
    setEditItem(record);
    setAddFormVisible(true);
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
  // 格式化数据成valueEnum格式
  const formatDept = (deptLists: [][]) => {
    const result = {};
    deptLists.forEach((item: any) => {
      result[item.deptId] = item.deptName;
    });
    return result;
  };
  const columns = [
    {
      title: '序号',
      align: 'center',
      ellipsis: true,
      dataIndex: 'index',
      width: 50,
      search: false,

      render: (text: string, record: any, index: number) => {
        return <div>{index + 1}</div>;
      },
    },
    {
      title: '大区',
      align: 'center',
      ellipsis: true,
      dataIndex: 'deptNo',
      valueType: 'select',
      valueEnum: formatDept(deptList),
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 2,
      },
    },
    {
      title: '部门',
      align: 'center',
      ellipsis: true,
      dataIndex: 'deptNo',
      search: false,
    },
    {
      title: '养户',
      align: 'center',
      ellipsis: true,
      dataIndex: 'roleName',
    },
    {
      title: '用户名称 (登录账号)',
      align: 'center',
      ellipsis: true,
      dataIndex: 'roleName',
      formItemProps: { label: '用户名称' },
    },
    {
      title: '手机号',
      align: 'center',
      ellipsis: true,
      dataIndex: 'roleName',
    },
    {
      title: '类型',
      align: 'center',
      ellipsis: true,
      dataIndex: 'roleName',
    },
    {
      title: '状态',
      align: 'center',
      ellipsis: true,
      valueType: 'select',
      valueEnum: {
        0: { text: '正常' },
        1: { text: '停用' },
      },
      dataIndex: 'roleName',
    },

    {
      title: '创建时间',
      ellipsis: true,
      align: 'center',
      dataIndex: 'createTime',
      search: false,
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '创建日期',
      ellipsis: true,
      align: 'center',
      dataIndex: 'createTime',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
      align: 'center',
      width: 200,
      search: false,
      render: (text: string, record: any) => {
        return (
          <div>
            {/* <Button type="link" onClick={() => handleDeleteConfirm(record)}>
              停用
            </Button> */}
            <Button
              type="link"
              onClick={() => {
                handleEdit(record);
              }}
            >
              编辑
            </Button>
            {/* <Popconfirm
              placement="top"
              title="确定删除该账号吗"
              onConfirm={() => {
                handelForceLogout(record);
              }}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link">删除</Button>
            </Popconfirm> */}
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
        scroll={{ x: 1200 }}
        rowKey="userId"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        // toolBarRender={() => [
        //   <Button
        //     key="create"
        //     type="primary"
        //     onClick={() => {
        //       handleEdit({ userId: 0 });
        //     }}
        //   >
        //     新增
        //   </Button>,
        // ]}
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
        pagination={{ ...PAGE_PROPS }}
      />
    </GridContent>
  );
}
