import React, { useEffect, useRef, useState } from 'react';
import ProTable from '@ant-design/pro-table';
import {
  cardStatusColor,
  DATE_RANGE,
  fuelCardDisplayColumns,
  FUEL_CARD_EXPORT_COMMON,
  PAGE_PROPS,
  saleCompanyColor,
} from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Modal, Tag, message } from 'antd';
import { ExclamationCircleOutlined, SettingOutlined } from '@ant-design/icons';
import styles from '../carManage.less';
import AddForm from './AddForm';
import BindCar from '../components/BindCar';
import UploadModal from '../components/UploadModal';
import {
  exportData,
  getCurrentDate,
  getFormatDate,
  getResidueHeightByDOMRect,
  hideColumns,
  limitTwoDecimal,
} from '@/utils/utils';
import type { ActionType } from '@ant-design/pro-table';
import {
  addFuelCard,
  delFuelCard,
  editFuelCard,
  fuelCardImport,
  getFuelCardDetail,
  getFuelCardList,
  getMerSumBalance,
  unbindFuelCard,
} from '@/services/CarCenter';
import type { ProFormInstance } from '@ant-design/pro-form';
import { getCarList, getDriverBindInfo } from '@/services/Basic';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import type { TransferItem } from 'antd/lib/transfer';
import { cloneDeep, differenceBy, differenceWith } from 'lodash';
import moment from 'moment';
const { confirm } = Modal;
export default function Index() {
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
  const [uploadVisible, setUploadVisible] = useState(false); //导入
  const [carInfo, setCarInfo] = useState([]);
  const [fillLoading, setFillLoading] = useState<any>(false);
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const [searchLoading, setSearchLoading] = useState(false); // 所有车牌号loading
  const [fuelCardStateOptions, setFuelCardStateOptions] = useState([]);
  const [actionType, setActionType] = useState('add');
  const [curRowItem, setCurRowItem] = useState({}); // 需要绑定车辆的选中数据
  const [balance, setBalance] = useState({}); // 需要绑定车辆的选中数据
  const [saleCompanyOptions, setSaleCompanyOptions] = useState([]);
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [queryParams, setQueryParams] = useState<any>({}); //查询参数 loading
  const [importLoading, setImportLoading] = useState<any>(false); // 导入loading
  const [yData, setYData] = useState(300); //table 纵向滚动距离

  const columns = [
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
      title: '期初余额',
      key: 'initBalance',
      search: false,
      dataIndex: 'initBalance',
      width: 90,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'initBalance'),
      render: (_, { initBalance }) => {
        return (
          <span style={{ color: '#1f87f5', fontWeight: 600 }}>
            {limitTwoDecimal(initBalance ?? 0)}
          </span>
        );
      },
    },
    {
      title: (
        <>
          <div>预估加油</div>
          <div>累计金额</div>
        </>
      ),
      key: 'costAmount',
      search: false,
      dataIndex: 'costAmount',
      width: 90,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'costAmount'),
      render: (_, { costAmount }) => {
        return (
          <span style={{ color: '#1f87f5', fontWeight: 600 }}>
            {limitTwoDecimal(costAmount ?? 0)}
          </span>
        );
      },
    },
    {
      title: '预估余额',
      key: 'cardBalance',
      search: false,
      dataIndex: 'cardBalance',
      width: 90,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'cardBalance'),
      render: (_, { cardBalance }) => {
        return (
          <span style={{ color: '#1f87f5', fontWeight: 600 }}>
            {limitTwoDecimal(cardBalance ?? 0)}
          </span>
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
      title: '卡内积分',
      key: 'cardPoints',
      search: false,
      dataIndex: 'cardPoints',
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'cardPoints'),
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
      dataIndex: 'carType',
      width: 120,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'carType'),
    },
    {
      title: '发售公司',
      key: 'saleCompanyCode',
      dataIndex: 'saleCompany',
      valueType: 'select',
      fieldProps: {
        options: saleCompanyOptions,
        fieldNames: { label: 'dictLabel', value: 'dictValue' },
        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'saleCompany'),
      render: (text: number, { saleCompany }) => {
        // 正常：#87d068、挂失:#f50、注销:default，
        return <Tag color={saleCompanyColor[saleCompany]}>{saleCompany}</Tag>;
      },
    },
    {
      title: '最近一次充值',
      key: 'lastRechargeTime',
      search: false,
      dataIndex: 'lastRechargeTime',
      width: 110,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'lastRechargeTime'),
      render: (text: any, { lastRechargeTime }: any) => {
        if (!lastRechargeTime) {
          return <span>-</span>;
        }
        const date = getFormatDate(lastRechargeTime).split(' ');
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
      title: (
        <>
          <div>最近一次充值</div>
          <div>时间段</div>
        </>
      ),
      key: 'lastRechargePeriod',
      search: false,
      dataIndex: 'lastRechargePeriod',
      width: 110,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'lastRechargePeriod'),
      render: (text: any, { rechargeStartTime, rechargeEndTime }: any) => {
        if (!rechargeStartTime && !rechargeEndTime) {
          return <span>-</span>;
        }
        return (
          <>
            <div style={{ fontSize: 12 }}>{moment(rechargeStartTime).format('YYYY-MM-DD')}</div>
            <div style={{ fontSize: 12 }}>-</div>
            <div style={{ fontSize: 12 }}>{moment(rechargeEndTime).format('YYYY-MM-DD')}</div>
          </>
        );
      },
    },
    {
      title: '最近一次加油',
      key: 'lastJyTransTime',
      search: false,
      dataIndex: 'lastJyTransTime',
      width: 110,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'lastJyTransTime'),
      render: (text: any, { lastJyTransTime }: any) => {
        if (!lastJyTransTime) {
          return <span>-</span>;
        }
        const date = getFormatDate(lastJyTransTime).split(' ');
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
      title: '分配日期',
      key: 'assignDate',
      dataIndex: 'assignDate',
      valueType: 'dateRange',
      hideInTable: true,
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 110,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '操作',
      key: 'action',
      search: false,
      dataIndex: 'action',
      width: 180,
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
              href={`${location.origin}/#/carCenter/gasFillingRecord?cardNo=${cardNo}`}
              target="_blank"
            >
              加油记录
            </Button>
            <Button
              type="link"
              size="small"
              href={`${location.origin}/#/carCenter/gasCardMonthStatement?cardNo=${cardNo}`}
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
    listByTableName({ tableName: 't_fuel_card' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(fuelCardDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : fuelCardDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(fuelCardDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = fuelCardDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 't_fuel_card',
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
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { fuel_card_state = [], fuel_sale_company = [] } = allDicts;
    setFuelCardStateOptions(fuel_card_state);
    setSaleCompanyOptions(fuel_sale_company);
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
  const queryMerSumBalance = (formParams: any) => {
    getMerSumBalance(formParams).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg);
        return;
      }
      setBalance(res.data || {});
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
  const downLoadData = () => {
    const targetItem = fuelCardDisplayColumns.filter((val: any) => targetKeys.includes(val.key));
    const new_list = differenceWith(
      FUEL_CARD_EXPORT_COMMON,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    const newParams = cloneDeep(queryParams);
    newParams.pageSize = 99999999;
    newParams.pageNum = 1;
    newParams.columnList = new_list;
    setExportLoading(true);
    let params = queryParams;
    if (selectRowKey && selectRowKey.length) {
      params = {
        idList: selectRowKey,
        columnList: new_list,
      };
    }
    exportData(
      '/logistics/fuelCard/export',
      { ...params },
      setExportLoading,
      `加油卡管理-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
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
        unbindFuelCard(params)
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
  // 选择车辆后回调
  const onCarChange = (car: any) => {
    setCarInfo(car);
  };
  // 绑定车辆确认
  const onFillFinish = (values: any) => {
    const { orderVehicle } = values;
    if (!orderVehicle?.[0]?.carNo) {
      message.warning('请补充信息');
      return;
    }
    setFillLoading(true);
    const { carNo: plateNumber, carTypeCode, carTypeDesc } = orderVehicle[0];
    editFuelCard({ ...curRowItem, plateNumber, carTypeCode, carTypeDesc })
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
  const handleDelFuelCard = () => {
    if (!selectRowItem?.length) {
      message.error('请至少勾选一条数据');
      return;
    }
    confirm({
      title: '确认删除',
      icon: <ExclamationCircleOutlined />,
      content: '将删除所选择的加油卡，请确认！',
      cancelText: '取消',
      okText: '确定',
      onOk() {
        setLoading(true);
        const params = selectRowItem.map((val: any) => val.id);
        delFuelCard(params)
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
  const handleImportFile = (data: any) => {
    setImportLoading(true);
    fuelCardImport(data.formData)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error({
            content: res.data.map((it) => {
              return <div>{it}</div>;
            }),
          });
          return;
        }
        message.success('导入成功');
        setUploadVisible(false);
        refreshData();
      })
      .finally(() => setImportLoading(false));
  };
  const handleEditFuelCard = () => {
    setLoading(true);
    getFuelCardDetail({ id: selectRowKey[0] })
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
    refreshData,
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
  const uploadProps = {
    importLoading,
    uploadVisible,
    setUploadVisible,
    hideMonth: true,
    handleImportFile,
    configKey: 'fuel_recharge_import.excel',
  };
  return (
    <>
      {addFormVisible ? <AddForm {...addFormProps} /> : null}
      <BindCar {...bindProps} />
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}

      <ProTable
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200, y: yData }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        rowSelection={rowSelection}
        tableAlertRender={false}
        rowKey="id"
        actionRef={ref}
        formRef={formRef}
        postData={(data) => {
          setLoading(false);
          return data;
        }}
        request={(params) => {
          setSelectRowKey([]);
          setSelectRowItem([]);
          setEditRowItem({});
          setLoading(true);
          const formParams = { ...formRef?.current?.getFieldsValue() };
          if (formParams.assignDate) {
            formParams.rechargeStartTime =
              getFormatDate(formParams.assignDate[0], 'YYYY-MM-DD') + ' 00:00:00';
            formParams.rechargeEndTime =
              getFormatDate(formParams.assignDate[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          if (formParams.createTime) {
            formParams.createTimeStart =
              getFormatDate(formParams.createTime[0], 'YYYY-MM-DD') + ' 00:00:00';
            formParams.createTimeEnd =
              getFormatDate(formParams.createTime[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          if (formParams.createTime) delete formParams.createTime;
          if (formParams.assignDate) delete formParams.assignDate;

          formParams.pageNum = params.current ? params.current : 0;
          formParams.pageSize = params.pageSize ? params.pageSize : 20;
          setQueryParams(formParams);
          queryMerSumBalance(formParams);
          return getFuelCardList(formParams);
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
          <Tooltip title="自定义列" key="setting">
            <Popconfirm
              key="setting"
              icon={<></>}
              placement="bottomRight"
              showCancel={false}
              title={
                <Transfer
                  dataSource={fuelCardDisplayColumns}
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
                handleEditFuelCard();
              }}
            >
              修改
            </Button>
            <Button key="delete" type="primary" onClick={handleDelFuelCard}>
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
                <span className={styles.statisticValue}>{balance.sumCostAmount || 0}</span>
              </div>
              <div>
                <span className={styles.statisticTitle}>累计充值金额：</span>
                <span className={styles.statisticValue}>{balance.sumBalance || 0}</span>
              </div>
              <div>
                <span className={styles.statisticTitle}>总余额：</span>
                <span className={styles.statisticValue}>{balance.sumCardBalance || 0}</span>
              </div>
            </Space>
          </Space>
        }
      />
    </>
  );
}
