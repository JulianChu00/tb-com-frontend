/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-11 14:49:42
 * @LastEditTime: 2024-09-18 08:36:32
 */
import React, { useState, useRef, useEffect } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import {
  CloseSquareOutlined,
  ExclamationCircleOutlined,
  IssuesCloseOutlined,
} from '@ant-design/icons';
import styles from '../../expenseStyle.less';
import { Button, Form, message, Modal, Radio, Space, Tag, Tooltip } from 'antd';
import ProTable, { ActionType, ProFormInstance } from '@ant-design/pro-table';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import moment from 'moment';
import { getFormatDate, exportData, getCurrentDate, money2Thousandth } from '@/utils/utils';
import PayModal from './components/PayModal';
import DetailModal from './components/DetailModal';
import {
  getPaymentList,
  removePayment,
  createOAApplyCheck,
  removeOAApply,
  revokeOAApply,
} from '@/services/Expense';
import { PAGE_PROPS } from '@/utils/common';
import { LoadingG } from '@/components/Loading';
import { QueryDrawer } from './components/QueryDrawer';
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
// 是否能操作OA删除申请
const isCanRemove = (rows: any) => {
  if (!rows.length || rows.length > 1) return true;
  //  判断数据包含：已提交待审批之外的数据  不能操作 返回true
  const data = rows.filter((it: any) => it.auditStatus != 0 || !it.auditStatus);
  return data && data.length ? true : false;
};
// 是否能操作OA撤回申请
const isCanRevoke = (rows: any) => {
  if (!rows.length || rows.length > 1) return true;
  //  判断数据包含：已提交待审批之外的数据  不能操作 返回true
  const data = rows.filter((it: any) => it.auditStatus != 1);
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
  const [confirmLoading, setConfirmLoading] = useState(false); // 确定按钮
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [queryDrawerForm] = Form.useForm();
  const [open, setOpen] = useState(false);

  const columns = [
    {
      title: '账期',
      ellipsis: true,
      dataIndex: 'settleMonth',
      width: 100,
      fixed: 'left',
    },
    {
      title: '成本中心/编码',
      dataIndex: 'costCenter',
      key: 'costCenter',
      width: 120,
      formItemProps: { label: '成本中心' },
      renderText: (text: any, record: any) => {
        return (
          <Tooltip
            title={
              <>
                <p>成本中心：{record.costCenter}</p>
                <p>编码：{record.costCenterCode}</p>
              </>
            }
          >
            <span title={text}>{text.length > 8 ? `${text.slice(0, 8)}...` : text}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '付款申请单',
      ellipsis: true,
      dataIndex: 'paymentNo',
      width: 150,
      renderText: (text: string, record: any) => {
        return (
          <span style={{ color: record.dataStatus == 3 ? '#f50' : 'rgba(0, 0, 0, 0.85)' }}>
            {text}
          </span>
        );
      },
    },
    {
      title: '类型',
      ellipsis: true,
      dataIndex: 'bizType',
      width: 100,
    },

    {
      title: '运费归属',
      ellipsis: true,
      dataIndex: 'paymentUnit',
      width: 150,
    },
    {
      title: '承运商/SAP编码',
      dataIndex: 'carrierName',
      key: 'carrierSapCode',
      width: 150,
      formItemProps: { label: '承运商' },
      renderText: (text: any, record: any) => {
        return (
          <Tooltip
            title={
              <>
                <p>承运商：{record.carrierName}</p>
                <p>承运商编码：{record.carrierSapCode}</p>
              </>
            }
          >
            <span title={text}>{text.length > 8 ? `${text.slice(0, 8)}...` : text}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '收款账号(银行账号)',
      ellipsis: true,
      dataIndex: 'accountCode',
      width: 150,
      search: false,
    },
    {
      title: '付款金额(元)',
      ellipsis: true,
      dataIndex: 'totalMoney',
      width: 120,
      align: 'right',
      search: false,
      renderText: (text: string | number) => {
        return <b>{money2Thousandth(Number(text).toFixed(2))}</b>;
      },
    },
    {
      title: '税额(元)',
      ellipsis: true,
      dataIndex: 'taxMoney',
      width: 120,
      align: 'right',
      search: false,
      renderText: (text: string | number) => {
        return <b>{money2Thousandth(Number(text).toFixed(2))}</b>;
      },
    },
    {
      title: '附言',
      ellipsis: true,
      dataIndex: 'postscript',
      width: 150,
      search: false,
    },
    {
      title: '创建人',
      ellipsis: true,
      dataIndex: 'createPerson',
      width: 150,
    },
    {
      title: '创建时间',
      ellipsis: true,
      dataIndex: 'createTime',
      width: 150,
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
      valueType: 'radio',
      valueEnum: dataStatusList,
      initialValue: '0',
      hideInTable: true,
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
      valueType: 'select',
      valueEnum: {
        '0': {
          text: '已提交待审批',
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
          0: '已提交待审批',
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
          '0': '#2db7f5',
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
      title: '责任人',
      dataIndex: 'sapPerson',
      key: 'sapPerson',
      width: 100,
      align: 'center',
      search: false,
      render: (text: any, record: any) => {
        const { sapPerson, sapPersonCode } = record;
        if (sapPerson) {
          return (
            <>
              {sapPerson}({sapPersonCode})
            </>
          );
        }
        return '';
      },
    },
    {
      title: '当前节点',
      dataIndex: 'oaNodeName',
      key: 'oaNodeName',
      width: 100,
      align: 'center',
      search: false,
    },
    {
      title: '当前未操作者',
      dataIndex: 'oaNodeOperator',
      key: 'oaNodeOperator',
      width: 100,
      align: 'center',
      search: false,
    },
    {
      title: '操作',
      ellipsis: true,
      dataIndex: 'action',
      width: 80,
      align: 'center',
      search: false,
      fixed: 'right',
      render: (text: any, record: any) => {
        return (
          <Space>
            <CloseSquareOutlined
              title="删除"
              onClick={() => {
                if (record.dataStatus == 2) return;
                showDeleteConfirm([record.id]);
              }}
              style={{
                color: record.dataStatus == 2 ? '#ccc' : '#ff4d4f',
                cursor: record.dataStatus == 2 ? 'no-drop' : 'pointer',
                fontSize: 16,
              }}
            />
            <IssuesCloseOutlined
              title="查看详情"
              style={{
                color: record.dataStatus == 2 ? '#ccc' : '#1890ff',
                cursor: record.dataStatus == 2 ? 'no-drop' : 'pointer',
                fontSize: 16,
              }}
              onClick={() => {
                if (record.dataStatus == 2) return;
                setSelectedId(record.id);
                setDetailModalVisible(true);
              }}
            />
            {/* <Button
              type="text"
              danger
              onClick={() => {
                showDeleteConfirm([record.id]);
              }}
              disabled={record.dataStatus == 2} //已提交不能删除
            >
              删除
            </Button> */}
            {/* <Button
              type="link"
              onClick={() => {
                setSelectedId(record.id);
                setDetailModalVisible(true);
              }}
            >
              查看详情
            </Button> */}
          </Space>
        );
      },
    },
  ];
  const downLoadData = () => {
    const formParams = queryDrawerForm?.getFieldsValue();
    const { createTime, dataStatus, settleMonth, ...rest } = formParams;
    let newParams = {
      pageNum: 1,
      pageSize: 99999999,
      dataStatus: dataStatus == 0 ? '' : dataStatus,
      startTime: createTime ? getFormatDate(createTime[0], 'YYYY-MM-DD') : '',
      endTime: createTime ? getFormatDate(createTime[1], 'YYYY-MM-DD') : '',
      settleMonthStart:
        Array.isArray(settleMonth) && settleMonth.length
          ? moment(settleMonth[0]).format('YYYY-MM')
          : '',
      settleMonthEnd:
        Array.isArray(settleMonth) && settleMonth.length
          ? moment(settleMonth[1]).format('YYYY-MM')
          : '',
      ...rest,
    };
    if (selectedRowKeys && selectedRowKeys.length) {
      newParams = {
        idList: selectedRowKeys,
      };
    }
    newParams.type = 2
    setExportLoading(true);
    exportData(
      '/logistics/payment/export',
      { ...newParams },
      setExportLoading,
      `付款单数据-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  // 导出清单及明细
  const downLoadDetail = () => {
    const formParams = queryDrawerForm?.getFieldsValue();
    const { createTime, dataStatus, settleMonth, ...rest } = formParams;
    let newParams = {
      pageNum: 1,
      pageSize: 99999999,
      dataStatus: dataStatus == 0 ? '' : dataStatus,
      startTime: createTime ? getFormatDate(createTime[0], 'YYYY-MM-DD') : '',
      endTime: createTime ? getFormatDate(createTime[1], 'YYYY-MM-DD') : '',
      settleMonthStart:
        Array.isArray(settleMonth) && settleMonth.length
          ? moment(settleMonth[0]).format('YYYY-MM')
          : '',
      settleMonthEnd:
        Array.isArray(settleMonth) && settleMonth.length
          ? moment(settleMonth[1]).format('YYYY-MM')
          : '',
      ...rest,
    };
    if (selectedRowKeys && selectedRowKeys.length) {
      newParams = {
        idList: selectedRowKeys,
      };
    }
    newParams.type = 2
    setExportLoading(true);
    exportData(
      '/logistics/payment/exportDetail',
      { ...newParams },
      setExportLoading,
      `付款清单明细-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  // 导出清单及明细
  const downLoadBeforeCreateOA = () => {
    const idList = selectedRows.map((it: any) => it.id)
    const params = {
      idList,
      pageNum: 1,
      pageSize: 9999,
    }
    setExportLoading(true);
    exportData(
      '/logistics/payment/exportPaymentDetail',
      params,
      setExportLoading,
      `付款申请单明细-${getCurrentDate('MMDD')}.xlsx`,
      'post',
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
    ref?.current?.setPageInfo({
      current: 1,
    }); // 刷新表格数据
    setSelectedRowKeys([]);
    setSelectedRows([]);
  };
  const handleRowSelect = (newSelectedRowKeys: React.Key[], newSelectedRows: any[]) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(newSelectedRows);
  };
  // 撤回OA申请
  const showRevokeConfirm = (selectedRows: any) => {
    const deleteIds = selectedRows.map((it: any) => it.requestId);

    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定撤回OA申请吗？',
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk() {
        setConfirmLoading(true);
        revokeOAApply(deleteIds.join()).then((res: any) => {
          if (res.code === 200) {
            message.success('撤回成功');
            refreshData();
            setConfirmLoading(false);
          } else {
            message.error(res.msg || '撤回失败');
            setConfirmLoading(false);
          }
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  // 删除OA申请
  const showRemoveConfirm = (selectedRows: any) => {
    const deleteIds = selectedRows.map((it: any) => it.requestId);

    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定删除OA申请吗？',
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk() {
        setConfirmLoading(true);
        removeOAApply(deleteIds.join()).then((res: any) => {
          if (res.code === 200) {
            message.success('删除成功');
            refreshData();
            setConfirmLoading(false);
          } else {
            message.error(res.msg || '删除失败');
            setConfirmLoading(false);
          }
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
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
    // 找出selectedRows中没有sapPersonCode的数据
    // const isSapUser = selectedRows.filter((it) => !it.sapPersonCode).length > 0;
    // if (isSapUser) {
    //   message.warning('请联系管理员给数据添加责任人');
    //   return;
    // }

    //如果有用户勾选了部分付款申请单，但是相同单号的有存在未勾选的，则提示用户【当前还有相同单号的未选择，请确认】，，仅提示，不限制，
    createOAApplyCheck({ paymentInfoList: selectedRows }).then((res: any) => {
      downLoadBeforeCreateOA()
      if (res.code === 200) {
        setPayModalVisible(true);
      } else {
        message.warning('当前还有相同单号的未选择，请确认');
        setPayModalVisible(true);
      }
    });
  };
  // 重置列表
  const handleReset = () => {
    queryDrawerForm?.resetFields();
    refreshData();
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
  const QueryDrawerProps = {
    open,
    setOpen,
    handleReset,
    queryDrawerForm,
    refreshData,
  };
  return (
    <GridContent>
      <LoadingG show={confirmLoading} tip="OA接口请求中..." />
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      {payModalVisible ? <PayModal {...payModalProps} /> : ''}
      {detailModalVisible ? <DetailModal {...detailModalProps} /> : ''}
      {/* 查询抽屉 */}
      <QueryDrawer {...QueryDrawerProps} />
      <ProTable
        columns={columns}
        className={styles.paymentTable}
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
        search={false}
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
            <Button
              danger
              disabled={isCanRemove(selectedRows)}
              onClick={() => {
                showRemoveConfirm(selectedRows);
              }}
              key="delete"
            >
              OA删除申请
            </Button>
            <Button
              danger
              disabled={isCanRevoke(selectedRows)}
              onClick={() => {
                showRevokeConfirm(selectedRows);
              }}
              key="delete"
            >
              OA撤回申请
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
            key="exportDetail"
            disabled={exportLoading}
            loading={exportLoading}
            onClick={() => {
              downLoadDetail();
            }}
          >
            导出清单及明细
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
        pagination={{
          ...PAGE_PROPS,
        }}
        request={(params) => {
          const { pageSize, current } = params;
          const formParams = queryDrawerForm?.getFieldsValue();
          const { createTime, dataStatus, auditStatus, settleMonth, ...rest } = formParams;
          const newParams = {
            pageNum: current,
            pageSize,
            bizType,
            dataStatus: dataStatus == 0 ? '' : dataStatus,
            auditStatus: auditStatus == 0 ? '' : auditStatus,
            startTime: createTime ? getFormatDate(createTime[0], 'YYYY-MM-DD') : '',
            endTime: createTime ? getFormatDate(createTime[1], 'YYYY-MM-DD') : '',
            settleMonthStart:
              Array.isArray(settleMonth) && settleMonth.length
                ? moment(settleMonth[0]).format('YYYY-MM')
                : '',
            settleMonthEnd:
              Array.isArray(settleMonth) && settleMonth.length
                ? moment(settleMonth[1]).format('YYYY-MM')
                : '',
            ...rest,
          };
          newParams.type = 2
          setLoading(true);
          return getPaymentList(newParams);
        }}
      ></ProTable>
    </GridContent>
  );
}
