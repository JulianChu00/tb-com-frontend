/*
 * @fileTile: 角色管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2023-08-11 15:26:48
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, Modal, message } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { breedingRegionList, syncBreedingRegion } from '@/services/System';
import moment from 'moment';
import AddForm from './AddForm';
import { PAGE_PROPS } from '@/utils/common';
const { confirm } = Modal;

export default function RoleManage() {
  const columns = [
    {
      title: '参数ID',
      width: 50,
      ellipsis: true,
      dataIndex: 'id',
      search: false,
    },
    {
      title: '参数名称',
      width: 100,
      ellipsis: true,
      dataIndex: 'paramName',
    },
    {
      title: '参数值',
      width: 150,
      ellipsis: true,
      search: false,
      dataIndex: 'paramValue',
    },
    {
      title: '来源系统',
      ellipsis: true,
      width: 50,
      dataIndex: 'dataSource',
      valueEnum: {
        all: { text: '全部' },
        养殖系统: { text: '养殖系统' },
        饲料系统: { text: '饲料系统' },
        其他系统: { text: '其他系统' },
      },
    },
    {
      title: '关联大区',
      width: 100,
      search: false,
      ellipsis: true,
      dataIndex: 'relRegionName',
    },
    // {
    //   title: '关联人员',
    //   width: 100,
    //   search: false,
    //   ellipsis: true,
    //   dataIndex: 'relPersonName',
    // },
    {
      title: '创建时间',
      width: 100,
      ellipsis: true,
      dataIndex: 'createTime',
      valueType: 'dateRange',
      // initialValue: [moment().startOf('month'), moment(new Date())],
      render: (text: any, record: any) => {
        return <span>{record.createTime}</span>;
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
        return (
          <Button
            type="link"
            onClick={() => {
              handleEdit(record);
            }}
          >
            关联大区
          </Button>
        );
      },
    },
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [editItem, setEditItem] = useState({}); //编辑数据
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数
  };

  // 编辑函数的书写,并且监听userid的改变
  const handleEdit = (record: any) => {
    setEditItem(record);
    setAddFormVisible(true);
  };
  // 批量更新确认框
  const handleShowConfirm = () => {
    confirm({
      title: '批量更新',
      icon: <ExclamationCircleOutlined />,
      content: '请确认是否更新参数，从源系统中重新获取，当前数据将被刷新或删除，请确认！！！',
      onOk() {
        syncBreedingRegion().then((res: any) => {
          if (res.code === 200) {
            if (res.data > 0) {
              showResult();
            }
          } else {
            message.error(res.msg || '批量更新失败');
          }
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  // 展示批量更新结果
  const showResult = () => {
    confirm({
      title: '数据更新完成',
      icon: <ExclamationCircleOutlined />,
      content: '大区数据发生变化，请在对应大区后点击操作重新配置管理大区和人员！！！',
      onOk() {},
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const addFormProps = {
    addFormVisible,
    setAddFormVisible,
    refreshData,
    setEditItem,
    editItem,
  };
  return (
    <GridContent>
      {addFormVisible ? <AddForm {...addFormProps} /> : ''}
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
        headerTitle={
          <Button key="create" onClick={handleShowConfirm}>
            批量更新
          </Button>
        }
        pagination={{ ...PAGE_PROPS, }}
        request={(params) => {
          setLoading(true);
          const { createTime, current, dataSource,pageSize, paramName } = params;
          const new_params = {
            pageNum: current,
            pageSize,
            paramName,
            startTime: createTime && createTime[0],
            endTime: createTime && createTime[1],
            dataSource: dataSource === 'all' ? '' : dataSource,
          };
          return breedingRegionList(new_params);
        }}
      />
    </GridContent>
  );
}
