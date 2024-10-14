/*
 * @fileTile: 用户管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2024-10-10 11:37:50
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Modal, Popconfirm, Select, Space, Tag, DatePicker } from 'antd';
import {
  getFarmerCustodianList,
  updateSigner,
  stateChange,
  deleteSigner,
  refreshOrderReceiver,
} from '@/services/System';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { PAGE_PROPS } from '@/utils/common';
import { getAllLevelLoadingFactory, getOwnRoleRegionList } from '@/services/Common';
import AddForm from './AddForm';
import moment from 'moment';
import { ProFormInstance } from '@ant-design/pro-form';
import { exportData } from '@/utils/utils';
const { RangePicker } = DatePicker;
const typeList = [
  {
    value: 1,
    label: '养户/猪场负责人',
  },
  {
    value: 2,
    label: '技术员',
  },
];

const { Option } = Select;
const actionBtnStyle = {
  color: '#2586FF',
  cursor: 'pointer',
};
const deleteBtnStyle = {
  color: '#FF0000',
  cursor: 'pointer',
};

export default function UserManage() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单

  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [isModalOpen, setIsModalOpen] = useState(false); //关联
  // 显示loading加载
  const [loading, setLoading] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading

  const [deptList, setDeptList] = useState([]); //组织&部门列表
  const [relevanceList, setRelevanceList] = useState([]); //关联下拉列表

  const [editItem, setEditItem] = useState({}); //编辑数据
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [refreshVisible, setRefreshVisible] = useState(false);
  // moment获取前三天

  const [refreshDate, setRefreshDate] = useState([
    moment().subtract(3, 'days'),
    moment().add(3, 'days'),
  ]);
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
    setEditItem({
      ...record,
      specialFlag: record.specialFlag ? true : false,
    });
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
  // 关联 技术员/养户
  const handleRelevance = (record: any) => {
    setEditItem(record);
    getFarmerCustodianList({
      pageNum: 1,
      pageSize: 9999,
      type: record.type == 1 ? 2 : 1,
      regionIdList: [record.regionId],
    }).then((res: any) => {
      setRelevanceList(res.data);
      setIsModalOpen(true);
    });
  };
  // 删除
  const handleDelete = (record: any) => {
    deleteSigner({
      id: record.id,
      type: record.type,
      regionId: record.regionId,
    }).then((res: any) => {
      if (res.code === 200) {
        message.success('操作成功');
        refreshData();
      } else {
        message.error(res.msg);
      }
    });
  };
  // 确定关联
  const handleOk = () => {
    if (!editItem.relIdList || !editItem.relIdList.length) {
      message.warn(`请选择关联${editItem.type == 1 ? '技术员' : '养户'}`);
      return;
    }
    setConfirmLoading(true);
    updateSigner({ ...editItem }).then((res: any) => {
      if (res.code === 200) {
        message.success('操作成功');
        refreshData();
        handleCancel();
        setConfirmLoading(false);
      } else {
        message.error(res.msg || '关联失败');
        setConfirmLoading(false);
      }
    });
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };
  const handleSelectUser = (val: any) => {
    setEditItem({
      ...editItem,
      relIdList: val,
    });
  };
  // 启用 停用
  const handleChangeState = (record: any) => {
    stateChange({
      id: record.id,
      state: record.state == 0 ? 1 : 0,
    }).then((res: any) => {
      if (res.code === 200) {
        message.success('操作成功');
        refreshData();
      } else {
        message.error(res.msg);
      }
    });
  };
  // 刷新签收人信息
  const handleRefresh = () => {
    const formParams = formRef?.current?.getFieldsValue();
    const { deptName } = formParams;
    if (!deptName) {
      message.warn('请输入部门');
      return;
    }
    setRefreshVisible(true);
  };
  const handleChangeDate = (dates: any, dateString: any) => {
    setRefreshDate(dates);
  };

  const handleConfirm = () => {
    const formParams = formRef?.current?.getFieldsValue();
    const { createTime, ...rest } = formParams;
    setConfirmLoading(true);

    refreshOrderReceiver({
      ...rest,
      pageNum: 1,
      pageSize: 99999,
      startTime: createTime ? moment(createTime[0]).format('YYYY-MM-DD') : '',
      endTime: createTime ? moment(createTime[1]).format('YYYY-MM-DD') : '',
      startOrderTime: moment(refreshDate[0]).format('YYYY-MM-DD 00:00:00'),
      endOrderTime: moment(refreshDate[1]).format('YYYY-MM-DD 23:59:59'),
    }).then((res: any) => {
      if (res.code === 200) {
        setRefreshVisible(false);
        refreshData();
        setConfirmLoading(false);
      } else {
        message.error(res.msg || '刷新失败');
        setConfirmLoading(false);
      }
    });
  };
  const handleExport = () => {
    const formParams = formRef?.current?.getFieldsValue();
    const { createTime, ...rest } = formParams;
    setExportLoading(true);
    const params = {
      ...rest,
      pageNum: 1,
      pageSize: 99999,
      startTime: createTime ? moment(createTime[0]).format('YYYY-MM-DD') : '',
      endTime: createTime ? moment(createTime[1]).format('YYYY-MM-DD') : '',
    };
    exportData(
      '/system/farmer/exportFarmerCustodianList',
      { ...params },
      setExportLoading,
      `签收人数据.xlsx`,
      'post',
    );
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
      title: '是否特殊养户',
      ellipsis: true,
      align: 'center',
      dataIndex: 'specialFlag',
      key: 'specialFlag',
      valueType: 'select',
      valueEnum: {
        1: { text: '是' },
        0: { text: '否' },
      },
      render: (text: any, record: any) => {
        // specialFlag 0 否   1 是
        return record.specialFlag ? <Tag color="#108ee9">是</Tag> : <Tag>否</Tag>;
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
      width: 250,
      search: false,
      render: (text: string, record: any) => {
        // 0:正常  1：停用
        return (
          <Space>
            <Popconfirm
              placement="top"
              title={`确定${record.state == 0 ? '停用' : '启用'}该账号吗`}
              onConfirm={() => {
                handleChangeState(record);
              }}
              okText="确定"
              cancelText="取消"
            >
              <div style={actionBtnStyle}>{record.state == 0 ? '停用' : '启用'}</div>
            </Popconfirm>
            <div
              onClick={() => {
                handleEdit(record);
              }}
              style={actionBtnStyle}
            >
              编辑
            </div>
            {record.type ? (
              <div
                onClick={() => {
                  handleRelevance(record);
                }}
                style={actionBtnStyle}
              >
                {record.type == 1 ? '关联技术员' : '关联养户'}
              </div>
            ) : (
              ''
            )}
            <Popconfirm
              placement="top"
              title="确定删除该账号吗"
              onConfirm={() => {
                handleDelete(record);
              }}
              okText="确定"
              cancelText="取消"
            >
              <div style={deleteBtnStyle}>删除</div>
            </Popconfirm>
          </Space>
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
      <Modal
        title={editItem.type == 1 ? '关联技术员' : '关联养户'}
        destroyOnClose={true}
        open={isModalOpen}
        centered={true}
        confirmLoading={confirmLoading}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <p>
          请关联【{editItem.farmer}】的{editItem.type == 1 ? '技术员' : '养户'}：
        </p>
        <Select
          value={editItem.relIdList}
          onChange={handleSelectUser}
          mode="multiple"
          style={{ width: 300 }}
          showSearch
          filterOption={(input, option) => {
            const farmer =
              Array.isArray(option.children) && option.children.length ? option.children[0] : '';
            return farmer.toLowerCase().includes(input.toLowerCase());
          }}
        >
          {relevanceList.map((it: any) => {
            return (
              <Option key={it.id} value={it.id}>
                {it.farmer}-{it.farmerPhone}({it.regionName})
              </Option>
            );
          })}
        </Select>
      </Modal>

      <Modal
        title="操作提示"
        open={refreshVisible}
        onOk={handleConfirm}
        confirmLoading={confirmLoading}
        onCancel={() => {
          setRefreshVisible(false);
        }}
      >
        <p>刷新签收人信息到对应的订单和运输单中的收货人信息</p>
        <p style={{ color: 'red' }}>
          *适用：饲料计划推送的收货人信息不是最新的，此处维护后对应的订单和运单中的信息还是原始信息
        </p>
        <RangePicker value={refreshDate} onChange={handleChangeDate} allowClear={false} />
      </Modal>

      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        rowKey="userId"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        headerTitle={
          <Space>
            <Button key="refresh" type="primary" onClick={handleRefresh}>
              刷新签收人信息
            </Button>
            <span style={{ color: 'red' }}>*请选择养殖单元查询后进行刷新</span>
          </Space>
        }
        toolBarRender={() => [
          <Button
            key="export"
            onClick={handleExport}
            disabled={exportLoading}
            loading={exportLoading}
          >
            导出
          </Button>,
          <Button
            key="create"
            type="primary"
            onClick={() => {
              setEditItem({ state: 0 });
              setAddFormVisible(true);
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
          const { current, createTime, ...rest } = params;

          const new_params = {
            ...rest,
            pageNum: current,
            startTime: createTime ? createTime[0] : '',
            endTime: createTime ? createTime[1] : '',
          };
          return getFarmerCustodianList(new_params);
        }}
        pagination={{ ...PAGE_PROPS }}
      />
    </GridContent>
  );
}
