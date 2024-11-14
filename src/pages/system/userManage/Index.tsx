/*
 * @fileTile: 用户管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2024-11-04 10:56:24
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, Modal, message, Popconfirm, Cascader, Collapse } from 'antd';
import { DownOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import {
  Users,
  UsersDelete,
  getInfoByUserId,
  getDictByType,
  getOwnDeptTree,
  forceLogout,
  resetPwd,
  addSysUserFarmRoleRel,
  roleListApi,
} from '@/services/System';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import AddForm from './AddForm';
import moment from 'moment';
import { PAGE_PROPS } from '@/utils/common';
import { getSecondLevelFarm } from '@/services/Common';
import styles from './index.less';
import { getFullPath } from '@/utils/utils';
const { confirm } = Modal;
const { Panel } = Collapse;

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
  const [rolesData, setRolesData] = useState({});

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
  // 关联猪场确认
  const handleOk = () => {
    if (!farmList?.length) {
      message.error('请选择关联猪场');
      return;
    }
    setConfirmLoading(true);
    const addFarmList = farmList?.map((val: any) => {
      val?.shift();
      const it = val[val.length - 1] || {};
      return { ...it };
    });
    const params = {
      addFarmList,
      userId: curRow?.userId,
      userName: curRow?.userName,
    };
    addSysUserFarmRoleRel(params)
      .then((res) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setIsModalOpen(false);
        message.success('操作成功');
        refreshData();
      })
      .finally(() => setConfirmLoading(false));
  };

  const handleCancel = () => {
    setIsModalOpen(false);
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
  // 获取所有装卸货厂
  const getRoleList = () => {
    roleListApi({
      pageNum: 1,
      pageSize: 999999,
    }).then((res: any) => {
      if (Array.isArray(res.data) && res.data.length) {
        let newData: any = {};
        for (let i = 0; i < res.data.length; i++) {
          newData[res.data[i].roleId] = {
            text: res.data[i].roleName,
          };
        }
        setRolesData(newData);
      } else {
        setRolesData({});
      }
    });
  };
  useEffect(() => {
    queryDictByType();
    getAllFactory();
    getRoleList();
  }, []);
  // 选择卸货场
  const changeFarm = (value: any, option: any) => {
    setFarmList(option);
    setFarmValue(value);
  };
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
      dataIndex: 'roleName',
      key: 'roleIds',
      valueType: 'select',
      valueEnum: rolesData,
      fieldProps: {
        mode: 'multiple',
      },
    },
    {
      title: '关联猪场',
      width: 140,
      align: 'center',
      ellipsis: true,
      dataIndex: 'unitName',
      key: 'farmNameList',
      fieldProps: {
        placeholder: '关键字搜索，多个用英文逗号隔开',
      },
      render: (text, record) => {
        const arr = record.sysUserFarmRels || [];
        return !arr?.length ? (
          text
        ) : (
          <>
            {arr?.length > 2 ? (
              <Collapse
                className="site-collapse-custom-collapse"
                accordion
                ghost
                expandIconPosition="end"
                expandIcon={({ isActive }) => (
                  <DownOutlined
                    className="custom-arrow"
                    style={{ color: '#1890ff' }}
                    rotate={isActive ? 180 : 0}
                  />
                )}
              >
                <Panel
                  header={
                    <div>
                      <div>{arr?.[0]?.farmDesc || ''}</div>
                      <div>{arr?.[1]?.farmDesc || ''}</div>
                    </div>
                  }
                  key="1"
                  className="site-collapse-custom-panel"
                >
                  {arr?.slice(2, arr?.length).map((val: any) => {
                    return (
                      <div key={val} style={{ textAlign: 'center' }}>
                        {val?.farmDesc || ''}
                      </div>
                    );
                  })}
                </Panel>
              </Collapse>
            ) : (
              arr?.map((val: any) => {
                return (
                  <div key={val} style={{ textAlign: 'center' }}>
                    {val?.farmDesc || ''}
                  </div>
                );
              })
            )}
          </>
        );
      },
    },
    // {
    //   title: '性别',
    //   align: 'center',
    //   ellipsis: true,
    //   width: 50,
    //   search: false,
    //   dataIndex: 'sex',
    //   valueEnum: {
    //     0: { text: '男' },
    //     1: { text: '女' },
    //   },
    //   renderText: (text: string) => {
    //     return <span>{text == '1' ? '女' : '男'}</span>;
    //   },
    // },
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
        const { online, roleName } = record;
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
              {roleName?.split(',')?.some((val: any) => val === '猪场内勤') ? (
                <Button type="link" onClick={() => showModal(record)}>
                  关联猪场
                </Button>
              ) : null}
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
      {/* 关联猪场弹窗 */}
      <Modal
        title="关联猪场"
        destroyOnClose={true}
        visible={isModalOpen}
        centered={true}
        confirmLoading={confirmLoading}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <p>请关联【{curRow.nickName}】操作的猪场：</p>
        <Cascader
          style={{ width: '100%' }}
          value={farmValue}
          options={allLevelLoadingFactory}
          onChange={(value, option) => changeFarm(value, option)}
          placeholder="选择或模糊搜索"
          showSearch
          multiple
          maxTagCount={10}
        />
      </Modal>
      <ProTable
        className={styles.wrapBox}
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
          const { createTime, current, userType, roleIds } = params;
          delete params.createTime;
          delete params.current;
          delete params.userType;
          const new_params = {
            ...params,
            pageNum: current,
            roleIds: roleIds ? roleIds.toString() : null,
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
