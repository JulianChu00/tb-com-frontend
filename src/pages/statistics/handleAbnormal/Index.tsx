import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { ProFormInstance } from '@ant-design/pro-form';
import { getOrderList } from '@/services/Logistics';
import { DATE_RANGE, docType, MAX_LENGTH, PAGE_PROPS } from '@/utils/common';
import { getFormatDate } from '@/utils/utils';
import { Space, Button, message, Popconfirm, Modal, Input, Tag } from 'antd';
import { getOwnRoleRegionList } from '@/services/Common';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { GridContent } from '@ant-design/pro-layout';
import AbnormalApply from './components/AbnormalApply';
const { confirm } = Modal;
const { TextArea } = Input;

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
  useEffect(() => {
    getUserRegionList();
  }, []);
  const reviewConfirm = (e: any) => {
    console.log(e);
    message.success('Click on Yes');
    setConfirmLoading(true);

    setTimeout(() => {
      setOpen(false);
      setConfirmLoading(false);
    }, 2000);
  };

  const cancel = (e: any) => {
    console.log(e);
    message.error('Click on No');
    setOpen(false);
  };
  const showPromiseConfirm = () => {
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
        />
      ),
      onOk() {
        return new Promise((resolve, reject) => {
          setTimeout(Math.random() > 0.5 ? resolve : reject, 1000);
        }).catch(() => console.log('Oops errors!'));
      },
      onCancel() {},
    });
  };
  const info = () => {
    Modal.info({
      title: '驳回原因',
      content: <div>不合理</div>,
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
      dataIndex: 'deptNo',
      key: 'deptNo',
      valueType: 'select',
      valueEnum: formatDept(deptList),
    },
    {
      title: '申请人员',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'applyPerson',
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
      dataIndex: 'applyDate',
      key: 'applyDate',
      valueType: 'dateRange',
      render: (text: any, record: any) => {
        return <span style={{ fontSize: 12 }}>{getFormatDate(text)}</span>;
      },
    },
    {
      title: '单据类型',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'docType',
      key: 'docType',
      valueType: 'select',
      valueEnum: docType,
    },
    {
      title: '单据号',
      width: 150,
      ellipsis: true,
      align: 'center',
      key: 'docNo',
      dataIndex: 'docNo',
    },
    {
      title: '用户名称',
      width: 150,
      ellipsis: true,
      align: 'center',
      key: 'username',
      dataIndex: 'username',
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
      dataIndex: 'reviewDate',
      key: 'reviewDate',
      valueType: 'dateRange',
      render: (text: any, record: any) => {
        return <span style={{ fontSize: 12 }}>{getFormatDate(text)}</span>;
      },
    },
    {
      title: '审批人',
      width: 150,
      ellipsis: true,
      align: 'center',
      key: 'reviewer',
      dataIndex: 'reviewer',
      trim: true,
    },
    {
      title: '状态',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'status',
      search: false,
      render: (text: any, { status }: any) => {
        return <Tag color={status == '通过' ? 'success' : 'error'}>{status}</Tag>;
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
    {
      title: '操作',
      width: 150,
      ellipsis: true,
      align: 'center',
      dataIndex: 'action',
      search: false,
      fixed: 'right',
      render: () => {
        return (
          <Space>
            <Popconfirm
              title="确认审核通过吗?"
              visible={open}
              okButtonProps={{ loading: confirmLoading }}
              onConfirm={reviewConfirm}
              onCancel={cancel}
            >
              <Button type="link" onClick={() => setOpen(true)}>
                通过
              </Button>
            </Popconfirm>
            <Button type="link" danger onClick={showPromiseConfirm}>
              驳回
            </Button>
            <Button type="link" onClick={info}>
              查看
            </Button>
          </Space>
        );
      },
    },
  ];
  const applyProps = {
    applyModalOpen,
    setApplyModalOpen,
  };
  return (
    <GridContent>
      <ProTable
        columns={columns}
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
            <Button key="merge" type="primary" onClick={() => setApplyModalOpen(true)}>
              申请
            </Button>
          </Space>
        }
        toolBarRender={() => [<></>]}
        request={(params) => {
          setLoading(true);
          const formParams = { ...formRef?.current?.getFieldsValue() };
          console.log(params, formParams);
          return {
            success: true,
            data: [
              {
                id: 1,
                deptNo: 201,
                applyPerson: '张飞',
                applyDate: '2023-10-18',
                docType: 'order',
                docNo: '1111111',
                username: '管理员',
                reviewDate: '2023-10-18',
                reviewer: '谷昌洋',
                status: '待审批',
                createTime: '2023-10-18',
              },
            ],
            total: 200,
          };
        }}
      />
      <AbnormalApply {...applyProps} />
    </GridContent>
  );
};

export default Index;
