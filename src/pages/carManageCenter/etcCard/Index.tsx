/*
 * @fileTile:
 * @Description: ETC卡管理
 * @Autor: zsf
 * @Date: 2023-12-21 11:30:48
 * @LastEditTime: 2024-02-01 16:58:41
 */
import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import {
  cardStatusColor,
  DATE_RANGE,
  etcCardDisplayColumns,
  ETC_CARD_EXPORT_COMMON,
  PAGE_PROPS,
} from '@/utils/common';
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
import {
  exportData,
  getCurrentDate,
  getFormatDate,
  getResidueHeightByDOMRect,
  hideColumns,
  limitTwoDecimal,
} from '@/utils/utils';
import { getCarList } from '@/services/Basic';
import {
  bindEtcCar,
  delEtcCard,
  getEtcBalance,
  getEtcCardDetail,
  getEtcCardList,
  rechargeEtcAmount,
  unbindEtcCar,
} from '@/services/CarCenter';
import type { ProFormInstance } from '@ant-design/pro-form';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import { cloneDeep, differenceBy, differenceWith } from 'lodash';
const { confirm } = Modal;
export default function Index() {
  const [form] = Form.useForm();
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [editRowItem, setEditRowItem] = useState({}); //要修改的数据
  const [carInfo, setCarInfo] = useState([]);
  const [fillLoading, setFillLoading] = useState<any>(false);
  const [rechargeAmount, setRechargeAmount] = useState<any>([]);
  const [farmValue, setFarmValue] = useState([]);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const [searchLoading, setSearchLoading] = useState(false); // 所有车牌号loading
  const [fuelCardStateOptions, setFuelCardStateOptions] = useState([]);
  const [carTypeOptions, setCarTypeOptions] = useState([]);
  const [actionType, setActionType] = useState('add');
  const [curRowItem, setCurRowItem] = useState({}); // 需要绑定车辆的选中数据
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [queryParams, setQueryParams] = useState<any>({}); //查询参数
  const [balance, setBalance] = useState<any>({}); // 余额
  const [yData, setYData] = useState(300); //table 纵向滚动距离

  const columns = [
    {
      title: '序号',
      key: 'index',
      dataIndex: 'index',
      search: false,
      width: 60,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'index'),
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
      fieldProps: {
        options: carTypeOptions,
        fieldNames: { label: 'dictLabel', value: 'dictValue' },
        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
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
      hideInTable: hideColumns(displayColumns, 'cardNo'),
    },
    {
      title: '持卡人',
      key: 'mainDriver',
      dataIndex: 'mainDriver',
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
      hideInTable: hideColumns(displayColumns, 'validityPeriod'),
      render: (text: any, { validityPeriodStart, validityPeriodEnd }: any) => {
        if (!validityPeriodStart && !validityPeriodEnd) {
          return <span>-</span>;
        }
        return (
          <>
            <div style={{ fontSize: 12 }}>{validityPeriodStart || '-'}</div>
            <div style={{ fontSize: 12 }}>～</div>
            <div style={{ fontSize: 12 }}>{validityPeriodEnd || '-'}</div>
          </>
        );
      },
    },
    {
      title: '卡状态',
      key: 'cardStateCode',
      dataIndex: 'cardState',
      valueType: 'select',
      fieldProps: {
        options: fuelCardStateOptions,
        fieldNames: { label: 'dictLabel', value: 'dictValue' },
        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'cardState'),
      render: (text: number, { cardState }) => {
        // 正常：#87d068、挂失:#f50、注销:default，
        return <span style={{ color: cardStatusColor[cardState] }}>{cardState}</span>;
      },
    },
    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      valueType: 'select',
      fieldProps: {
        loading: searchLoading,
        options: allPlateNumber,
        fieldNames: { label: 'plateNumber', value: 'plateNumber' },
        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      width: 100,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'plateNumber'),
      render: (_, record) => {
        if (record.plateNumber) {
          return <span>{record.plateNumber}</span>;
        }
        return (
          <Button
            type="link"
            size="small"
            style={{ textDecoration: 'underline' }}
            onClick={() => {
              setCurRowItem(record);
              setBindCarVisible(true);
            }}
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
      dataIndex: 'carTypeDesc',
      width: 100,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'carTypeDesc'),
    },
    {
      title: '最近一次使用',
      key: 'lastUseTime',
      search: false,
      dataIndex: 'lastUseTime',
      width: 100,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'lastUseTime'),
      render: (text: any, { lastUseTime }: any) => {
        if (!lastUseTime) {
          return <span>-</span>;
        }
        const date = getFormatDate(lastUseTime)?.split(' ') || [];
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
      hideInTable: hideColumns(displayColumns, 'remark'),
    },
    {
      title: '创建时间',
      key: 'createTime',
      dataIndex: 'createTime',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      search: false,
      width: 100,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'createTime'),
      render: (text: any, { createTime }: any) => {
        if (!createTime) {
          return <span>-</span>;
        }
        const date = getFormatDate(createTime).split(' ');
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
      hideInTable: hideColumns(displayColumns, 'action'),
      render: (_, { cardNo }) => {
        return (
          <>
            <Button
              type="link"
              size="small"
              href={`${location.origin}/#/carCenter/roadTollMonthly?cardNo=${cardNo}`}
              target="_blank"
            >
              交易记录
            </Button>
          </>
        );
      },
    },
  ];
  const getDisplayCol = () => {
    listByTableName({ tableName: 't_etc_card' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(etcCardDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : etcCardDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(etcCardDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { fuel_card_state = [], card_type = [] } = allDicts;
    setFuelCardStateOptions(fuel_card_state);
    setCarTypeOptions(card_type);
  };
  const getAllCar = () => {
    setSearchLoading(true);
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 })
      .then((res: any) => {
        if (res.success) {
          const data = res.data?.filter((val: any) => val.carAttributeCode == 2);
          setAllPlateNumber(data || []);
        }
      })
      .finally(() => {
        setSearchLoading(false);
      });
  };
  useEffect(() => {
    getDisplayCol();
    getListByDict();
    getAllCar();
    setTimeout(() => {
      setYData(getResidueHeightByDOMRect());
    }, 0);
  }, []);
  const handleDelEtcCard = () => {
    if (!selectRowItem?.length) {
      message.error('请至少勾选一条数据');
      return;
    }
    confirm({
      title: '确认删除',
      icon: <ExclamationCircleOutlined />,
      content: '将删除所选择的ETC卡，请确认！',
      cancelText: '取消',
      okText: '确定',
      onOk() {
        setLoading(true);
        const params = selectRowItem.map((val: any) => val.id);
        delEtcCard(params)
          .then((res: any) => {
            if (res.code !== 200) {
              message.error(res.msg);
              return;
            }
            message.success('删除成功');
            refreshData();
          })
          .catch((err) => {
            message.error(err);
          })
          .finally(() => {
            setLoading(false);
          });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const handleUnBind = () => {
    if (!selectRowItem?.length) {
      message.error('请至少勾选一条数据');
      return;
    }
    confirm({
      title: '确认解除绑定',
      icon: <ExclamationCircleOutlined />,
      content: '确认解除则将选择的卡绑定的车辆进行清空处理，请确认！',
      cancelText: '取消',
      okText: '确定',
      onOk() {
        setLoading(true);
        const params = selectRowItem.map((val: any) => val.id);
        unbindEtcCar(params)
          .then((res: any) => {
            if (res.code !== 200) {
              message.error(res.msg);
              return;
            }
            message.success('解除绑定成功');
            refreshData();
          })
          .catch((err) => {
            message.error(err);
          })
          .finally(() => {
            setLoading(false);
          });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const handleRecharge = () => {
    setIsModalOpen(true);
  };
  const onRechargeFinish = (values) => {
    setConfirmLoading(true);
    const params = { amount: values.rechargeAmount };
    rechargeEtcAmount(params)
      .then((res: any) => {
        if (res.code == 200) {
          message.success('批量充值成功');
          setIsModalOpen(false);
          refreshData();
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => {
        setConfirmLoading(false);
      });
  };
  // 选择车辆后回调
  const onCarChange = (car: any) => {
    setCarInfo(car);
  };
  // 补充信息确认
  const onFillFinish = (values: any) => {
    const { orderVehicle } = values;
    if (!orderVehicle?.[0]?.carNo) {
      message.warning('请补充信息');
      return;
    }
    setFillLoading(true);
    const { carNo: plateNumber } = orderVehicle[0];
    // const params = {};
    bindEtcCar({ plateNumber, id: curRowItem.id })
      .then((res: any) => {
        if (res.code == 200) {
          message.success('绑定成功');
          setBindCarVisible(false);
          refreshData();
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => {
        setFillLoading(false);
      });
  };

  const handleCancel = () => {
    form.resetFields();
    setIsModalOpen(false);
  };
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = etcCardDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 't_etc_card',
      columnList: new_displayColumns,
    };
    dynamicTableSave(params).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg);
        return;
      }
      message.success(res.msg);
    });
  };
  const downLoadData = () => {
    const targetItem = etcCardDisplayColumns.filter((val: any) => targetKeys.includes(val.key));
    const new_list = differenceWith(
      ETC_CARD_EXPORT_COMMON,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    const newParams = cloneDeep(queryParams);
    newParams.pageSize = 99999999;
    newParams.pageNum = 1;
    newParams.columnList = new_list;
    setExportLoading(true);
    let params = newParams;
    if (selectRowKey && selectRowKey.length) {
      params = {
        idList: selectRowKey,
        columnList: new_list,
      };
    }
    exportData(
      '/logistics/etcCard/export',
      { ...params },
      setExportLoading,
      `ETC卡管理-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  const handleEditEtcCard = () => {
    setLoading(true);
    getEtcCardDetail({ id: selectRowKey[0] })
      .then((res: any) => {
        if (res.code != 200) {
          message.error(res.msg);
          return;
        }
        setAddFormVisible(true);
        setEditRowItem(res.data);
      })
      .catch((err) => {
        message.error(err);
      })
      .finally(() => setLoading(false));
  };
  const addFormProps = {
    addFormVisible,
    editItem: editRowItem,
    setAddFormVisible,
    refreshData,
    allPlateNumber,
    actionType,
  };
  const bindProps = {
    visible: bindCarVisible,
    setVisible: setBindCarVisible,
    fillLoading,
    setFillLoading,
    refreshData,
    onFillFinish,
    onCarChange,
  };
  const rowSelection = {
    fixed: true,
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  return (
    <>
      {addFormVisible ? <AddForm {...addFormProps} /> : null}
      {bindCarVisible ? <BindCar {...bindProps} /> : null}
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
              min={0}
              stringMode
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
        scroll={{ x: 1200, y: yData }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        actionRef={ref}
        formRef={formRef}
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
                  dataSource={etcCardDisplayColumns}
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
                setActionType('add');
                setEditRowItem({});
                setAddFormVisible(true);
              }}
            >
              新增
            </Button>
            <Button
              key="edit"
              type="primary"
              disabled={selectRowItem.length > 1}
              onClick={() => {
                if (!selectRowItem?.length) {
                  message.error('请勾选一条数据');
                  return;
                }
                setActionType('edit');
                handleEditEtcCard();
              }}
            >
              修改
            </Button>
            <Button key="delete" type="primary" onClick={handleDelEtcCard}>
              删除
            </Button>
            <Button key="unbind" danger onClick={handleUnBind}>
              解除绑定
            </Button>
            <Button key="top-up" onClick={handleRecharge}>
              充值(分配)金额
            </Button>
            <Space size="large">
              <div>
                <span className={styles.statisticTitle}>总消费金额：</span>
                <span className={styles.statisticValue}>
                  {limitTwoDecimal(balance?.cardBalanceVo?.sumEtcToll || 0)}
                </span>
              </div>
              <div>
                <span className={styles.statisticTitle}>储值账户余额：</span>
                <span className={styles.statisticValue}>
                  {limitTwoDecimal(balance?.cardBalanceVo?.sumInitBalance || 0)}
                </span>
              </div>
            </Space>
          </Space>
        }
        postData={(data) => {
          setLoading(false);
          return data;
        }}
        request={async (params) => {
          setSelectRowItem([]);
          setSelectRowKey([]);
          setEditRowItem({});
          setLoading(true);
          const formParams = { ...formRef?.current?.getFieldsValue() };
          // if (formParams.createTime) {
          //   formParams.unloadingTimeStart =
          //     getFormatDate(formParams.createTime[0], 'YYYY-MM-DD') + ' 00:00:00';
          //   formParams.unloadingTimeEnd =
          //     getFormatDate(formParams.createTime[1], 'YYYY-MM-DD') + ' 23:59:59';
          // }
          if (formParams.validityPeriod) {
            formParams.validityStart =
              getFormatDate(formParams.validityPeriod[0], 'YYYY-MM-DD') + ' 00:00:00';
            formParams.validityEnd =
              getFormatDate(formParams.validityPeriod[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          if (formParams.createTime) delete formParams.createTime;
          if (formParams.validityPeriod) delete formParams.validityPeriod;

          formParams.pageNum = params.current ? params.current : 0;
          formParams.pageSize = params.pageSize ? params.pageSize : 20;
          setQueryParams(formParams);
          const result = await getEtcCardList(formParams);
          setBalance(result?.exData || {});
          return result;
        }}
      />
    </>
  );
}
