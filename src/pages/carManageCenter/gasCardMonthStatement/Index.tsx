/*
 * @fileTile:
 * @Description:油卡月结
 * @Autor: zsf
 * @Date: 2023-12-20 10:09:00
 * @LastEditTime: 2024-01-19 16:12:19
 */

import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { DATE_RANGE, paymentMethodColor, transactionTypeColor } from '@/utils/common';
import {
  Button,
  Popconfirm,
  Space,
  Tooltip,
  Transfer,
  Tag,
  DatePicker,
  Input,
  Select,
  InputNumber,
  Modal,
  message,
  Table,
  notification,
} from 'antd';
import { ExclamationCircleOutlined, SettingOutlined } from '@ant-design/icons';
import UploadModal from '../components/UploadModal';
import {
  downloadUrl,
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
import { gasCardMonthDisplayColumns, GASMONTH_EXPORT_COMMON } from '@/utils/common';
import type { ProFormInstance } from '@ant-design/pro-form';
import moment from 'moment';
import {
  getFuelCardSettleTrans,
  deleteFuelCardSettleTrans,
  editFuelCardSettleTrans,
  importSinopec,
  importPetro,
} from '@/services/CarCenter';
import PaginationIndex from '@/pages/expense/components/PaginationIndex';
import { differenceBy, filter, differenceWith, some } from 'lodash';
import { dynamicTableSave, getModelFile, listByTableName } from '@/services/Logistics';
import type { TransferItem } from 'antd/lib/transfer';
import AbnormaModal from './AbnormalModal';
import _ from 'lodash';
const { confirm } = Modal;
export default function Index(props: any) {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const { cardNo } = props.location.query; // url传递的参数
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [selectRowKeys, setSelectRowKeys] = useState([]); //选中数据key
  const [editRowkey, setEditRowkey] = useState(''); //移入行标记
  const [selectRowItem, setSelectRowItem] = useState<any[]>([]); //选中数据
  const [uploadVisible, setUploadVisible] = useState(false); //导入
  const [uploadType, setUploadType] = useState(''); //导入类型
  const [initTableData, setInitTableData] = useState<any[]>([]); //初始化获取的表格数据
  const [tableData, setTableData] = useState<any[]>([]); //表格数据
  const [totalData, setTotalData] = useState(0); //表格总数
  const [paymentMethodOption, setPaymentMethodOption] = useState([]); // 付款方式
  const [transTypeOption, setTransTypeOption] = useState([]); // 交易类型
  const [fuelTypeOption, setFuelTypeOPtion] = useState([]); // 品种
  const [dataSourceOption, setDataSourceOption] = useState([]); // 数据来源
  const [totalRow, setTotalRow] = useState<any[]>([]); //合计行数据
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [importLoading, setImportLoading] = useState(false); // 导入文件
  const [yData, setYData] = useState(300); //table 纵向滚动距离
  const [abnormalVisible, setAbnormalVisible] = useState(false); //异常弹窗
  const [abnormalData, setAbnormalData] = useState([]); //异常数据
  const [importFile, setImportFile] = useState(null); //导入文件

  const getDisplayCol = () => {
    listByTableName({ tableName: 'gas_card_month' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(gasCardMonthDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : gasCardMonthDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(gasCardMonthDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  // 获取所需字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const {
      payment_method_fuel = [],
      trans_type = [],
      fuel_type = [],
      data_source = [],
    } = allDicts;
    setPaymentMethodOption(payment_method_fuel);
    setTransTypeOption(trans_type);
    setFuelTypeOPtion(fuel_type);
    setDataSourceOption(data_source);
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
  const queryDataList = (pageProps?: any) => {
    setLoading(true);
    const queryParams = getQueryParams(pageProps);
    getFuelCardSettleTrans(queryParams).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '查询失败');
        return;
      }
      let totalData = [
        {
          amount: _.get(res, 'extData.sumBalance', 0),
          rewardPoints: _.get(res, 'extData.sumRewardPoints', 0),
        },
      ];
      setTableData(res.rows);
      setInitTableData(res.rows);
      setTotalRow(res.total ? totalData : []);
      setTotalData(res.total);
      setLoading(false);
    });
  };
  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });
  const totalRows = ({ amount, rewardPoints }: any) => {
    const totalRenderList = [
      { value: '-' },
      { value: '-', hideInTable: hideColumns(displayColumns, 'yearMonth') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'orgTransNo') },
      { value: '合计', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'carType') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'cardNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'operatorName') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'paymentMethodCode') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'transTypeCode') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelTypeCode') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'transTime') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'unitPrice') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelVolume') },
      { value: amount, hideInTable: hideColumns(displayColumns, 'amount') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'cardBalance') },
      { value: rewardPoints, hideInTable: hideColumns(displayColumns, 'rewardPoints') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'dataSourceCode') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'remark') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'createTime') },
    ];
    return (
      <Table.Summary fixed>
        <Table.Summary.Row>
          {filter(totalRenderList, (o: any) => !o.hideInTable).map(({ value }, id) => (
            <Table.Summary.Cell
              key={id}
              index={id}
              align={value !== '-' && value !== '合计' ? 'right' : 'center'}
            >
              <span
                style={{
                  color: value !== '-' && value !== '合计' ? '#1f87f5' : '#000',
                  fontWeight: value !== '-' && value !== '合计' ? 600 : 500,
                }}
              >
                {value == '合计' ? '合计' : limitTwoDecimal(value ?? 0) || '-'}
              </span>
            </Table.Summary.Cell>
          ))}
        </Table.Summary.Row>
      </Table.Summary>
    );
  };
  const columns = [
    {
      title: '月份',
      key: 'yearMonth',
      dataIndex: 'yearMonth',
      width: 150,
      ellipsis: true,
      align: 'center',
      valueType: 'dateRange',
      fieldProps: {
        picker: 'month',
        format: 'YYYY-MM',
        ranges: { ...DATE_RANGE },
      },
      hideInTable: hideColumns(displayColumns, 'yearMonth'),
      formItemProps: { label: '账期区间' },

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
        return <span>{record.yearMonth ? moment(record.yearMonth).format('YY-MM') : ''}</span>;
      },
    },
    // {
    //   title: '交易流水',
    //   key: 'orgTransNo',
    //   dataIndex: 'orgTransNo',
    //   search: false,
    //   width: 120,
    //   ellipsis: true,
    //   hideInTable: hideColumns(displayColumns, 'orgTransNo'),
    // },
    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      search: false,
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'plateNumber'),
    },
    // {
    //   title: '车型',
    //   key: 'carType',
    //   search: false,
    //   dataIndex: 'carType',
    //   width: 120,
    //   ellipsis: true,
    //   hideInTable: hideColumns(displayColumns, 'carType'),
    // },
    {
      title: '卡号',
      key: 'cardNo',
      dataIndex: 'cardNo',
      align: 'center',
      width: 180,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'cardNo'),
    },

    {
      title: '操作人',
      key: 'operatorName',
      dataIndex: 'operatorName',
      align: 'center',
      width: 120,
      ellipsis: true,
    },
    {
      title: '付款方式',
      key: 'paymentMethodCode',
      dataIndex: 'paymentMethodCode',
      align: 'center',
      valueType: 'select',
      fieldProps: {
        options: paymentMethodOption,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
      width: 200,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'paymentMethodCode'),

      render: (text: string, { id, paymentMethodCode, paymentMethod }) => {
        // 2024-01-19确认无需修改
        // if (id === editRowkey) {
        //   return (
        //     <Select
        //       value={paymentMethodCode ? paymentMethodCode.toString() : ''}
        //       options={paymentMethodOption}
        //       fieldNames={{
        //         label: 'dictLabel',
        //         value: 'dictValue',
        //       }}
        //       style={{ width: '100%' }}
        //       labelInValue
        //       onChange={(value) => {
        //         handleInputChange(value, 'paymentMethodCode', id);
        //       }}
        //     />
        //   );
        // }
        return <span style={{ color: paymentMethodColor[paymentMethod] }}>{paymentMethod}</span>;
      },
    },
    {
      title: '交易类型',
      key: 'transTypeCode',
      dataIndex: 'transTypeCode',
      align: 'center',
      valueType: 'select',
      fieldProps: {
        options: transTypeOption,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'transTypeCode'),

      render: (text: number, { id, transType, transTypeCode }) => {
        // 2024-01-19确认无需修改
        // if (id === editRowkey) {
        //   return (
        //     <Select
        //       placeholder="请选择"
        //       value={transTypeCode ? transTypeCode.toString() : ''}
        //       options={transTypeOption}
        //       fieldNames={{
        //         label: 'dictLabel',
        //         value: 'dictValue',
        //       }}
        //       labelInValue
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
      title: '品种',
      key: 'fuelTypeCode',
      dataIndex: 'fuelTypeCode',
      width: 150,
      align: 'center',
      ellipsis: true,
      valueType: 'select',

      hideInTable: hideColumns(displayColumns, 'fuelTypeCode'),
      fieldProps: {
        options: [...fuelTypeOption],
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
      render: (text: number, { id, fuelTypeCode, fuelType }) => {
        if (id === editRowkey) {
          return (
            <Select
              placeholder="请选择"
              value={fuelTypeCode === null ? '' : fuelTypeCode.toString()}
              labelInValue
              options={fuelTypeOption}
              fieldNames={{
                label: 'dictLabel',
                value: 'dictValue',
              }}
              style={{ width: '100%' }}
              onChange={(value) => {
                handleInputChange(value, 'fuelTypeCode', id);
              }}
            />
          );
        }
        return <span>{fuelType}</span>;
      },
    },
    {
      title: '交易时间',
      key: 'transTime',
      dataIndex: 'transTime',
      align: 'center',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 200,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'transTime'),

      render: (text: string, { id, transTime }) => {
        if (id === editRowkey) {
          return (
            <DatePicker
              showTime
              allowClear={false}
              value={getMomentDate(transTime)}
              style={{ width: '100%' }}
              onChange={(date: any, dateString: string) => {
                handleInputChange(dateString, 'transTime', id);
              }}
            />
          );
        }
        const date = getFormatDate(transTime).split(' ');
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
      title: '油价',
      key: 'unitPrice',
      dataIndex: 'unitPrice',
      search: false,
      width: 120,
      align: 'right',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'unitPrice'),

      render: (text: number, { id, unitPrice }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              value={unitPrice}
              controls={false}
              precision={2}
              style={{ width: '100%' }}
              onChange={(value: number) => {
                handleInputChange(value, 'unitPrice', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(unitPrice ?? 0)}</span>;
      },
    },
    {
      title: '加油量',
      key: 'fuelVolume',
      search: false,
      dataIndex: 'fuelVolume',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'fuelVolume'),
      align: 'center',

      render: (text: number, { id, fuelVolume }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              value={fuelVolume}
              controls={false}
              precision={2}
              style={{ width: '100%' }}
              onChange={(value: number) => {
                handleInputChange(value, 'fuelVolume', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(fuelVolume ?? 0)}</span>;
      },
    },
    {
      title: '金额/积分',
      key: 'amount',
      dataIndex: 'amount',
      align: 'right',
      search: false,
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'amount'),

      render: (text: number, { id, amount, transTypeCode, transType }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入"
              value={amount}
              controls={false}
              precision={2}
              min={0}
              onChange={(value) => {
                handleInputChange(value, 'amount', id);
              }}
            />
          );
        }
        return (
          <span
            style={{
              color: transactionTypeColor[transType],
            }}
          >
            {amount ? (transTypeCode == 3 ? '-' : '+') : ''}
            {limitTwoDecimal(amount ?? 0)}
          </span>
        );
      },
    },
    {
      title: '卡内余额',
      key: 'cardBalance',
      dataIndex: 'cardBalance',
      search: false,
      align: 'right',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'cardBalance'),

      render: (_, { cardBalance }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(cardBalance ?? 0)}
          </span>
        );
      },
    },
    {
      title: '奖励积分',
      key: 'rewardPoints',
      search: false,
      dataIndex: 'rewardPoints',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'rewardPoints'),

      render: (text: number, { id, rewardPoints }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入"
              value={rewardPoints}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'rewardPoints', id);
              }}
            />
          );
        }
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(rewardPoints ?? 0)}
          </span>
        );
      },
    },
    {
      title: '数据来源',
      key: 'dataSourceCode',
      dataIndex: 'dataSourceCode',
      align: 'center',
      valueType: 'select',
      fieldProps: {
        options: dataSourceOption,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'dataSourceCode'),

      render: (text: number, { id, dataSource, dataSourceCode }) => {
        if (id === editRowkey) {
          return (
            <Select
              placeholder="请选择"
              value={dataSourceCode}
              labelInValue
              options={dataSourceOption}
              fieldNames={{
                label: 'dictLabel',
                value: 'dictValue',
              }}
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
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'remark'),
    },
    {
      title: '创建时间',
      key: 'createTime',
      search: false,
      dataIndex: 'createTime',
      width: 100,
      align: 'center',
      ellipsis: true,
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
  // 确认导入
  const handleImportFile = (data: any) => {
    const newData = data.formData;
    setImportFile(newData);
    if (abnormalVisible) {
      newData.append('verifyFlag', true);
    }
    if (uploadType === 'zsy') {
      setImportLoading(true);
      importPetro(newData).then((res: any) => {
        if (res.code !== 200) {
          if (!res.data || !res.data.length) {
            message.error(res.msg || '导入失败');
            return;
          }
          setAbnormalData(res.data);
          setAbnormalVisible(() => !abnormalVisible);
          setImportLoading(false);
          return;
        }
        message.success('导入成功');
        setAbnormalVisible(false);
        setImportLoading(false);
        setUploadVisible(false);
        refreshData();
      });
    } else {
      setImportLoading(true);
      importSinopec(newData).then((res: any) => {
        if (res.code !== 200) {
          if (!res.data || !res.data.length) {
            message.error(res.msg || '导入失败');
            return;
          }
          setAbnormalData(res.data);
          setAbnormalVisible(() => !abnormalVisible);
          setImportLoading(false);
          return;
        }
        message.success('导入成功');
        setImportLoading(false);
        setUploadVisible(false);
        setAbnormalVisible(false);
        refreshData();
      });
    }
  };
  // 输入表格数据
  const handleInputChange = (val: any, name: string, id: React.Key) => {
    // 找出修改的这一行数据的初始值
    const currentRowInit: any = initTableData.find((it) => it.id === id);

    const nameList = ['dataSourceCode', 'fuelTypeCode', 'transTypeCode', 'paymentMethodCode'];
    const nameMap = {
      dataSourceCode: 'dataSource',
      fuelTypeCode: 'fuelType',
      transTypeCode: 'transType',
      paymentMethodCode: 'paymentMethod',
    };
    const new_tableData = tableData.map((item: any) => {
      // 修改付款方式、交易类型、品种、数据来源
      if (nameList.includes(name)) {
        if (item.id === id) {
          return {
            ...item,
            [name]: val.value,
            [nameMap[name]]: val.label,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      } else if (name === 'yearMonth') {
        if (
          (selectRowKeys.length && selectRowKeys.includes(id) && selectRowKeys.includes(item.id)) ||
          item.id === id
        ) {
          return {
            ...item,
            [name]: val ? moment(val).format('YYYYMM') : val,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      } else {
        if (item.id === id) {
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
    if (selectRowItem.length) {
      const filteredObjs = new_tableData.filter((obj) => selectRowItem.includes(obj.id));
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
    const { yearMonth, transTime, ...restParams } = formParams;
    const { pageNum, pageSize } = pageParams;
    const newPageNum = pageProps?.pageNum;
    const newPageSize = pageProps?.pageSize;
    const queryParams = {
      ...restParams,
      startTransTime: transTime ? moment(transTime[0]).format('YYYY-MM-DD') : '',
      endTransTime: transTime ? moment(transTime[1]).format('YYYY-MM-DD') : '',
      yearMonthStart: yearMonth ? moment(yearMonth[0]).format('YYYY-MM') : '',
      yearMonthEnd: yearMonth ? moment(yearMonth[1]).format('YYYY-MM') : '',

      pageNum: newPageNum || pageNum,
      pageSize: newPageSize || pageSize,
    };
    return queryParams;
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

  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = gasCardMonthDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'gas_card_month',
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
    const targetItem = gasCardMonthDisplayColumns.filter((val: any) =>
      targetKeys.includes(val.key),
    );
    const new_list = differenceWith(
      GASMONTH_EXPORT_COMMON,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );

    let newParams = {
      ...getQueryParams({
        pageNum: 1,
        pageSize: 9999999999,
      }),
      columnList: new_list,
    };
    if (selectRowKeys.length) {
      newParams = {
        idList: selectRowKeys,
        columnList: new_list,
      };
    }
    setExportLoading(true);
    exportData(
      '/logistics/fuelCardSettleTrans/export',
      { ...newParams },
      setExportLoading,
      `油卡月结交易明细-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  //   导入弹窗
  const handleImport = (type: string) => {
    setUploadVisible(true);
    setUploadType(type);
  };
  // 鼠标离开事件
  const handleMouseLeave = (record: any) => {
    const new_currentRow = {
      ...record,
    };
    const inputArr = [
      'carWashingFee',
      'settlementMileage',
      'cateringFee',
      'hotelExpense',
      'ureaFee',
      'otherExpenses',
      'tollInAdvance',
      'fuelInAdvance',
      'lossPenalty',
      'rentalFee',
    ];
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

  // 保存数据完成
  const handleSave = () => {
    // 数据是否被修改过
    let isEdited = false;
    // 提交参数
    let dataParams: any[] = [];
    if (selectRowItem && selectRowItem.length) {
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
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定保存数据吗？',
      onOk() {
        editFuelCardSettleTrans(dataParams).then((res: any) => {
          if (res.code !== 200) {
            message.error(res.msg || '保存失败');
            return;
          }
          message.success('保存成功');
          refreshData();
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const handleDelete = () => {
    deleteFuelCardSettleTrans(selectRowKeys).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '删除失败');
        return;
      }
      message.success('删除成功');
      refreshData();
    });
  };
  // 删除二次确认框
  const handleDeleteSecondShowConfirm = () => {
    confirm({
      title: '确认删除数据',
      content: '确认删除所选择的数据吗？',
      onOk() {
        handleDelete();
      },
      onCancel() {},
    });
  };

  const rowSelection = {
    onChange: (selectRowKeys: React.Key[], selectRowItem: any) => {
      setSelectRowKeys(selectRowKeys);
      setSelectRowItem(selectRowItem);
    },
    selectRowKeys: selectRowKeys,
  };
  const uploadProps = {
    uploadType,
    uploadVisible,
    setUploadVisible,
    handleImportFile,
    importLoading,
    configKey:
      uploadType === 'zsh'
        ? 'fuel_monthly_trans_sinopec_import.excel'
        : 'fuel_monthly_trans_petrochina_import.excel',
  };
  const abnormalModalProps = {
    abnormalVisible,
    abnormalData,
    importFile,
    setAbnormalVisible,
    handleImportFile,
    importLoading,
  };
  return (
    <>
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}
      {abnormalVisible ? <AbnormaModal {...abnormalModalProps} /> : ''}
      <ProTable
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={false}
        options={false}
        rowKey="id"
        tableAlertRender={false}
        rowSelection={rowSelection}
        actionRef={ref}
        formRef={formRef}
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
                  dataSource={gasCardMonthDisplayColumns}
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
            >
              导入月结消费清单-中石化
            </Button>
            <Button
              type="primary"
              key="import2"
              onClick={() => {
                handleImport('zsy');
              }}
            >
              导入月结消费清单-中石油
            </Button>
            <Button key="save" type="primary" onClick={handleSave}>
              保存数据
            </Button>
            <Button
              key="delete"
              onClick={handleDeleteSecondShowConfirm}
              disabled={!selectRowKeys.length}
              danger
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
