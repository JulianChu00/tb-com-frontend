import React, { useState, useRef, useEffect } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import { Button, message, Tag, Tooltip } from 'antd';
import ProTable, { ActionType } from '@ant-design/pro-table';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import moment from 'moment';
import { getFormatDate } from '@/utils/utils';
// 数据状态
export const dataStatusList = {
  '0': '全部',
  1: '待提交',
  2: '已提交',
  3: '异常',
};
export default function Index() {
  const [loading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [uploadFile, setUploadFile] = useState(null);

  const ref = useRef<ActionType>();

  const columns = [
    {
      title: '文件名',
      ellipsis: true,
      dataIndex: 'wjm',
      width: 200,
      align: 'center',
    },
    {
      title: '成本中心/编码',
      ellipsis: true,
      dataIndex: 'cbzx',
      width: 200,
      align: 'center',
      formItemProps: { label: '成本中心' },
      renderText: (text: any) => {
        return (
          <Tooltip title="编码">
            <span>{text}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '付款单位(运费归属)',
      ellipsis: true,
      dataIndex: 'fkdw',
      width: 200,
      align: 'center',
      formItemProps: { label: '付款单位' },
    },
    {
      title: '承运商/SAP编码',
      ellipsis: true,
      dataIndex: 'cys',
      width: 200,
      align: 'center',
      formItemProps: { label: '承运商' },
      renderText: (text: any) => {
        return (
          <Tooltip title="编码">
            <span>{text}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '收款账号(银行账号)',
      ellipsis: true,
      dataIndex: 'skzh',
      width: 200,
      align: 'center',
      search: false,
    },
    {
      title: '付款金额(元)',
      ellipsis: true,
      dataIndex: 'fkje',
      width: 200,
      align: 'center',
      search: false,
    },
    {
      title: '税额(元)',
      ellipsis: true,
      dataIndex: 'se',
      width: 200,
      align: 'center',
      search: false,
    },
    {
      title: '附言',
      ellipsis: true,
      dataIndex: 'fy',
      width: 200,
      align: 'center',
      search: false,
    },
    {
      title: '创建人',
      ellipsis: true,
      dataIndex: 'cjr',
      width: 200,
      align: 'center',
    },
    {
      title: '创建时间',
      ellipsis: true,
      dataIndex: 'cjsj',
      width: 200,
      align: 'center',
      valueType: 'dateRange',
      initialValue: [moment().startOf('month'), moment(new Date())],
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.cjsj)}</span>;
      },
    },
    {
      title: '数据状态',
      ellipsis: true,
      dataIndex: 'sjzt',
      width: 200,
      align: 'center',
      valueType: 'radio',
      valueEnum: dataStatusList,
      initialValue: '0',
      renderText: (text: number, record: any) => {
        const colorData = {
          1: '#000',
          2: '#1890ff',
          3: '#f50',
        };
        return <span style={{ color: colorData[text] }}>{text}</span>;
      },
    },
    {
      title: '审批状态',
      ellipsis: true,
      dataIndex: 'spzt',
      width: 200,
      align: 'center',
      valueType: 'select',
      valueEnum: {
        '0': {
          text: '全部',
        },
        '1': {
          text: '审批中',
        },
        '2': {
          text: '已完成',
        },
      },
      renderText: (text: any) => {
        return (
          <Tooltip title="下一个节点信息">
            <span style={{ color: '#fff' }}>{text}</span>
          </Tooltip>
        );
      },
      onCell: (record: any) => {
        return {
          colSpan: 1,
          style: {
            backgroundColor: record.spzt == 2 ? '#1890ff' : '#0aba0a',
          },
        };
      },
    },
    {
      title: '操作',
      ellipsis: true,
      dataIndex: 'action',
      width: 200,
      align: 'center',
      search: false,
      render: () => {
        return <Button type="link">提交</Button>;
      },
    },
  ];
  const downLoadData = () => {
    // setExportLoading(true);
    // queryParams.pageSize = 99999999;
    // exportData(
    //   '/logistics/order/exportList',
    //   { ...queryParams },
    //   setExportLoading,
    //   `订单数据-${getCurrentDate('MMDD')}-${orderTypeList[queryParams.orderType ?? '0']}.xlsx`,
    // );
  };
  const onChange = (file: any) => {
    setUploadFile(file);
  };
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onChange,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    value: uploadFile,
    showFooter: false,
  };
  return (
    <GridContent>
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        scroll={{ x: 1200 }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        toolBarRender={() => [
          <Button
            key="import"
            type="primary"
            onClick={() => {
              setUploadModalVisible(true);
            }}
          >
            导入
          </Button>,
          <Button
            key="export"
            type="primary"
            disabled={exportLoading}
            loading={exportLoading}
            onClick={() => {
              downLoadData();
            }}
          >
            导出
          </Button>,
        ]}
        // request={(params, sorter) => {
        //   setLoading(true);
        //   return getFileList(params);
        // }}
      ></ProTable>
    </GridContent>
  );
}
