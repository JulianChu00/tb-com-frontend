/*
 * @fileTile: 角色管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2022-07-14 13:34:20
 */


import React, { useState, useRef } from 'react';
import { Modal, Button, message, Popconfirm } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { orderTypeList, logisticsOrderStatusList,orderStatusList } from '@/utils/common'

import OrganizationTreeSelect from '@/components/organization/OrganizationTreeSelect'
import UploadFileModal from '@/components/Upload/UploadFileModal'
interface EditItem {
  CustomerCode: string;
  CustomerName: string;
  Relation: string;
  Email: string;
  Note: string;
  Address: string;
  ContactPerson: string;
  ContactPhone: string;
  OfficePhone: string;
  Id: string;
  Area: Array<string>;
}

export default function orderListManage(props: any) {
  const columns = [
    {
      title: '文件名',
      ellipsis: true,
      dataIndex: 'CustomerCode',
      width: 200,
    },
    {
      title: '订单编号',
      width: 200,
      ellipsis: true,
      dataIndex: 'CustomerName',
    },
    {
      title: '订单类型',
      width: 150,
      ellipsis: true,
      dataIndex: 'ContactPerson',
      valueType: 'select',
      valueEnum: orderTypeList,
      initialValue: '0',
    },
    {
      title: '订单发起部门',
      width: 150,
      ellipsis: true,
      dataIndex: 'ContactPhone',
      formItemProps: {label: '组织&部门'},
      renderFormItem: () => {
        return <OrganizationTreeSelect
          onChange={(val: []) => {
            console.log(val, '选择的组织')
          }} />;
      }
    },
    {
      title: '下单时间',
      ellipsis: true,
      width: 150,
      dataIndex: 'OfficePhone',
      valueType: 'date',
      formItemProps: {label: '时间'},
    },
    {
      title: '下单人',
      ellipsis: true,
      width: 100,
      dataIndex: 'aaa',
    },
    {
      title: '联系方式',
      ellipsis: true,
      width: 200,
      search:false,
      dataIndex: 'Email',
    },
    {
      title: '是否加急',
      ellipsis: true,
      width: 100,
      search:false,
      dataIndex: 'Email',
    },
    {
      title: '创建时间',
      search: false,
      ellipsis: true,
      width: 150,
      dataIndex: 'Province',
    },

    {
      title: '数据状态',
      ellipsis: true,
      width: 100,
      dataIndex: 'Email',
      valueType: 'select',
      valueEnum: orderStatusList,
      initialValue: '0',
    },
    {
      title: '订单状态',
      ellipsis: true,
      width: 150,
      dataIndex: 'Email',
      valueType: 'select',
      valueEnum: logisticsOrderStatusList,
      initialValue: '0',
    },
    {
      title: '操作',
      width: 200,
      dataIndex: 'actionMan',
      key: 'action',
      fixed: 'right',
      search: false,
      render: (text: string, record: any) => {
        return (
          <div>
            <Button
              type="link"
            >
              订单&调度信息
            </Button>
              {/* 异常状态才展示 */}
              <Button  type="link">
                修改异常
              </Button>
          </div>
        );
      },
    },
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [selectItem, setSelectItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);


  const [editItem, setEditItem] = useState<EditItem>({
    CustomerCode: '',
    CustomerName: '',
    Relation: '',
    Email: '',
    Note: '',
    Address: '',
    ContactPerson: '',
    ContactPhone: '',
    OfficePhone: '',
    Id: '',
    Area: [],
  }); //编辑数据

  // 点击编辑
  const handleEdit = (Id: string) => {

  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
    setSelectItem({})
    setSelectedRowKeys([]);
  };


  const uploadProps={
    uploadModalVisible,
    setUploadModalVisible
  }


  return (
    <GridContent>
      {uploadModalVisible?<UploadFileModal {...uploadProps}/>:''}
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        options={false}
        tableAlertRender={false}
        rowKey="Id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        scroll={{ y: document.documentElement.clientHeight - 380 }}
        search={{defaultCollapsed:false}}
        toolBarRender={() => [
          <Button
            key="import"
            type="primary"
            onClick={()=>{setUploadModalVisible(true)}}
          >
            导入
          </Button>,
          <Button
            key="export"
            type="primary"
          >
            导出
          </Button>,
          <Button
            key="delete"
            danger
          >
            删除
          </Button>,

          <Button
            key="download"
          >
            下载模板文件
          </Button>

        ]}
        request={(params, sorter) => {
          setLoading(true);
          if (params.CustomerCode) {
            params.Code = params.CustomerCode
          }
          if (params.CustomerName) {
            params.Name = params.CustomerName
          }
          params['PageNo'] = params.current ? params.current : 0;
          delete params.current;
          delete params.CustomerCode;
          delete params.CustomerName;
          // return customer(params)

        }}
      >
      </ProTable>
    </GridContent>
  );
}
