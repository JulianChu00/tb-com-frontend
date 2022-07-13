/*
 * @fileTile: 菜单管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-13 13:40:48
 * @LastEditTime: 2022-07-13 14:11:37
 */

import React, { useEffect, useState, useRef } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { getMapTree } from '@/utils/utils';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Tag, Button, Modal, message } from 'antd';
import AddForm from './AddForm';

const { confirm } = Modal;
interface SystemMenuProp { }
const SystemMenu: React.FC<SystemMenuProp> = () => {
  const [loading, setLoading] = useState(false);
  const [expandKeys, setExpandKeys] = useState<React.Key[]>([]);
  const [addFormVisible, setAddFormVisible] = useState(false);
  const [editItem, setEditItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [parentItem, setParentItem] = useState<any>({});
  const ref = useRef<ActionType>();

  const columns = [
    {
      title: '菜单编码',
      ellipsis: true,
      dataIndex: 'CatalogCode',
    },
    {
      title: '菜单名称',
      ellipsis: true,
      dataIndex: 'CatalogName',
    },
    {
      title: '菜单类型',
      ellipsis: true,
      dataIndex: 'CatalogType',
      valueEnum: {
        P: { text: '页面' },
        B: { text: '按钮' },
      }
    },
    {
      title: '路由',
      ellipsis: true,
      dataIndex: 'CatalogPath',
      search: false,
    },
    {
      title: '组件',
      ellipsis: true,
      dataIndex: 'Component',
    },

    {
      title: '排序',
      ellipsis: true,
      dataIndex: 'Sort',
      search: false,
    },
    {
      title: '操作',
      ellipsis: true,
      dataIndex: 'action',
      search: false,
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
  ]

  // 表格展开行
  const handleExpand = (isExpand: boolean, record: any) => {
    if (isExpand) {
      setExpandKeys([...expandKeys, record.Id]);
    } else {
      let filterData = expandKeys.filter((self) => self !== record.Id);
      setExpandKeys([...filterData]);
    }
  };
  const setRowSelect = (record:any)=>{
    setParentItem(record);
    setEditItem(record)
    setSelectedRowKeys([record.Id]);
  }
  const clearRowSelect = ()=> {
    setEditItem({})
    setSelectedRowKeys([]);
  }
  // 选择
  const rowSelection = {
    onSelect: (record: any, selected: any, selectedRows: any) => {
      setRowSelect(record)
    },
    onChange: (selectedRowKeys: any, selectedRows: any) => {
      if (!selectedRowKeys.length) {
        clearRowSelect()
      }
    },
  };
  // 刷新
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
    setSelectedRowKeys([]);
    setEditItem({})
    setExpandKeys([...expandKeys, ...selectedRowKeys]);
  };


  // 删除
  const handleDelete = (id:string) => {

  }
  // 编辑
  const handleEdit = (id:string) => {
  
    // setAddFormVisible(true);
  };
  // 新增/编辑 弹窗参数
  const addformProps = {
    addFormVisible,
    setAddFormVisible,
    editItem,
    setEditItem,
    refreshData,
    parentItem,
  }
  return (
    <GridContent>
      {addFormVisible && <AddForm {...addformProps} />}
      <ProTable
        columns={columns}
        loading={loading}
        options={false}
        tableAlertRender={false}
        actionRef={ref}
        rowKey="Id"
        postData={(item) => {
          let dataList = Array.isArray(item) ? item.map((org: any) => getMapTree(org, 'CatalogCode')) : [];
          setLoading(false);
          return dataList;
        }}
        search={false}
        scroll={{ y: document.documentElement.clientHeight - 320 }}
        pagination={false}
        onRow={record => {
          return {
            onClick: event => {
              if (selectedRowKeys[0] == record.Id) {
                clearRowSelect()
              } else {
                setRowSelect(record)
              }
            }, // 点击行
          };
        }}
        toolBarRender={() => [
            <Button
              key="create"
              type="primary"
              onClick={() => {
                setEditItem({})
                if (parentItem && parentItem.CatalogType == 'B') {
                  message.error('按钮不可再做子级新增')
                  return
                }
                setAddFormVisible(true)
              }}
            >
              新增
            </Button>,
        
        ]}
        request={(params, sorter) => {
          setLoading(true);
          params.node = 0;
          delete params.current;
          delete params.pageSize;
          // return catalogListApi(params);
        }}
        expandable={{
          childrenColumnName: 'Children',
          expandedRowKeys: expandKeys,
          onExpand: handleExpand,
        }}
        rowSelection={{
          ...rowSelection,
          checkStrictly: true,
          type: 'checkbox',
          selectedRowKeys: selectedRowKeys,
          hideSelectAll: true,
        }}
      />
    </GridContent>

  );
};

export default SystemMenu;

