import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ProFormInstance } from '@ant-design/pro-form';
import {
  getAbnormalManage,
  getDetial,
  getOrderList,
  updateDataAbnormalManagePass,
  updateUnlockStatusReject,
} from '@/services/Logistics';
import { DATE_RANGE, docType, MAX_LENGTH, PAGE_PROPS } from '@/utils/common';
import { getFormatDate, hasRole } from '@/utils/utils';
import { Space, Button, message, Popconfirm, Modal, Input, Tag } from 'antd';
import { getOwnRoleRegionList } from '@/services/Common';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { GridContent } from '@ant-design/pro-layout';
import AbnormalApply from './components/AbnormalApply';
const { confirm } = Modal;
const { TextArea } = Input;

let reason: any;
const Index = (props) => {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]); // 已选择的rowKeys
  const [selectedRows, setSelectedRows] = useState<any[]>([]); // 已选择的rows
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [row, setRow] = useState({});

  // 格式化数据成valueEnum格式
  const formatDept = (deptLists: [][]) => {
    const result = {};
    deptLists.forEach((item: any) => {
      result[item.deptId] = item.deptName;
    });
    return result;
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
  const handleRowSelect = (newSelectedRowKeys: React.Key[], newSelectedRows: any[]) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(newSelectedRows);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: handleRowSelect,
    fixed: true,
    getCheckboxProps: (record: any) => ({
      // disabled: record.preOrderFlag == 1, // 预订单不支持删除
      name: record.id,
    }),
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  useEffect(() => {
    getUserRegionList();
  }, []);
  const reviewConfirm = (rowData: any) => {
    return new Promise((resolve, reject) => {
      updateDataAbnormalManagePass({ applyId: rowData.applyId, applyType: rowData.applyType })
        .then((res: any) => {
          if (res.code != 200) {
            message.error(res.msg);
            reject(res.msg);
            return;
          }
          message.success('操作成功');
          refreshData();
          resolve('操作成功');
        })
        .catch((err) => {
          console.log(err);
          reject(err);
        });
    });
  };
  const showPromiseConfirm = (rowData: any) => {
    reason = null;
    confirm({
      title: '确认驳回',
      centered: true,
      icon: <ExclamationCircleOutlined />,
      content: (
        <TextArea
          placeholder="请输入驳回原因"
          allowClear
          autoSize={{ minRows: 3, maxRows: 99 }}
          maxLength={MAX_LENGTH}
          onChange={(e) => (reason = e.target.value)}
        />
      ),
      onOk() {
        return new Promise((resolve, reject) => {
          if (!reason) {
            message.error('请输入驳回原因');
            reject('请输入驳回原因');
            return;
          }
          updateUnlockStatusReject({
            applyId: rowData.applyId,
            applyType: rowData.applyType,
            approverRemark: reason,
          })
            .then((res: any) => {
              if (res.code != 200) {
                message.error(res.msg);
                resolve(res.msg);
                return;
              }
              message.success('操作成功');
              refreshData();
              resolve('操作成功');
            })
            .catch((err) => {
              console.log(err);
              reject(err);
            });
        });
      },
      onCancel() {},
    });
  };
  const info = (remark: any) => {
    Modal.info({
      title: '驳回原因',
      content: <div>{remark || ''}</div>,
      centered: true,
      maskClosable: true,
      onOk() {},
    });
  };
  const columns = [
    {
      title: '大区',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'deptId',
      key: 'deptId',
      valueType: 'select',
      valueEnum: formatDept(deptList),
    },
    {
      title: '申请人员',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'submitNoName',
      search: false,
    },
    {
      title: '申请日期',
      ellipsis: false,
      width: 100,
      align: 'center',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      dataIndex: 'submitTime',
      key: 'applyDate',
      valueType: 'dateRange',
      render: (text: any, { submitTime }: any) => {
        return <span>{getFormatDate(submitTime, 'YYYY-MM-DD')}</span>;
      },
    },
    {
      title: '单据类型',
      width: 100,
      ellipsis: true,
      align: 'center',
      dataIndex: 'applyType',
      key: 'applyType',
      valueType: 'select',
      valueEnum: docType,
    },
    {
      title: '单据号',
      width: 240,
      ellipsis: false,
      align: 'center',
      key: 'orderNo',
      dataIndex: 'orderNo',
      render: (text, record) => {
        return (
          <Button
            type="link"
            style={{ textDecoration: 'underline' }}
            size="small"
            onClick={() => {
              setReadOnly(true);
              setRow(record);
              setApplyModalOpen(true);
            }}
          >
            {text}
          </Button>
        );
      },
    },
    {
      title: '用户名称',
      width: 150,
      ellipsis: true,
      align: 'center',
      key: 'submitName',
      dataIndex: 'submitName',
      hideInTable: true,
    },
    {
      title: '审批日期',
      ellipsis: false,
      width: 100,
      align: 'center',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      dataIndex: 'approverTime',
      key: 'reviewDate',
      valueType: 'dateRange',
      render: (text: any, { approverTime }: any) => {
        return <span>{getFormatDate(approverTime, 'YYYY-MM-DD') || '-'}</span>;
      },
    },
    {
      title: '审批人',
      width: 100,
      ellipsis: true,
      align: 'center',
      key: 'approverName',
      dataIndex: 'approverName',
      trim: true,
    },
    {
      title: '状态',
      width: 80,
      ellipsis: true,
      align: 'center',
      dataIndex: 'applyStatusDesc',
      search: false,
      render: (text: any, { applyStatus, applyStatusDesc }: any) => {
        return (
          <Tag
            style={{ margin: 0 }}
            color={applyStatus == '2' ? 'success' : applyStatus == '3' ? 'error' : 'processing'}
          >
            {applyStatusDesc}
          </Tag>
        );
      },
    },
    {
      title: '创建时间',
      width: 100,
      ellipsis: false,
      align: 'center',
      dataIndex: 'createTime',
      search: false,
      render: (text: any, record: any) => {
        return <span style={{ fontSize: 12 }}>{getFormatDate(text)}</span>;
      },
    },
  ];
  const action = [
    {
      title: '操作',
      width: 120,
      ellipsis: true,
      align: 'center',
      dataIndex: 'action',
      search: false,
      fixed: 'right',
      render: (text, record) => {
        return (
          <Space>
            {record.applyStatus == '3' ? (
              <Button type="link" size="small" onClick={() => info(record.approverRemark)}>
                查看
              </Button>
            ) : record.applyStatus == '2' ? null : (
              <>
                <Popconfirm title="确认审核通过吗?" onConfirm={() => reviewConfirm(record)}>
                  <Button type="link" size="small">
                    通过
                  </Button>
                </Popconfirm>
                <Button type="link" size="small" danger onClick={() => showPromiseConfirm(record)}>
                  驳回
                </Button>
              </>
            )}
          </Space>
        );
      },
    },
  ];
  const new_columns = hasRole(['dqwljl', 'zbgl', 'sddqwljl', 'jnddqwljl', 'admin'])
    ? columns.concat(action)
    : columns;
  const applyProps = {
    applyModalOpen,
    setApplyModalOpen,
    readOnly,
    row,
    setRow,
    refreshData,
  };
  return (
    <GridContent>
      <ProTable
        columns={new_columns}
        loading={loading}
        bordered={true}
        rowSelection={rowSelection}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        scroll={{ x: 1200 }}
        postData={(data) => {
          setLoading(false);
          return data;
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 100,
          span: {
            xs: 24,
            sm: 24,
            md: 12,
            lg: 8,
            xl: 6,
            xxl: 6,
          },
        }}
        pagination={{ ...PAGE_PROPS }}
        headerTitle={
          <Space>
            <Button
              key="merge"
              type="primary"
              onClick={() => {
                setApplyModalOpen(true);
                setReadOnly(false);
                setRow({});
              }}
            >
              申请
            </Button>
          </Space>
        }
        toolBarRender={() => [<></>]}
        request={(params) => {
          setLoading(true);
          const formParams = { ...formRef?.current?.getFieldsValue() };
          const { applyDate, reviewDate, ...rest } = formParams;
          let queryParams = {
            ...rest,
            pageNum: params.current ? params.current : 0,
            pageSize: params.pageSize ? params.pageSize : 20,
          };
          if (applyDate) {
            queryParams.submitTimeStart = getFormatDate(applyDate[0], 'YYYY-MM-DD') + ' 00:00:00';
            queryParams.submitTimeEnd = getFormatDate(applyDate[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          if (reviewDate) {
            queryParams.approverTimeStart =
              getFormatDate(reviewDate[0], 'YYYY-MM-DD') + ' 00:00:00';
            queryParams.approverTimeEnd = getFormatDate(reviewDate[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          return getAbnormalManage(queryParams);
        }}
      />
      {/* {applyModalOpen ? <AbnormalApply {...applyProps} /> : null} */}
      <AbnormalApply {...applyProps} />
    </GridContent>
  );
};

export default Index;
