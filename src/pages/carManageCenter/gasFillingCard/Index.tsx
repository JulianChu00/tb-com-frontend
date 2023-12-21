import React, { useEffect, useState } from 'react';
import ProTable from '@ant-design/pro-table';
import { PAGE_PROPS } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Modal, Tag } from 'antd';
import { ExclamationCircleOutlined, SettingOutlined } from '@ant-design/icons';
import styles from '../carManage.less';
import AddForm from './AddForm';
import BindCar from '../components/BindCar';
import UploadModal from '../components/UploadModal';
const { confirm } = Modal;
export default function Index() {
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [uploadVisible, setUploadVisible] = useState(false); //导入

  const columns = [
    {
      title: '卡号',
      key: 'orderType',
      dataIndex: 'orderType',
    },
    {
      title: '期初余额',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '预估加油累计金额',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '预估余额',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '月结对账累计金额',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '月结对账余额',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
      renderText: (text: number) => {
        // 预估的金额与月结对账金额不一致时，对账金额的数字标红
        return <span>{text}</span>;
      },
    },
    {
      title: '卡状态',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
      render: (text: number) => {
        // 正常：#87d068、挂失:#f50、注销:default，
        return <Tag color="#f50">#f50</Tag>;
      },
    },
    {
      title: '卡内积分',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '所属车辆',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
    },
    {
      title: '车型',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '发售公司',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'select',
    },
    {
      title: '最近一次充值',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '最近一次充值时间段',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '最近一次加油',
      key: 'orderType',
      search: false,
      dataIndex: 'orderType',
    },
    {
      title: '备注',
      key: 'orderType',
      dataIndex: 'orderType',
      search: false,
    },
    {
      title: '创建时间',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'dateRange',
    },
    {
      title: '分配日期',
      key: 'orderType',
      dataIndex: 'orderType',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: '操作',
      key: 'action',
      search: false,
      dataIndex: 'action',
      render: () => {
        return (
          <>
            <Button type="link">加油记录</Button>
            <Button type="link">交易记录</Button>
          </>
        );
      },
    },
  ];
  const refreshData = () => {};
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };
  const downLoadData = () => {};
  const handleUnBind = () => {
    confirm({
      title: '确认解除绑定',
      icon: <ExclamationCircleOutlined />,
      content: '确认接触则将选择的卡绑定的车辆进行清空处理，请确认！',
      cancelText: '取消',
      okText: '确定',
      onOk() {
        console.log('OK');
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const addFormProps = {
    addFormVisible,
    editItem,
    setEditItem,
    setAddFormVisible,
    refreshData,
  };
  const bindProps = {
    visible: bindCarVisible,
    editItem,
    setEditItem,
    setVisible: setBindCarVisible,
    refreshData,
  };
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {},
    selectedRowKeys: selectRowKey,
  };
  const uploadProps = {
    uploadVisible,
    setUploadVisible,
    hideMonth: true,
  };
  return (
    <>
      {addFormVisible ? <AddForm {...addFormProps} /> : ''}
      {bindCarVisible ? <BindCar {...bindProps} /> : ''}
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}

      <ProTable
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        rowSelection={{
          ...rowSelection,
          type: 'checkbox',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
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
          <Tooltip title="自定义列">
            <Popconfirm
              key="setting"
              icon={<></>}
              placement="bottomRight"
              showCancel={false}
              title={
                <Transfer
                  dataSource={columns}
                  listStyle={{ height: 470, width: 220 }}
                  titles={['显示列', '隐藏列']}
                  targetKeys={targetKeys}
                  onChange={onTransferChange}
                  render={(item) => item.title}
                />
              }
            >
              <Button type="link" size="large" icon={<SettingOutlined />} />
            </Popconfirm>
          </Tooltip>,
        ]}
        headerTitle={
          <Space>
            <Button
              key="create"
              type="primary"
              onClick={() => {
                setAddFormVisible(true);
              }}
            >
              新增
            </Button>
            <Button key="edit" type="primary">
              修改
            </Button>
            <Button key="delete" type="primary">
              删除
            </Button>
            <Button key="unbind" danger onClick={handleUnBind}>
              解除绑定
            </Button>
            <Button key="top-up" onClick={() => setUploadVisible(true)}>
              批量充值(分配)金额
            </Button>
            <Space size="large">
              <div>
                <span className={styles.statisticTitle}>总消费金额：</span>
                <span className={styles.statisticValue}>232332</span>
              </div>
              <div>
                <span className={styles.statisticTitle}>累计充值金额：</span>
                <span className={styles.statisticValue}>232332</span>
              </div>
              <div>
                <span className={styles.statisticTitle}>总余额：</span>
                <span className={styles.statisticValue}>232332</span>
              </div>
            </Space>
          </Space>
        }
      />
    </>
  );
}
