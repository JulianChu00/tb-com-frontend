/*
 * @fileTile: 角色管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2022-07-14 13:34:20
 */

import React, { useState, useRef } from 'react';
import { Button } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { orderTypeList, logisticsOrderStatusList, orderStatusList } from '@/utils/common';
// import { getOrderList } from '@/services/OrderMange';

import OrganizationTreeSelect from '@/components/organization/OrganizationTreeSelect';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import { randomString } from "@/utils/utils";
interface EditItem {
  fileName: string;
  orderNo: string;
  Relation: string;
  dataStatus: string;
  orderStatus: string;
  orderType: string;
  deptNo: string;
  createTime: string;
  date: string[];
  Id: string;
  orderCreatePerson: string;
}

export default function orderListManage() {
  const editAbnormal = () => {
    console.log(111111);
  }
  const columns = [
    {
      title: '文件名',
      ellipsis: true,
      dataIndex: 'fileName',
      width: 200,
    },
    {
      title: '订单编号',
      width: 200,
      ellipsis: true,
      dataIndex: 'orderNo',
    },
    {
      title: '订单类型',
      width: 150,
      ellipsis: true,
      dataIndex: 'orderType',
      valueType: 'select',
      valueEnum: orderTypeList,
      initialValue: '0',
    },
    {
      title: '订单发起部门',
      width: 150,
      ellipsis: true,
      dataIndex: 'deptName',
      formItemProps: { label: '组织&部门' },
      renderFormItem: () => {
        return (
          <OrganizationTreeSelect
            showSearch={true}
            onChange={(val: []) => {
              console.log(val, '选择的组织');
            }}
          />
        );
      },
    },
    {
      title: '下单时间',
      ellipsis: true,
      width: 150,
      dataIndex: 'date',
      valueType: 'dateRange',
      formItemProps: { label: '时间' },
      render: (text: string, record: any) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '下单人',
      ellipsis: true,
      width: 100,
      dataIndex: 'orderCreatePerson',
    },
    {
      title: '联系方式',
      ellipsis: true,
      width: 200,
      search: false,
      dataIndex: 'telephone',
    },
    {
      title: '是否加急',
      ellipsis: true,
      width: 100,
      search: false,
      dataIndex: 'urgentStatus',
      render: (text: string, record: any) => {
        return <span>{record.urgentStatus == 1 ? '不加急' : '加急'}</span>;
      },
    },
    {
      title: '创建时间',
      search: false,
      ellipsis: true,
      width: 150,
      dataIndex: 'createTime',
    },

    {
      title: '数据状态',
      ellipsis: true,
      width: 100,
      dataIndex: 'dataStatus',
      valueType: 'select',
      valueEnum: orderStatusList,
      initialValue: '0',
    },
    {
      title: '订单状态',
      ellipsis: true,
      width: 150,
      dataIndex: 'orderStatus',
      valueType: 'select',
      valueEnum: logisticsOrderStatusList,
      initialValue: '0',
    },
    {
      title: '操作',
      width: 200,
      dataIndex: 'actionMan',
      key: randomString(),
      fixed: 'right',
      search: false,
      render: (text: string, record: any) => {
        return (
          <div>
            {record.dataStatus == 1 ? (
              <Button type="link">订单&调度信息</Button>
            ) : (
              <Button type="link" onClick={editAbnormal}>修改异常</Button>
            )}
          </div>
        );
      },
    },
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [useLoading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [selectItem, setSelectItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);

  const [editItem, setEditItem] = useState<EditItem>({
    fileName: '',
    orderNo: '',
    Relation: '',
    dataStatus: '',
    orderStatus: '',
    orderType: '',
    deptNo: '',
    date: [],
    createTime: '',
    Id: '',
    orderCreatePerson: '',
  }); //编辑数据

  // 点击编辑
  const handleEdit = (Id: string) => {};
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
    setSelectItem({});
    setSelectedRowKeys([]);
  };

  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
  };

  return (
    <GridContent>
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      <ProTable
        columns={columns}
        loading={useLoading}
        actionRef={ref}
        options={false}
        tableAlertRender={false}
        rowKey="orderNo"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        scroll={{ y: document.documentElement.clientHeight - 380 }}
        search={{ defaultCollapsed: false }}
        toolBarRender={() => [
          <Button
            key={randomString()}
            type="primary"
            onClick={() => {
              setUploadModalVisible(true);
            }}
          >
            导入
          </Button>,
          <Button key={randomString()} type="primary">
            导出
          </Button>,
          <Button key={randomString()}>下载模板文件</Button>,
        ]}
        request={(params, sorter) => {
          console.log('params=================>', params);
          setLoading(true);
          if (params.date) {
            params.startTime = params.date[0];
            params.endTime = params.date[1];
          }
          // if (params.orderNo) {
          //   params.Name = params.orderNo;
          // }
          params.pageNum = params.current ? params.current : 0;
          delete params.current;
          delete params.date;
          // delete params.orderNo;
          // return getOrderList(params);
          return {
            data: [
              {
                id: 1231312312,
                createBy: 'admin',
                createTime: '2022-07-14 15:22:09',
                updateBy: null,
                updateTime: null,
                remark: null,
                fileName: 'jsakdjlkasjdlkas',
                orderNo: '43424324324234324322',
                orderTypeDesc: '业务类型编号',
                orderType: '2',
                deptName: '安徽',
                deptNo: '101',
                orderDate: null,
                orderCreatePerson: 'gcy',
                telephone: '17312781971',
                dataStatus: 2,
                urgentStatus: 1,
                urgentStatusDesc: '紧急',
                orderStatus: 4,
                orderStatusDesc: '订单状态描述',
              },
              {
                id: 123131231245,
                createBy: 'admin',
                createTime: '2022-07-14 15:22:09',
                updateBy: null,
                updateTime: null,
                remark: null,
                fileName: 'jsakdjlkasjdlkashhgjgh',
                orderNo: '434243243242343243227867',
                orderTypeDesc: '业务类型编号',
                orderType: '3', 
                deptName: '南京',
                deptNo: '102',
                orderDate: null,
                orderCreatePerson: 'gcy',
                telephone: '17312781971',
                dataStatus: 1,
                urgentStatus: 2,
                urgentStatusDesc: '紧急',
                orderStatus: 2,
                orderStatusDesc: '订单状态描述',
              },
            ],
            success: true,
          };
        }}
       />
    </GridContent>
  );
}
