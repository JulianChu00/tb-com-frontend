/*
 * @fileTile: 用户管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2024-09-10 16:36:23
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button } from 'antd';
import { getFarmerCustodianList } from '@/services/System';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { PAGE_PROPS } from '@/utils/common';
import { getAllLevelLoadingFactory, getOwnRoleRegionList } from '@/services/Common';
import AddForm from './AddForm';
const typeList = [
  {
    value: 1,
    label: '养户',
  },
  {
    value: 2,
    label: '技术员',
  },
];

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

  const [deptList, setDeptList] = useState([]); //组织&部门列表

  const [editItem, setEditItem] = useState({}); //编辑数据
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据

  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        const data = res.data.map((it) => {
          return {
            ...it,
            value: it.deptId,
            label: it.deptName,
          };
        });
        setDeptList(data);
      }
    });
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      if (res.code === 200) {
        setAllLevelLoadingFactory(res.data);
      } else {
        setAllLevelLoadingFactory([]);
      }
    });
  };
  useEffect(() => {
    getUserRegionList();
    getAllFactory();
  }, []);

  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
  };

  // 编辑函数的书写,并且监听userId的改变
  const handleEdit = (record: any) => {
    setEditItem(record);
    setAddFormVisible(true);
  };
  // 强制下线

  // 格式化数据成valueEnum格式
  const formatDept = (deptLists: [][]) => {
    const result = {};
    deptLists.forEach((item: any) => {
      result[item.value] = item.label;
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
      dataIndex: 'regionName',
      key: 'regionIdList',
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
      dataIndex: 'deptName',
    },
    {
      title: '养户',
      align: 'center',
      ellipsis: true,
      dataIndex: 'childDeptName',
    },
    {
      title: '用户名称 ',
      align: 'center',
      ellipsis: true,
      dataIndex: 'farmer',
    },
    {
      title: '手机号',
      align: 'center',
      ellipsis: true,
      dataIndex: 'farmerPhone',
    },
    {
      title: '类型',
      align: 'center',
      ellipsis: true,
      dataIndex: 'type',
      key: 'typeList',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 2,
      },
      valueEnum: formatDept(typeList),
      render: (text: any, record: any) => {
        const { type } = record;
        const typeMap = formatDept(typeList);
        return <span>{typeMap[type]}</span>;
      },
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
      dataIndex: 'status',
      render: (text: any, record: any) => {
        const { state } = record;
        const stateMap = {
          0: '正常',
          1: '停用',
        };
        return <span>{stateMap[state]}</span>;
      },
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
            {record.type ? (
              <Button
                type="link"
                onClick={() => {
                  handleEdit(record);
                }}
              >
                {record.type == 1 ? '关联技术员' : '关联养户'}
              </Button>
            ) : (
              ''
            )}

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
    deptList,
    typeList,
    allLevelLoadingFactory,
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
          const { current, createTime, ...rest } = params;

          const new_params = {
            ...rest,
            pageNum: current,
            startTime: createTime ? createTime[0] : '',
            endTime: createTime ? createTime[0] : '',
          };
          return getFarmerCustodianList(new_params);
        }}
        pagination={{ ...PAGE_PROPS }}
      />
    </GridContent>
  );
}
