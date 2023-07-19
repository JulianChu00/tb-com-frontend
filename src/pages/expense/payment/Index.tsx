/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-11 14:49:42
 * @LastEditTime: 2023-07-19 10:39:06
 */
import React, { useState, useRef, useEffect } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Button, message, Modal, Radio, Space, Tag, Tooltip } from 'antd';
import ProTable, { ActionType, ProFormInstance } from '@ant-design/pro-table';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import moment from 'moment';
import { getFormatDate, exportData, getCurrentDate } from '@/utils/utils';
import PayModal from './components/PayModal';
import DetailModal from './components/DetailModal';
import { getPaymentList, removePayment, createOAApplyCheck } from '@/services/Expense';
// 数据状态
export const dataStatusList = {
  '0': '全部',
  1: '待提交',
  2: '已提交',
  3: '异常',
};
const { confirm } = Modal;
// 是否能操作提交OA付款单按钮
const isCanSubmit = (rows: any) => {
  if (!rows.length) return true;
  //  判断数据包含：已提交  不能操作 返回true
  const data = rows.filter((it: any) => it.dataStatus == 2);
  return data && data.length ? true : false;
};

export default function Index() {
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false); //详情弹窗
  const [payModalVisible, setPayModalVisible] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [uploadFile, setUploadFile] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]); // 已选择的rowKeys
  const [selectedRows, setSelectedRows] = useState<any[]>([]); // 已选择的rows
  const [selectedId, setSelectedId] = useState(''); //查看详情
  const [bizType, setBizType] = useState(''); // 类型
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单

  const columns = [
    {
      title: '付款申请单',
      ellipsis: true,
      dataIndex: 'paymentNo',
      width: 150,
      align: 'center',
    },
    {
      title: '类型',
      ellipsis: true,
      dataIndex: 'bizType',
      width: 150,
      align: 'center',
    },
    {
      title: '成本中心/编码',
      ellipsis: true,
      dataIndex: 'costCenter',
      key: 'costCenter',
      width: 200,
      align: 'center',
      formItemProps: { label: '成本中心' },
      renderText: (text: any, record: any) => {
        return (
          <Tooltip title={record.costCenterCode}>
            <span>{text}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '付款单位(运费归属)',
      ellipsis: true,
      dataIndex: 'paymentUnit',
      width: 150,
      align: 'center',
      formItemProps: { label: '付款单位' },
    },
    {
      title: '承运商/SAP编码',
      ellipsis: true,
      dataIndex: 'carrierName',
      key: 'carrierSapCode',
      width: 200,
      align: 'center',
      formItemProps: { label: '承运商' },
      renderText: (text: any, record: any) => {
        return (
          <Tooltip title={record.carrierSapCode}>
            <span>{text}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '收款账号(银行账号)',
      ellipsis: true,
      dataIndex: 'accountCode',
      width: 150,
      align: 'center',
      search: false,
    },
    {
      title: '付款金额(元)',
      ellipsis: true,
      dataIndex: 'totalMoney',
      width: 100,
      align: 'center',
      search: false,
    },
    {
      title: '税额(元)',
      ellipsis: true,
      dataIndex: 'taxMoney',
      width: 100,
      align: 'center',
      search: false,
    },
    {
      title: '附言',
      ellipsis: true,
      dataIndex: 'postscript',
      width: 150,
      align: 'center',
      search: false,
    },
    {
      title: '创建人',
      ellipsis: true,
      dataIndex: 'createPerson',
      width: 150,
      align: 'center',
    },
    {
      title: '创建时间',
      ellipsis: true,
      dataIndex: 'createTime',
      width: 150,
      align: 'center',
      valueType: 'dateRange',
      initialValue: [moment().startOf('month'), moment(new Date())],
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.createTime)}</span>;
      },
    },
    {
      title: '数据状态',
      ellipsis: true,
      dataIndex: 'dataStatus',
      width: 100,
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
        const showText = {
          1: '待提交',
          2: '已提交',
          3: '异常',
        };
        return <span style={{ color: colorData[text] }}>{showText[text]}</span>;
      },
    },
    {
      title: '审批状态',
      ellipsis: true,
      dataIndex: 'auditStatus',
      width: 100,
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
        const showText = {
          1: '审批中',
          2: '已完成',
        };
        return (
          <Tooltip title="下一个节点信息">
            <span style={{ color: '#fff' }}>{showText[text]}</span>
          </Tooltip>
        );
      },
      onCell: (record: any) => {
        const colorMap = {
          '1': '#0aba0a',
          '2': '#1890ff',
        };
        return {
          colSpan: 1,
          style: {
            backgroundColor: colorMap[record.auditStatus],
          },
        };
      },
    },
    {
      title: '操作',
      ellipsis: true,
      dataIndex: 'action',
      width: 180,
      align: 'center',
      search: false,
      render: (text: any, record: any) => {
        return (
          <>
            <Button
              type="text"
              danger
              onClick={() => {
                showDeleteConfirm([record.id]);
              }}
              disabled={record.dataStatus == 2} //已提交不能删除
            >
              删除
            </Button>
            <Button
              type="link"
              onClick={() => {
                setSelectedId(record.id);
                setDetailModalVisible(true);
              }}
            >
              查看详情
            </Button>
          </>
        );
      },
    },
  ];
  const downLoadData = () => {
    const formParams = formRef?.current?.getFieldsValue();
    const { createTime, dataStatus, ...rest } = formParams;
    const newParams = {
      pageNum: 1,
      pageSize: 99999999999,
      dataStatus: dataStatus == 0 ? '' : dataStatus,
      startTime: createTime ? getFormatDate(createTime[0], 'YYYY-MM-DD') : '',
      endTime: createTime ? getFormatDate(createTime[1], 'YYYY-MM-DD') : '',
      ...rest,
    };

    setExportLoading(true);

    exportData(
      '/logistics/payment/export',
      { ...newParams },
      setExportLoading,
      `付款单数据-${getCurrentDate('MMDD')}.xlsx`,
    );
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
    setSelectedRowKeys([]);
    setSelectedRows([]);
  };
  const handleRowSelect = (newSelectedRowKeys: React.Key[], newSelectedRows: any[]) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(newSelectedRows);
  };
  // 删除确认弹窗
  const showDeleteConfirm = (deleteIds: any) => {
    // deleteIds 被删除的数据
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定删除数据吗？',
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk() {
        removePayment(deleteIds).then((res: any) => {
          if (res.code === 200) {
            message.success('删除成功');
            refreshData();
          } else {
            message.error(res.msg || '删除失败');
          }
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const handleSubmit = () => {
    //如果有用户勾选了部分付款申请单，但是相同单号的有存在未勾选的，则提示用户【当前还有相同单号的未选择，请确认】，，仅提示，不限制，
    createOAApplyCheck({ paymentInfoList: selectedRows }).then((res: any) => {
      if (res.code === 200) {
        setPayModalVisible(true);
      } else {
        message.warning('当前还有相同单号的未选择，请确认');
        setPayModalVisible(true);
      }
    });
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: handleRowSelect,
    fixed: true,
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
  const payModalProps = {
    payModalVisible,
    setPayModalVisible,
    selectedRows,
    refreshData,
  };
  const detailModalProps = {
    detailModalVisible,
    selectedId,
    setDetailModalVisible,
  };
  return (
    <GridContent>
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      {payModalVisible ? <PayModal {...payModalProps} /> : ''}
      {detailModalVisible ? <DetailModal {...detailModalProps} /> : ''}
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        scroll={{ x: 1000 }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        rowSelection={rowSelection}
        headerTitle={
          <Space>
            <Button onClick={handleSubmit} disabled={isCanSubmit(selectedRows)} key="submit">
              提交OA付款申请
            </Button>
            <Button
              danger
              disabled={isCanSubmit(selectedRows)}
              onClick={() => {
                showDeleteConfirm(selectedRowKeys);
              }}
              key="delete"
            >
              批量删除付款申请
            </Button>
            <span>筛选类型：</span>
            <Radio.Group
              onChange={(e) => {
                setBizType(e.target.value);
                refreshData();
              }}
              value={bizType}
            >
              <Radio value="">全部</Radio>
              <Radio value="生猪">生猪</Radio>
              <Radio value="饲料">饲料</Radio>
            </Radio.Group>
          </Space>
        }
        toolBarRender={() => [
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
        request={(params) => {
          const { pageSize, current, createTime, dataStatus, auditStatus, ...rest } = params;
          const newParams = {
            pageNum: current,
            pageSize,
            bizType,
            dataStatus: dataStatus == 0 ? '' : dataStatus,
            auditStatus: auditStatus == 0 ? '' : auditStatus,
            startTime: createTime ? getFormatDate(createTime[0], 'YYYY-MM-DD') : '',
            endTime: createTime ? getFormatDate(createTime[1], 'YYYY-MM-DD') : '',
            ...rest,
          };
          setLoading(true);
          return getPaymentList(newParams);
        }}
      ></ProTable>
    </GridContent>
  );
}
