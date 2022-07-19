/*
 * @fileTile: 菜单管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-13 13:40:48
 * @LastEditTime: 2022-07-13 14:11:37
 */

import React, {useState, useRef } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { getMapTree} from '@/utils/utils';
import {catalogListApi, delCatalogApi} from '@/services/System';
import {Button, Modal, message } from 'antd';
import AddForm from './AddForm';

const { confirm } = Modal;
interface SystemMenuProp { }
const SystemMenu: React.FC<SystemMenuProp> = () => {
  const [loading, setLoading] = useState(false);
  const [expandKeys, setExpandKeys] = useState<React.Key[]>([]);//表格展开节点
  const [addFormVisible, setAddFormVisible] = useState(false);
  const [editItem, setEditItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [parentItem, setParentItem] = useState<any>({});
  const ref = useRef<ActionType>();
  // 刷新列表
const refreshData = () => {
  ref?.current?.reload(); // 刷新表格数据
    setSelectedRowKeys([]);
    setEditItem({})
    setExpandKeys([...expandKeys, ...selectedRowKeys]);
};
  const handleDelete = ()=>{
    const {id} = editItem;
    if (!id) {
      message.error('请先选择一个系统菜单');
    }else if(editItem.children){
      message.error('子节点不为空，不能删除！');
    }else{
      delCatalogApi({ id }).then(() => {
        message.success('删除成功！');
        refreshData();
      });
    }
  }

  // 删除确认弹窗
const showDeleteConfirm = () => {
  const id = editItem.id;
  if (!id) {
      message.error('请先选择一个菜单');
      return;
  }
  confirm({
      title: '确定删除这个菜单吗',
      icon: <ExclamationCircleOutlined />,
      okText: '是',
      okType: 'danger',
      cancelText: '否',
      onOk() {
          handleDelete();
      },
  });
};
// 编辑
const handleEdit = () => {
  if (!editItem.id) {
    message.error('请先选择一个系统菜单');
    return
  }
  setAddFormVisible(true);
};

  const columns = [
    {
      title: '菜单编码',
      ellipsis: true,
      dataIndex: 'id',
    },
    {
      title: '菜单名称',
      ellipsis: true,
      dataIndex: 'title',
    },
    {
      title: '菜单类型',
      ellipsis: true,
      dataIndex: 'menuType',
      search: false,
      valueEnum: {
        M: { text: '目录' },
        C: { text: '菜单' },
      },
      renderText: (text: string,record: any) => {
        if(record.menuType=='C'){
          return <span >菜单</span>;
        }
        else{
          return <span>目录</span>;
        }
      }
    },
    {
      title: '路由',
      ellipsis: true,
      dataIndex: 'path',
      search: false,
    },
    {
      title: '组件',
      ellipsis: true,
      dataIndex: 'component',      
      search: false,
    },
    {
      title: '排序',
      ellipsis: true,
      dataIndex: 'orderNum',
      search: false,
    },
    // {
    //   title: '操作',
    //   ellipsis: true,
    //   dataIndex: 'action',
    //   search: false,
    //   render: (text: string, record: any) => {
    //     return (
    //       <div>
    //         <Button
    //           type="link"
    //           onClick={() => {
    //             handleEdit();
    //           }}
    //         >
    //           编辑
    //         </Button>
    //         <Button danger type="link" onClick={()=>{showDeleteConfirm()}}>
    //           删除
    //         </Button>
    //       </div>
    //     );
    //   },
    // },
  ]

  // 表格展开行
  const handleExpand = (isExpand: boolean, record: any) => {
    if (isExpand) {
      setExpandKeys([...expandKeys, record.id]);
    } else {
      let filterData = expandKeys.filter((self) => self !== record.id);
      setExpandKeys([...filterData]);
    }
  };
  // 选择
  const rowSelection = {
    onSelect: (record: any, selected: any, selectedRows: any) => {
      if(selected) {
      setParentItem(record);
      }
      setEditItem(record)
      setSelectedRowKeys([record.id]);
    },
    onChange: (selectedRowKeys: any, selectedRows: any) => {
      if (!selectedRowKeys.length) {
        setEditItem({})
        setSelectedRowKeys([]);
      }
    },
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
        rowKey="id"
        postData={(item) => {
          let dataList = Array.isArray(item) ? item.map((org: any) => getMapTree(org, 'id')) : [];
          setLoading(false);
          return dataList;
        }}
        search={false}
        scroll={{ y: document.documentElement.clientHeight - 320 }}
        pagination={false}
        toolBarRender={() => [
            <Button
              key="create"
              type="primary"
              onClick={() => {
                setEditItem({})
                if (parentItem && parentItem.menuType == 'C') {
                  message.error('按钮不可再做子级新增')
                  return
                }
                setAddFormVisible(true)
              }}
            >
              新增
            </Button>,
            <Button danger onClick={()=>{showDeleteConfirm()}}>
            删除
            </Button>,
            <Button
            onClick={() => {
              handleEdit();
            }}>编辑
          </Button>
        ]}
        request={(params, sorter) => {
          setLoading(true);
          return catalogListApi(params);
        }}
        expandable={{
          childrenColumnName: 'children',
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
