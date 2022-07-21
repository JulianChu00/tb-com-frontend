/*
 * @fileTile: 角色管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2022-07-20 17:51:28
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button, Tag } from 'antd';
import { history } from 'umi';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { orderTypeList, logisticsOrderStatusList, orderStatusList } from '@/utils/common';
import { getOrderList } from '@/services/Logistics';

import OrganizationTreeSelect from '@/components/organization/OrganizationTreeSelect';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import { randomString, downloadFile, exportData } from '@/utils/utils';
import AbnormalDataModal from './components/AbnormalDataModal';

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
  const toOrderDetail = ({ orderNo }) => {
    history.push({
      pathname: '/logistics/dispatch',
      query: { orderNo, from: 'orderList' },
    });
  };
  useEffect(() => {}, []);
  const [queryParams, setQueryParams] = useState({}); //查询参数
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常数据弹窗
  const [selectItem, setSelectItem] = useState({}); //查看单个数据

  const columns = [
    {
      title: '文件名',
      ellipsis: true,
      align: 'center',
      dataIndex: 'fileName',
      width: 200,
    },
    {
      title: '订单编号',
      width: 200,
      ellipsis: true,
      align: 'center',
      dataIndex: 'orderNo',
    },
    {
      title: '业务类型',
      width: 150,
      ellipsis: true,
      dataIndex: 'orderType',
      align: 'center',
      valueType: 'select',
      valueEnum: orderTypeList,
      initialValue: '0',
    },
    {
      title: '装货点地址',
      width: 150,
      ellipsis: true,
      align: 'center',
      search: false,
      dataIndex: 'loadingPlace',
    },
    {
      title: '装货时间',
      width: 150,
      ellipsis: true,
      search: false,
      align: 'center',
      dataIndex: 'loadingTime',
    },
    {
      title: '装货点联系人',
      width: 150,
      ellipsis: true,
      align: 'center',
      search: false,
      dataIndex: 'loadingPointContact',
    },
    {
      title: '联系方式',
      ellipsis: true,
      width: 200,
      align: 'center',
      search: false,
      dataIndex: 'telephone',
    },
    {
      title: '是否加急',
      ellipsis: true,
      width: 100,
      align: 'center',
      search: false,
      dataIndex: 'urgentStatus',
      render: (text: string, record: any) => {
        return <span>{record.urgentStatus == 1 ? '否' : '是'}</span>;
      },
    },
    {
      title: '订单发起部门',
      width: 150,
      ellipsis: true,
      align: 'center',
      hideInTable: true,
      dataIndex: 'deptNo',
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
      title: '创建人',
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'orderCreatePerson',
    },

    {
      title: '创建时间',
      search: true,
      ellipsis: true,
      width: 150,
      align: 'center',
      dataIndex: 'orderDate',
    },

    {
      title: '数据状态',
      ellipsis: true,
      width: 100,
      align: 'center',
      dataIndex: 'dataStatus',
      valueType: 'select',
      valueEnum: orderStatusList,
      initialValue: '0',
      renderText: (text: string, record: any) => {
        return text == '2' ? (
          <a style={{ color: 'rgb(236,27,19)', textDecoration: 'underline' }}>
            {orderStatusList[text]}
          </a>
        ) : (
          <span>{orderStatusList[text]}</span>
        );
      },
    },
    {
      title: '订单状态',
      ellipsis: true,
      width: 150,
      align: 'center',
      dataIndex: 'orderStatus',
      valueType: 'select',
      valueEnum: logisticsOrderStatusList,
      initialValue: '0',
      renderText: (text: string, record: any) => {
        return text == '1' ? (
          // <Tag color="rgb(58,184,76)">{logisticsOrderStatusList[text]}</Tag>
          <div style={{ backgroundColor: 'rgb(58,184,76)', color: '#fff' }}>
            {logisticsOrderStatusList[text]}
          </div>
        ) : (
          <span>{logisticsOrderStatusList[text]}</span>
        );
      },
    },
    {
      title: '操作',
      width: 200,
      align: 'center',
      dataIndex: 'actionMan',
      key: randomString(),
      fixed: 'right',
      search: false,
      render: (text: string, record: any) => {
        return (
          <div>
            {record.dataStatus == 1 || !record.dataStatus ? (
              <Button
                type="link"
                onClick={() => {
                  toOrderDetail(record);
                }}
              >
                订单&调度信息
              </Button>
            ) : (
              <Button
                type="link"
                onClick={() => {
                  toOrderDetail(record);
                }}
              >
                修改异常
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const ref = useRef<ActionType>();
  // 表格loading
  const [useLoading, setLoading] = useState(false);
  // const [exportLoading, setExportLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  // const [selectItem, setSelectItem] = useState<any>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
  const [uploadFile, setUploadFile] = useState(null);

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
  const onChange = (file: any) => {
    setUploadFile(file);
  };
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
  };
  const downLoadData = () => {
    setExportLoading(true);
    exportData(
      '/logistics/order/exportList',
      { ...queryParams },
      setExportLoading,
      '订单数据.xlsx',
    );
  };
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onChange,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    value: uploadFile,
    showFooter: true,
    isOrder: true, //
  };
  // 导出/下载
  // const handleExport = (record: any) => {
  //   setExportLoading(true);
  //   const { id, fileStatus, fileName } = record;
  //   const params = {
  //     fileUploadId: id,
  //     dataStatus: fileStatus,
  //     filename: fileName,
  //   };
  //   exportData(
  //     '/logistics/fileUpload/exportFileByParams',
  //     params,
  //     setExportLoading,
  //     `${fileName}.xls`,
  //   );
  // };

  // 新增/编辑弹窗参数
  // const abnormalModalProps = {
  //   abnormalModalVisible,
  //   selectItem,
  //   handleExport,
  //   setAbnormalModalVisible,
  // };
  return (
    <GridContent>
      {/* {abnormalModalVisible ? <AbnormalDataModal {...abnormalModalProps} /> : ''} */}
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      <ProTable
        columns={columns}
        loading={useLoading}
        actionRef={ref}
        options={false}
        tableAlertRender={false}
        rowKey="id"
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
          <Button
            key={randomString()}
            type="primary"
            onClick={() => {
              downLoadData();
            }}
          >
            导出
          </Button>,
          <Button key={randomString()} onClick={downloadFile}>
            下载模板文件
          </Button>,
        ]}
        request={(params, sorter) => {
          setLoading(true);
          console.log(params);

          if (params.date) {
            params.startTime = params.date[0];
            params.endTime = params.date[1];
          }
          if (params.orderType == 0) delete params.orderType;

          if (params.dataStatus == 0) delete params.dataStatus;

          if (params.orderStatus == 0) delete params.orderStatus;

          params.pageNum = params.current ? params.current : 0;
          delete params.current;
          delete params.date;
          setQueryParams(params);

          return getOrderList(params);
        }}
      />
    </GridContent>
  );
}
