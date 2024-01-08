/*
 * @fileTile:
 * @Description: ETC卡管理
 * @Autor: zsf
 * @Date: 2023-12-21 11:30:48
 * @LastEditTime: 2023-12-21 15:26:49
 */
import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { cardStatusColor, DATE_RANGE, PAGE_PROPS } from '@/utils/common';
import {
  Button,
  Form,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Space,
  Tag,
  Tooltip,
  Transfer,
} from 'antd';
import { ExclamationCircleOutlined, SettingOutlined } from '@ant-design/icons';
import styles from '../carManage.less';
import commonStyles from '@/pages/commonStyle.less';
import BindCar from '../components/BindCar';
import AddForm from './AddForm';
import { getFormatDate } from '@/utils/utils';
const { confirm } = Modal;
export default function Index() {
  const [form] = Form.useForm();
  const ref = useRef<ActionType>();
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [carInfo, setCarInfo] = useState([]);
  const [fillLoading, setFillLoading] = useState<any>(false);
  const [rechargeAmount, setRechargeAmount] = useState<any>([]);
  const [curRow, setCurRow] = useState({});
  const [farmValue, setFarmValue] = useState([]);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const columns = [
    {
      title: '序号',
      key: 'index',
      dataIndex: 'index',
      search: false,
      width: 60,
      ellipsis: true,
      render: (_, record, $index) => {
        return <span>{$index + 1}</span>;
      },
      align: 'center',
    },
    {
      title: '卡类型',
      key: 'cardType',
      dataIndex: 'cardType',
      valueType: 'select',
      valueEnum: {
        1: '记账卡',
        2: '储值卡（借记卡）',
        3: '信用卡联名通行卡',
      },
      hideInTable: true,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '卡号',
      key: 'cardNo',
      dataIndex: 'cardNo',
      width: 160,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '持卡人',
      key: 'cardholder',
      dataIndex: 'cardholder',
      hideInTable: true,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '有效期',
      key: 'validityPeriod',
      dataIndex: 'validityPeriod',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 120,
      ellipsis: true,
      align: 'center',
      render: (text: any, { validityPeriod }: any) => {
        const date = validityPeriod.split('～');
        return (
          <>
            <div style={{ fontSize: 12 }}>{validityPeriod}</div>
          </>
        );
      },
    },
    {
      title: '卡状态',
      key: 'cardStatus',
      dataIndex: 'cardStatus',
      valueType: 'select',
      valueEnum: {
        1: '正常',
        2: '挂失',
        3: '注销',
      },
      width: 90,
      ellipsis: true,
      align: 'center',
      render: (text: number, { cardStatus }) => {
        // 正常：#87d068、挂失:#f50、注销:default，
        return <span style={{ color: cardStatusColor[cardStatus] }}>{cardStatus}</span>;
      },
    },
    {
      title: '所属车辆',
      key: 'belongCar',
      dataIndex: 'belongCar',
      valueType: 'select',
      valueEnum: {
        1: '苏A12345',
        2: '苏B12345',
      },
      width: 100,
      ellipsis: true,
      align: 'center',
      render: (_, { belongCar }) => {
        if (belongCar) {
          return <span>{belongCar}</span>;
        }
        return (
          <Button
            type="link"
            size="small"
            style={{ textDecoration: 'underline' }}
            onClick={() => setBindCarVisible(true)}
          >
            待绑定
          </Button>
        );
      },
    },
    {
      title: '车型',
      key: 'carType',
      search: false,
      dataIndex: 'carType',
      width: 100,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '最近一次使用',
      key: 'lastUse',
      search: false,
      dataIndex: 'lastUse',
      width: 100,
      ellipsis: true,
      align: 'center',
      render: (text: any, { lastUse }: any) => {
        const date = getFormatDate(lastUse).split(' ');
        return (
          <>
            <span style={{ fontSize: 12 }}>{date[0]}</span>
            <br />
            <span style={{ fontSize: 12 }}>{date[1]}</span>
          </>
        );
      },
    },
    {
      title: '备注',
      key: 'remark',
      dataIndex: 'remark',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '创建时间',
      key: 'creatTime',
      dataIndex: 'creatTime',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 100,
      ellipsis: true,
      align: 'center',
      render: (text: any, { creatTime }: any) => {
        const date = getFormatDate(creatTime).split(' ');
        return (
          <>
            <span style={{ fontSize: 12 }}>{date[0]}</span>
            <br />
            <span style={{ fontSize: 12 }}>{date[1]}</span>
          </>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      search: false,
      dataIndex: 'action',
      width: 100,
      ellipsis: true,
      align: 'center',
      fixed: 'right',
      render: () => {
        return (
          <>
            <Button type="link" size="small">
              交易记录
            </Button>
          </>
        );
      },
    },
  ];
  const handleUnBind = () => {
    confirm({
      title: '确认解除绑定',
      centered: true,
      icon: <ExclamationCircleOutlined />,
      content: '确认解除则将选择的卡绑定的车辆进行清空处理，请确认！',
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
  const onRechargeFinish = (values) => {
    console.log(values);
  };
  // 选择车辆后回调
  const onCarChange = (car: any) => {
    setCarInfo(car);
  };
  // 补充信息确认
  const onFillFinish = (values: any) => {
    console.log(values);
    const { orderVehicle } = values;
    if (!orderVehicle?.[0]?.carNo) {
      message.warning('请补充信息');
      return;
    }
    // setFillLoading(true);
    // const params = {};
    // if (orderVehicle?.[0]?.carNo) params.orderVehicle = orderVehicle;
    // preOrderEditInfo(params)
    //   .then((res: any) => {
    //     if (res.code == 200) {
    //       message.success('补充信息成功');
    //       setBindCarVisible(false);
    //       refreshData();
    //     } else {
    //       message.error(res.msg);
    //     }
    //   })
    //   .finally(() => {
    //     setFillLoading(false);
    //   });
  };
  // 关联猪场确认
  const handleOk = () => {
    if (!farmList?.length) {
      message.error('请选择关联猪场');
      return;
    }
    setConfirmLoading(true);
    const addFarmList = farmList?.map((val: any) => {
      val?.shift();
      const it = val[val.length - 1] || {};
      return { ...it };
    });
    // const params = {
    //   addFarmList,
    //   userId: curRow?.userId,
    //   userName: curRow?.userName,
    // };
    // addSysUserFarmRoleRel(params)
    //   .then((res) => {
    //     if (res.code !== 200) {
    //       message.error(res.msg);
    //       return;
    //     }
    //     setIsModalOpen(false);
    //     message.success('操作成功');
    //     refreshData();
    //   })
    //   .finally(() => setConfirmLoading(false));
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };
  const downLoadData = () => {};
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
    fillLoading,
    setFillLoading,
    refreshData,
    onFillFinish,
    onCarChange,
  };
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  return (
    <>
      <AddForm {...addFormProps} />
      <BindCar {...bindProps} />
      <Modal
        title="批量充值（分配）金额"
        destroyOnClose={true}
        visible={isModalOpen}
        centered={true}
        footer={null}
        onCancel={handleCancel}
      >
        <Form labelAlign="right" labelWrap form={form} onFinish={onRechargeFinish}>
          <Form.Item
            label="请输入需要充值的金额"
            name="rechargeAmount"
            rules={[{ required: true, message: '请输入需要充值的金额' }]}
          >
            <InputNumber
              style={{ width: 200 }}
              controls={false}
              precision={0}
              maxLength={100}
              placeholder="请输入金额"
              addonAfter="元"
            />
          </Form.Item>
          <div style={{ color: 'rgb(226, 23, 23)', marginBottom: 14 }}>
            *充值扣减请输入负数，确认即完成充值操作
          </div>
          <div style={{ textAlign: 'right' }}>
            <Button onClick={handleCancel} style={{ marginRight: 5 }}>
              取消
            </Button>
            <Button loading={confirmLoading} type="primary" htmlType="submit">
              确认
            </Button>
          </div>
        </Form>
      </Modal>

      <ProTable
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        actionRef={ref}
        rowSelection={rowSelection}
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
          <Tooltip title="自定义列" key="setting">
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
            <Button key="top-up" onClick={() => setIsModalOpen(true)}>
              充值(分配)金额
            </Button>
            <Space size="large">
              <div>
                <span className={styles.statisticTitle}>总消费金额：</span>
                <span className={styles.statisticValue}>232332</span>
              </div>
              <div>
                <span className={styles.statisticTitle}>储值账户余额：</span>
                <span className={styles.statisticValue}>232332</span>
              </div>
            </Space>
          </Space>
        }
        request={(params) => {
          //     setLoading(true);
          //     const {
          //       current,
          //       pageSize,
          //     } = params;
          //     const newParams = {
          //       pageNum: current,
          //       pageSize,
          //     };
          return {
            data: [
              {
                id: 1,
                initBalance: 80000,
                costAmount: 30000,
                estimatedBalance: 50000,
                monthlyCostAmount: 150000,
                monthlyReconciliationBalance: 70000,
                cardIntegral: 2000,
                saleCompany: '中石化',
                lastRecharge: '2024-01-04 08:40:32',
                lastRechargePeriod: '2024-01-04～2024-01-05',
                lastRefuel: '2024-01-04 08:40:32',
                assignDate: '2024-01-01 08:40:32',
                cardType: '借记卡',
                cardNo: '5632214254564234',
                cardholder: '谷昌洋',
                validityPeriod: '2023-10～2055-12',
                cardStatus: '正常',
                belongCar: '苏A12345',
                carType: '9.6米恒温车',
                lastUse: '2024-01-04 08:40:32',
                remark: '谷昌洋666',
                creatTime: '2024-01-03 08:40:32',
              },
              {
                id: 2,
                initBalance: 80000,
                costAmount: 30000,
                estimatedBalance: 50000,
                monthlyCostAmount: 150000,
                monthlyReconciliationBalance: 70000,
                cardIntegral: 2000,
                saleCompany: '中石化',
                lastRecharge: '2024-01-04 08:40:32',
                lastRechargePeriod: '2024-01-04～2024-01-05',
                lastRefuel: '2024-01-04 08:40:32',
                assignDate: '2024-01-01 08:40:32',
                cardType: '借记卡',
                cardNo: '5632214254564234',
                cardholder: '谷昌洋',
                validityPeriod: '2023-10～2055-12',
                cardStatus: '挂失',
                belongCar: '',
                carType: '9.6米恒温车',
                lastUse: '2024-01-04 08:40:32',
                remark: '谷昌洋666',
                creatTime: '2024-01-03 08:40:32',
              },
            ],
            success: true,
            total: 2,
          };
        }}
        // request={(params) => {
        //     setLoading(true);
        //     const {
        //       current,
        //       pageSize,
        //     } = params;
        //     const newParams = {
        //       pageNum: current,
        //       pageSize,
        //     };
        //     return queryAuditList(newParams);
        //   }}
      />
    </>
  );
}
