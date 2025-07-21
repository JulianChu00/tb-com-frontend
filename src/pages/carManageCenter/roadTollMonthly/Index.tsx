/*
 * @fileTile:
 * @Description: 过路费月结明细
 * @Autor: zsf
 * @Date: 2023-12-21 14:54:01
 * @LastEditTime: 2024-05-09 11:36:29
 */

import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import {
  DATE_RANGE,
  etcMonthSettleDisplayColumns,
  ETC_MONTH_SETTLE_EXPORT_COMMON,
  PAGE_PROPS,
  transactionTypeColor,
} from '@/utils/common';
import {
  Button,
  Popconfirm,
  Space,
  Tooltip,
  Transfer,
  Tag,
  Modal,
  DatePicker,
  Select,
  InputNumber,
  message,
  Table,
} from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import UploadModal from '../components/UploadModal';
import {
  exportData,
  getCurrentDate,
  getFormatDate,
  getMomentDate,
  getResidueHeightByDOMRect,
  hideColumns,
  limitTwoDecimal,
  replaceRouteUrl,
  useCallbackState,
} from '@/utils/utils';
import PaginationIndex from '@/pages/expense/components/PaginationIndex';
import moment from 'moment';
import {
  delEtcCard,
  delEtcTollSettleTransList,
  editEtcTollSettleTransList,
  etcSettleTransUpload,
  etcSettleTransUploadV2,
  etcSettleTransUploadDataSave,
  getEtcTollSettleTransList,
} from '@/services/CarCenter';
import { cloneDeep, differenceBy, differenceWith, filter } from 'lodash';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import type { TransferItem } from 'antd/lib/transfer';
import type { ProFormInstance } from '@ant-design/pro-form';
import EtcAbnormalModal from './AbnormalModal';
const { confirm } = Modal;
export default function Index(props: any) {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const { cardNo } = props.location.query; // url传递的参数
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editRowkey, setEditRowkey] = useState(''); //移入行标记
  const [selectRowKeys, setSelectRowKeys] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [uploadVisible, setUploadVisible] = useState(false); //导入
  const [uploadType, setUploadType] = useState(''); //导入类型
  const [configKey, setConfigKey] = useState(''); //导入类型
  const [initTableData, setInitTableData] = useState<any[]>([]); //初始化获取的表格数据
  const [tableData, setTableData] = useState<any[]>([]); //表格数据
  const [totalData, setTotalData] = useState(0); //表格总数
  const [totalRow, setTotalRow] = useState(0); // 合计行
  const [dataSourceOptions, setDataSourceOptions] = useState([]); // 合计行
  const [transTypeOptions, setTransTypeOptions] = useState([]); // 合计行
  const [paymentMethodTollOptions, setPaymentMethodTollOptions] = useState([]); // 合计行
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [yData, setYData] = useState(300); //table 纵向滚动距离
  const [importLoading, setImportLoading] = useState<any>(false); // 导入loading
  const [abnormalData, setAbnormalData] = useState<any>(false); // 异常数据
  const [abnormalVisible, setAbnormalVisible] = useState(false); //异常弹窗
  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });

  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { data_source = [], trans_type = [], payment_method_toll = [] } = allDicts;
    setDataSourceOptions(data_source);
    setTransTypeOptions(trans_type);
    setPaymentMethodTollOptions(payment_method_toll);
  };
  const getDisplayCol = () => {
    listByTableName({ tableName: 't_etc_month_settle' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(etcMonthSettleDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : etcMonthSettleDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(etcMonthSettleDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  const columns = [
    {
      title: '账期区间',
      key: 'accountPeriod',
      dataIndex: 'accountPeriod',
      hideInTable: true,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
        picker: 'month',
        format: 'YYYY-MM',
      },
      width: 110,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '月份',
      key: 'yearMonth',
      dataIndex: 'yearMonth',
      search: false,
      width: 100,
      ellipsis: true,
      fixed: 'left',
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'yearMonth'),
      render: (text: string, record: any) => {
        if (record.id === editRowkey) {
          return (
            <DatePicker
              picker="month"
              allowClear={false}
              value={getMomentDate(record.yearMonth)}
              style={{ width: '100%' }}
              onChange={(date: any, dateString: string) => {
                handleInputChange(dateString, 'yearMonth', record.id);
              }}
            />
          );
        }
        return <span>{record.yearMonth || ''}</span>;
      },
    },
    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      search: false,
      width: 100,
      ellipsis: true,
      fixed: 'left',
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'plateNumber'),
    },
    // {
    //   title: '交易流水',
    //   key: 'transNo',
    //   dataIndex: 'transNo',
    //   search: false,
    //   width: 120,
    //   ellipsis: true,
    //   align: 'center',
    //   hideInTable: hideColumns(displayColumns, 'transNo'),
    // },
    {
      title: '卡号',
      key: 'cardNo',
      dataIndex: 'cardNo',
      width: 180,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'cardNo'),
    },
    {
      title: '交易地点',
      key: 'settlePlace',
      dataIndex: 'settlePlace',
      hideInTable: true,
      width: 120,
      ellipsis: true,
      align: 'center',
      search: false,
    },
    {
      title: '支付方式',
      key: 'paymentMethodCode',
      dataIndex: 'paymentMethod',
      valueType: 'select',
      fieldProps: {
        options: paymentMethodTollOptions,
        fieldNames: { label: 'dictLabel', value: 'dictValue' },
        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      width: 100,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'paymentMethod'),
    },
    {
      title: '交易类型',
      key: 'transTypeCode',
      dataIndex: 'transType',
      valueType: 'select',
      fieldProps: {
        options: transTypeOptions,
        fieldNames: { label: 'dictLabel', value: 'dictValue' },
        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'transType'),
      render: (text: number, { id, transType, transTypeCode }) => {
        // if (id === editRowkey) {
        //   return (
        //     <Select
        //       style={{ width: '100%' }}
        //       placeholder="请选择"
        //       value={transTypeCode ? String(transTypeCode) : null}
        //       labelInValue
        //       options={transTypeOptions}
        //       fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
        //       onChange={(value) => {
        //         handleInputChange(value, 'transTypeCode', id);
        //       }}
        //     />
        //   );
        // }
        return <span style={{ color: transactionTypeColor[transType] }}>{transType}</span>;
      },
    },
    {
      title: '重车交易时间',
      key: 'heavyVehicleTransTime',
      dataIndex: 'heavyVehicleTransTime',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'heavyVehicleTransTime'),
      render: (text: any, { heavyVehicleTransTime }: any) => {
        if (!heavyVehicleTransTime) return <span>-</span>;
        const date = getFormatDate(heavyVehicleTransTime, 'YYYY-MM-DD HH:mm').split(' ');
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
      title: '空车交易时间',
      key: 'emptyTransTime',
      dataIndex: 'emptyTransTime',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'emptyTransTime'),
      render: (text: any, { emptyTransTime }: any) => {
        if (!emptyTransTime) return <span>-</span>;
        const date = getFormatDate(emptyTransTime, 'YYYY-MM-DD HH:mm').split(' ');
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
      title: '金额',
      key: 'amount',
      dataIndex: 'amount',
      align: 'right',
      search: false,
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'amount'),
      render: (text: number, { id, amount, transType, transTypeCode }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入"
              value={amount}
              controls={false}
              precision={2}
              stringMode
              min={0}
              onChange={(value) => {
                handleInputChange(value, 'amount', id);
              }}
            />
          );
        }
        return (
          <span style={{ color: transactionTypeColor[transType] }}>
            {amount ? (transTypeCode == '1' ? '+' : '-') : ''}
            {limitTwoDecimal(amount ?? 0)}
          </span>
        );
      },
    },
    {
      title: '余额（元）',
      key: 'accountBalance',
      dataIndex: 'accountBalance',
      search: false,
      align: 'right',
      width: 100,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'accountBalance'),
      render: (_, { accountBalance }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(accountBalance ?? 0)}
          </span>
        );
      },
    },
    {
      title: '数据来源',
      key: 'dataSourceCodes',
      dataIndex: 'dataSource',
      valueType: 'select',
      fieldProps: {
        options: dataSourceOptions,
        fieldNames: { label: 'dictLabel', value: 'dictValue' },
        showSearch: true,
        mode: 'multiple',
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      width: 120,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'dataSource'),
      render: (text: number, { id, dataSource, dataSourceCode }) => {
        if (id === editRowkey) {
          return (
            <Select
              style={{ width: '100%' }}
              placeholder="请选择"
              value={dataSourceCode ? String(dataSourceCode) : null}
              labelInValue
              options={dataSourceOptions}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              onChange={(value) => {
                handleInputChange(value, 'dataSourceCode', id);
              }}
            />
          );
        }
        return <span>{dataSource}</span>;
      },
    },
    {
      title: '备注',
      key: 'remark',
      search: false,
      dataIndex: 'remark',
      width: 120,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'remark'),
    },
    {
      title: '操作人',
      key: 'operatorName',
      dataIndex: 'operatorName',
      hideInTable: hideColumns(displayColumns, 'operatorName'),
      width: 120,
      ellipsis: true,
      align: 'center',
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
  ];
  // 输入表格数据
  const handleInputChange = (val: any, name: string, id: React.Key) => {
    // 找出修改的这一行数据的初始值
    const currentRowInit: any = initTableData.find((it) => it.id === id);
    const nameList = ['yearMonth'];
    const new_tableData = tableData.map((item: any) => {
      // // 修改账期、运费归属，管理公司
      if (nameList.includes(name)) {
        // 多选时 全部修改
        if (
          (selectRowKeys.length && selectRowKeys.includes(id) && selectRowKeys.includes(item.id)) ||
          item.id === id
        ) {
          return {
            ...item,
            [name]: val,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      } else {
        if (item.id === id) {
          if (name === 'transTypeCode') {
            // 修改交易类型 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              transType: val.label,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'dataSourceCode') {
            // 修改交易类型 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              dataSource: val.label,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          return {
            ...item,
            [name]: val,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      }
    });
    if (selectRowKeys.length) {
      const filteredObjs = new_tableData.filter((obj) => selectRowKeys.includes(obj.id));
      setSelectRowItem(filteredObjs);
    }
    setTableData(new_tableData);
  };
  // 组织查询、导出参数
  const getQueryParams = (pageProps?: any) => {
    const formParams = formRef?.current?.getFieldsValue() || {};
    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
    // freightAttributionIdList
    const { accountPeriod, createTime, dataSourceCodes, ...restParams } = formParams;
    const { pageNum, pageSize } = pageParams;
    const newPageNum = pageProps?.pageNum;
    const newPageSize = pageProps?.pageSize;
    const queryParams = {
      ...restParams,
      pageNum: newPageNum || pageNum,
      pageSize: newPageSize || pageSize,
      yearMonthStart: accountPeriod && moment(accountPeriod[0]).format('YYYY-MM'),
      yearMonthEnd: accountPeriod && moment(accountPeriod[1]).format('YYYY-MM'),
      createTimeStart: createTime && moment(createTime[0]).format('YYYY-MM-DD') + ' 00:00:00',
      createTimeEnd: createTime && moment(createTime[1]).format('YYYY-MM-DD') + ' 23:59:59',
      dataSourceCodes: dataSourceCodes?.toString(),
    };
    return queryParams;
  };
  // 查询列表
  const queryDataList = (pageProps?: any) => {
    setLoading(true);
    const queryParams = getQueryParams(pageProps);

    getEtcTollSettleTransList({ ...queryParams })
      .then((res: any) => {
        if (res.code != 200) {
          message.error(res.msg);
          return;
        }
        const sourceData = res.rows || [];
        const data = sourceData.filter((val) => val.plateNumber !== '合计');
        setTableData(data);
        setTotalRow(sourceData.slice(-1));
        setInitTableData(data);
        setTotalData(res.total);
        setLoading(false);
      })
      .catch((err) => {
        message.error(err);
      })
      .finally(() => setLoading(false));
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryDataList(data);
    });
  };
  // 刷新列表
  const refreshData = () => {
    // ref?.current?.reload(); // 刷新表格数据
    queryDataList();
    setSelectRowKeys([]);
    setSelectRowItem([]);
  };

  const handleReset = () => {
    ref?.current?.reset();
    handlePageParams({
      pageNum: 1,
      pageSize: 20,
    });
  };
  // 查询
  const handleSubmit = () => {
    handlePageParams({
      pageNum: 1,
      pageSize: 20,
    });
  };
  useEffect(() => {
    getDisplayCol();
    getListByDict();
    queryDataList();
    // setTimeout(() => {
    //   setYData(getResidueHeightByDOMRect());
    // }, 0);
  }, []);
  useEffect(() => {
    if (cardNo) {
      formRef.current?.setFieldsValue({ cardNo });
      formRef.current?.submit();
      replaceRouteUrl();
      refreshData();
    }
  }, [cardNo]);
  // 鼠标离开事件
  const handleMouseLeave = (record: any) => {
    const new_currentRow = {
      ...record,
    };
    const inputArr = ['amount'];
    for (const key of inputArr) {
      new_currentRow[key] = Number(record && record[key] ? Number(record[key]).toFixed(2) : 0);
    }
    const new_tableData = tableData.map((item: any) => {
      if (item.id === record.id) {
        return {
          ...new_currentRow,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    setTableData(new_tableData);
  };
  // 保存数据接口-重算
  const handleSaveData = (data: any[], callback?: any) => {
    setLoading(true);
    return editEtcTollSettleTransList(data)
      .then((res: any) => {
        if (res.code === 200) {
          message.success('保存数据成功');
          // callback不是布尔类型 并且存在------函数
          if (typeof callback !== 'boolean' && callback) {
            callback();
            refreshData();
            // callback是布尔类型 并且为true
          } else if (typeof callback === 'boolean' && callback) {
            refreshData();
          }
        } else {
          const data = res.data || [];
          Modal.error({
            title: '异常提示',
            content: data.length ? data[0].calcStatus : '保存数据失败',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 保存数据完成
  const handleSave = (record: any) => {
    // 数据是否被修改过
    let isEdited = false;
    const { buttonType, ...restRecord } = record;
    // 提交参数
    let dataParams: any[] = [];
    // 保存操作当前行
    if (record && record.id) {
      // 找出当前行数据的初始数据
      const currentRowInitData: any = initTableData.find((it) => it.id === record.id);
      const { month, transactionTypeCode, transactionType, amount, estimatedBalance } =
        currentRowInitData;
      const initData = {
        month,
        transactionTypeCode,
        transactionType,
        amount,
        estimatedBalance,
      };

      const currentRow = {
        month: restRecord.month,
        transactionTypeCode: restRecord.transactionTypeCode,
        transactionType: restRecord.transactionType,
        amount: restRecord.amount,
        estimatedBalance: restRecord.estimatedBalance,
      };
      // 当前行 是否修改过
      isEdited = JSON.stringify(currentRow) !== JSON.stringify(initData);
      if (isEdited) {
        dataParams = [restRecord];
      }
    } else if (selectRowItem && selectRowItem.length) {
      // 整体数据是否被修改过
      isEdited = JSON.stringify(selectRowItem) !== JSON.stringify(initTableData);
      // 找出修改过的数据
      if (isEdited) {
        const isEditData = selectRowItem.filter((it) => it.isEdit);
        dataParams = isEditData;
      }
    } else {
      // 整体数据是否被修改过
      isEdited = JSON.stringify(tableData) !== JSON.stringify(initTableData);
      // 找出修改过的数据
      if (isEdited) {
        const isEditData = tableData.filter((it) => it.isEdit);
        dataParams = isEditData;
      }
    }

    // 点击【保存数据】按钮或【自动保存】 并且有改动数据
    if (buttonType === 'saveData') {
      // 离开页面时保存 不刷新数据
      const isRefresh = record?.isRefresh || true;
      if (dataParams.length) {
        handleSaveData(dataParams, isRefresh);
        return;
      }
      return;
    }
    return;
  };
  // 保存数据二次确认框
  const handleSaveSecondShowConfirm = () => {
    confirm({
      title: '确认保存修改数据',
      content: '确认保存已修改的数据吗？',
      onOk() {
        handleSave({ buttonType: 'saveData' });
      },
      onCancel() {},
    });
  };
  const handleDelete = () => {
    setLoading(true);
    const params = selectRowItem.map((val: any) => val.id);
    delEtcTollSettleTransList(params)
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
  };
  // 删除二次确认框
  const handleDeleteSecondShowConfirm = () => {
    if (!selectRowItem?.length) {
      message.error('请至少勾选一条数据');
      return;
    }
    confirm({
      title: '确认删除数据',
      content: '确认删除所选择的数据吗？',
      onOk() {
        handleDelete();
      },
      onCancel() {},
    });
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = etcMonthSettleDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 't_etc_month_settle',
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
    const targetItem = etcMonthSettleDisplayColumns.filter((val: any) =>
      targetKeys.includes(val.key),
    );
    const new_list = differenceWith(
      ETC_MONTH_SETTLE_EXPORT_COMMON,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    const newParams = getQueryParams();
    newParams.pageSize = 99999999;
    newParams.pageNum = 1;
    newParams.columnList = new_list;
    setExportLoading(true);
    let params = newParams;
    if (selectRowKeys && selectRowKeys.length) {
      params = {
        idList: selectRowKeys,
        columnList: new_list,
      };
    }
    exportData(
      '/logistics/etcTollSettleTrans/export',
      { ...params },
      setExportLoading,
      `过路费月结交易明细-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  const totalRows = ({
    yearMonth,
    transNo,
    plateNumber,
    cardNo,
    paymentMethod,
    transType,
    heavyVehicleTransTime,
    emptyTransTime,
    amount,
    accountBalance,
    dataSource,
    remark,
    operatorName,
    createTime,
  }: any) => {
    const totalRenderList = [
      { value: '-' },
      { value: yearMonth ?? '-', hideInTable: hideColumns(displayColumns, 'yearMonth') },
      { value: plateNumber ?? '-', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      // { value: transNo ?? '-', hideInTable: hideColumns(displayColumns, 'transNo') },
      { value: cardNo ?? '-', hideInTable: hideColumns(displayColumns, 'cardNo') },
      {
        value: paymentMethod ?? '-',
        hideInTable: hideColumns(displayColumns, 'paymentMethod'),
      },
      {
        value: transType ?? '-',
        hideInTable: hideColumns(displayColumns, 'transType'),
      },
      {
        value: heavyVehicleTransTime ?? '-',
        hideInTable: hideColumns(displayColumns, 'heavyVehicleTransTime'),
      },
      { value: emptyTransTime ?? '-', hideInTable: hideColumns(displayColumns, 'emptyTransTime') },
      {
        value: limitTwoDecimal(amount ?? 0) ?? '-',
        hideInTable: hideColumns(displayColumns, 'amount'),
      },
      {
        value: accountBalance ?? '-',
        hideInTable: hideColumns(displayColumns, 'accountBalance'),
      },
      { value: dataSource ?? '-', hideInTable: hideColumns(displayColumns, 'dataSource') },
      { value: remark ?? '-', hideInTable: hideColumns(displayColumns, 'remark') },
      { value: operatorName ?? '-', hideInTable: hideColumns(displayColumns, 'operatorName') },
      {
        value: createTime ?? '-',
        hideInTable: hideColumns(displayColumns, 'createTime'),
      },
    ];

    return (
      <Table.Summary fixed>
        <Table.Summary.Row>
          {filter(totalRenderList, (o: any) => !o.hideInTable).map(({ value }, id) => (
            <Table.Summary.Cell
              align={value !== '-' && value !== '合计' ? 'right' : 'center'}
              key={id}
              index={id}
            >
              <span
                style={
                  value !== '-' && value !== '合计'
                    ? { color: '#1f87f5', fontWeight: 600 }
                    : undefined
                }
              >
                {value}
              </span>
            </Table.Summary.Cell>
          ))}
        </Table.Summary.Row>
      </Table.Summary>
    );
  };
  //   导入弹窗
  const handleImport = (type: string) => {
    if (type == 'zsh') {
      setConfigKey('etc_monthly_trans_import.excel')
    } else {
      setConfigKey('etc_monthly_trans_import.excelV2')
    }
    setUploadVisible(true);
    setUploadType(type);
  };
  const rowSelection = {
    fixed: true,
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKeys(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKeys,
  };
  const handleImportFile = (data: any) => {
    setImportLoading(true);
    if (uploadType == 'zsh') {
      etcSettleTransUpload(data.formData).then((res: any) => {
        if (res?.code == 200) {
          message.success('导入成功');
          setUploadVisible(false);
          refreshData();
          return;
        }
        if (res?.data?.errorList?.length) {
          message.error('导入数据存在异常');
          setAbnormalData(res?.data || {});
          setUploadVisible(false);
          setAbnormalVisible(true);
          return;
        }
        message.error(res.msg);
      }).finally(() => setImportLoading(false));
    } else {
      etcSettleTransUploadV2(data.formData).then((res: any) => {
        if (res?.code == 200) {
          message.success('导入成功');
          setUploadVisible(false);
          refreshData();
          return;
        }
        if (res?.data?.errorList?.length) {
          message.error('导入数据存在异常');
          setAbnormalData(res?.data || {});
          setUploadVisible(false);
          setAbnormalVisible(true);
          return;
        }
        message.error(res.msg);
      }).finally(() => setImportLoading(false));
    }
  };
  const handleGoonImportFile = () => {
    setImportLoading(true);
    etcSettleTransUploadDataSave({
      dataKey: abnormalData?.dataKey,
      yearMonth: abnormalData?.yearMonth,
    })
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success(res.msg || '导入成功');
        setAbnormalVisible(false);
        refreshData();
      })
      .finally(() => setImportLoading(false));
  };

  const uploadProps = {
    uploadType,
    uploadVisible,
    importLoading,
    setUploadVisible,
    handleImportFile,
    configKey,
    accept: '.pdf',
  };
  const abnormalModalProps = {
    abnormalVisible,
    abnormalData,
    setAbnormalVisible,
    handleGoonImportFile,
    importLoading,
  };
  return (
    <>
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}
      {abnormalVisible ? <EtcAbnormalModal {...abnormalModalProps} /> : ''}
      <ProTable
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={false}
        options={false}
        rowKey="id"
        tableAlertRender={false}
        actionRef={ref}
        formRef={formRef}
        rowSelection={rowSelection}
        dataSource={tableData}
        onSubmit={handleSubmit}
        onReset={handleReset}
        summary={() => {
          return totalRow?.length ? totalRows(totalRow[0]) : null;
        }}
        onRow={(record) => {
          return {
            // 鼠标移入行
            onMouseEnter: () => {
              setEditRowkey(record.id);
            },
            // 鼠标移出行即保存  效果不好 暂时去掉
            onMouseLeave: () => {
              setEditRowkey('');
              // setCostWidth(200);
              handleMouseLeave(record);
            },
          };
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
                  dataSource={etcMonthSettleDisplayColumns}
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
              key="import1"
              type="primary"
              onClick={() => {
                handleImport('zsh');
              }}
              //   disabled={selectRowKeys && selectRowKeys.length === 1}
            >
              导入ETC月结消费交易明细清单
            </Button>
            <Button
              key="import2"
              type="primary"
              onClick={() => {
                handleImport('zsh_new');
              }}
              //   disabled={selectRowKeys && selectRowKeys.length === 1}
            >
              导入ETC月结消费交易明细清单（新）
            </Button>
            <Button
              key="save"
              type="primary"
              onClick={handleSaveSecondShowConfirm}
              //   disabled={selectRowKeys && selectRowKeys.length === 1}
            >
              保存数据
            </Button>
            <Button
              key="delete"
              onClick={handleDeleteSecondShowConfirm}
              danger
              //   disabled={selectRowKeys && selectRowKeys.length === 1}
            >
              批量删除
            </Button>
          </Space>
        }
      />
      <PaginationIndex
        total={totalData}
        pageSize={pageParams.pageSize}
        current={pageParams.pageNum}
        onChangePage={(page: number, pageSize: number) => {
          const obj = {
            pageNum: page,
            pageSize: pageSize,
          };
          handlePageParams(obj);
        }}
      />
    </>
  );
}
