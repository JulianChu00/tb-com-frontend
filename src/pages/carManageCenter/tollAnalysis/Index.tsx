/*
 * @fileTile:
 * @Description: 过路费记录明细
 * @Autor: zsf
 * @Date: 2023-12-21 14:12:06
 * @LastEditTime: 2024-03-06 10:39:11
 */
import React, { useEffect, useState, useRef } from 'react';
import ProTable from '@ant-design/pro-table';
import { DATE_RANGE } from '@/utils/common';
import {
  Button,
  Popconfirm,
  Space,
  Tooltip,
  Transfer,
  message,
  InputNumber,
  DatePicker,
  Row,
  Col,
  notification,
  Modal,
  Table,
} from 'antd';
import { ExclamationCircleOutlined, SettingOutlined } from '@ant-design/icons';
import UploadModal from '../components/UploadModal';
import {
  getEtcTollAnalysis,
  batchEditEtcTollAnalysis,
  batchImportEtcToll,
  batchAutoUpdateToll,
} from '@/services/CarCenter';
import {
  exportData,
  getCurrentDate,
  getFormatDate,
  getMomentDate,
  getResidueHeightByDOMRect,
  hideColumns,
  limitTwoDecimal,
  useCallbackState,
} from '@/utils/utils';
import { ActionType, ProFormInstance } from '@ant-design/pro-components';
import PaginationIndex from '@/pages/expense/components/PaginationIndex';
import moment from 'moment';
import { getCarList } from '@/services/Basic';
import { differenceBy, filter, differenceWith } from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';
import { dynamicTableSave, getModelFile, listByTableName } from '@/services/Logistics';
import { tollAnalysisDisplayColumns, CARCENTER_EXPORT_TOLL_ANALYSIS } from '@/utils/common';
const { confirm } = Modal;

export default function Index() {
  const formRef = useRef<ProFormInstance>(); //表格表单
  const ref = useRef<ActionType>();
  const [editRowkey, setEditRowkey] = useState(''); //移入行标记
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [uploadVisible, setUploadVisible] = useState(false); //导入
  const [initTableData, setInitTableData] = useState<any[]>([]); //初始化获取的表格数据
  const [tableData, setTableData] = useState<any[]>([]); //表格数据
  const [totalData, setTotalData] = useState(0); //表格总数
  const [carCodeList, setCarCodeList] = useState([]); //车牌号下拉
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [selectedRows, setSelectedRows] = useState([]); //选中表格数据
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [importLoading, setImportLoading] = useState(false); // 导入文件
  const [totalRow, setTotalRow] = useState(''); // 合计行
  const [yData, setYData] = useState(300); //table 纵向滚动距离
  const [updateLoading, setUpdateLoading] = useState(false); //更新数据loading

  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });

  const totalRows = ({
    yearMonth,
    plateNumber,
    orderTypeDesc,
    unitCost,
    mileage,
    etcAmountImport,
    cashAmountImport,
    cashAmountCalc,
    cashAmountCorrect,
    cashAmountLast,
    etcAmountCalc,
    etcAmountCorrect,
    etcAmountLast,
    operatorName,
    carTypeDesc,
    remark,
    createTime,
  }: any) => {
    const totalRenderList = [
      { value: '-' },
      { value: yearMonth ?? '-', hideInTable: hideColumns(displayColumns, 'yearMonth') },
      { value: plateNumber ?? '-', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      { value: carTypeDesc ?? '-', hideInTable: hideColumns(displayColumns, 'carTypeDesc') },
      { value: orderTypeDesc ?? '-', hideInTable: hideColumns(displayColumns, 'orderTypeDesc') },
      {
        value: etcAmountImport ?? '-',
        hideInTable: hideColumns(displayColumns, 'etcAmountImport'),
      },
      {
        value: etcAmountCalc ?? '-',
        hideInTable: hideColumns(displayColumns, 'etcAmountCalc'),
      },
      {
        value: etcAmountCorrect ?? '-',
        hideInTable: hideColumns(displayColumns, 'etcAmountCorrect'),
      },
      {
        value: etcAmountLast ?? '-',
        hideInTable: hideColumns(displayColumns, 'etcAmountLast'),
      },
      {
        value: cashAmountImport ?? '-',
        hideInTable: hideColumns(displayColumns, 'cashAmountImport'),
      },
      { value: cashAmountCalc ?? '-', hideInTable: hideColumns(displayColumns, 'cashAmountCalc') },
      {
        value: cashAmountCorrect ?? '-',
        hideInTable: hideColumns(displayColumns, 'cashAmountCorrect'),
      },
      {
        value: cashAmountLast ?? '-',
        hideInTable: hideColumns(displayColumns, 'cashAmountLast'),
      },
      {
        value: mileage ?? '-',
        hideInTable: hideColumns(displayColumns, 'mileage'),
      },
      {
        value: unitCost ?? '-',
        hideInTable: hideColumns(displayColumns, 'unitCost'),
      },
      { value: remark ?? '-', hideInTable: hideColumns(displayColumns, 'remark') },
      { value: operatorName ?? '-', hideInTable: hideColumns(displayColumns, 'operatorName') },
      { value: createTime ?? '-', hideInTable: hideColumns(displayColumns, 'createTime') },
    ];

    return (
      <Table.Summary fixed>
        <Table.Summary.Row>
          {filter(totalRenderList, (o: any) => !o.hideInTable).map(({ value }, id) => (
            <Table.Summary.Cell
              align={value !== '-' && value !== '总计' ? 'right' : 'center'}
              key={id}
              index={id}
            >
              <span
                style={
                  value !== '-' && value !== '总计'
                    ? { color: '#1f87f5', fontWeight: 600 }
                    : undefined
                }
              >
                {value == '总计' ? value : limitTwoDecimal(value ?? 0) || '-'}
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
      width: 120,
      ellipsis: true,
      valueType: 'dateRange',
      align: 'center',
      formItemProps: { label: '账期区间' },
      fieldProps: {
        picker: 'month',
        format: 'YYYY-MM',
        ranges: { ...DATE_RANGE },
      },
      hideInTable: hideColumns(displayColumns, 'yearMonth'),

      render: (text: string, { yearMonth, id }) => {
        if (id === editRowkey) {
          return (
            <DatePicker
              picker="month"
              allowClear={false}
              value={getMomentDate(yearMonth)}
              style={{ width: '100%' }}
              onChange={(date: any, dateString: string) => {
                handleInputChange(dateString, 'yearMonth', id);
              }}
            />
          );
        }
        return <span>{yearMonth ? moment(yearMonth).format('YY-MM') : ''}</span>;
      },
    },
    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      valueType: 'select',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'plateNumber'),

      fieldProps: {
        showSearch: true,
        filterOption: (input: any, option: any) => {
          return option?.plateNumber.toLowerCase().includes(input.toLowerCase());
        },
        options: [...carCodeList],
        fieldNames: {
          label: 'plateNumber',
          value: 'plateNumber',
        },
      },
      render: (text: string, record: any) => {
        const { cardList } = record;
        if (record.plateNumber === '小计') {
          return <span>{record.plateNumber}</span>;
        }
        return (
          <Tooltip
            overlayInnerStyle={{
              width: 250,
            }}
            title={
              Array.isArray(cardList)
                ? cardList.map((it: any) => {
                    return (
                      <Row key={it.cardNo}>
                        <Col span={20}>
                          {it.saleCompany}:{it.cardNo}
                        </Col>
                        <Col
                          style={{ cursor: 'pointer' }}
                          span={4}
                          onClick={() => {
                            window.navigator.clipboard.writeText(it.cardNo);
                            message.success('复制成功');
                          }}
                        >
                          复制
                        </Col>
                      </Row>
                    );
                  })
                : ''
            }
          >
            <span style={{ color: '#1890ff', textDecoration: 'underline' }}>
              {record.plateNumber}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: '车型',
      key: 'carTypeDesc',
      search: false,
      dataIndex: 'carTypeDesc',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'carTypeDesc'),
    },
    {
      title: '业务类型',
      key: 'orderTypeDesc',
      dataIndex: 'orderTypeDesc',
      width: 120,
      align: 'center',
      ellipsis: true,
      search: false,
      hideInTable: hideColumns(displayColumns, 'orderTypeDesc'),
    },
    {
      title: 'ETC消费金额-人工导入',
      key: 'etcAmountImport',
      search: false,
      dataIndex: 'etcAmountImport',
      hideInTable: hideColumns(displayColumns, 'etcAmountImport'),
      align: 'right',
      width: 120,
      render: (text: number, { id, etcAmountImport }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              value={etcAmountImport || 0}
              controls={false}
              precision={2}
              style={{ width: '100%' }}
              onChange={(value: number) => {
                handleInputChange(value, 'etcAmountImport', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(etcAmountImport ?? 0)}</span>;
      },
    },
    {
      title: 'ETC消费金额-系统计算',
      key: 'etcAmountCalc',
      dataIndex: 'etcAmountCalc',
      formItemProps: { label: '站点' },
      search: false,
      align: 'right',

      width: 120,
      hideInTable: hideColumns(displayColumns, 'etcAmountCalc'),
      render: (text: number, { id, etcAmountCalc }) => {
        return <span>{limitTwoDecimal(etcAmountCalc ?? 0)}</span>;
      },
    },
    {
      title: '人工修正ETC',
      key: 'etcAmountCorrect',
      dataIndex: 'etcAmountCorrect',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'right',

      hideInTable: hideColumns(displayColumns, 'etcAmountCorrect'),

      render: (text: number, { id, etcAmountCorrect, transTypeCode }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              value={etcAmountCorrect || 0}
              controls={false}
              precision={2}
              style={{ width: '100%' }}
              onChange={(value: number) => {
                handleInputChange(value, 'etcAmountCorrect', id);
              }}
            />
          );
        }
        return (
          <span
            style={{
              color: etcAmountCorrect && Number(etcAmountCorrect) > 0 ? '#098209' : '#b7003b',
              fontWeight: 'bold',
            }}
          >
            {etcAmountCorrect > 0 ? '+' : ''}
            {limitTwoDecimal(etcAmountCorrect ?? 0)}
          </span>
        );
      },
    },
    {
      title: '修正后ETC卡消费金额',
      key: 'etcAmountLast',
      search: false,
      dataIndex: 'etcAmountLast',
      width: 120,
      align: 'right',

      hideInTable: hideColumns(displayColumns, 'etcAmountLast'),
      render: (text: number, { id, etcAmountLast }) => {
        return <span>{limitTwoDecimal(etcAmountLast ?? 0)}</span>;
      },
    },
    {
      title: '现金消费金额-人工导入',
      key: 'cashAmountImport',
      dataIndex: 'cashAmountImport',
      search: false,
      width: 120,
      align: 'right',

      hideInTable: hideColumns(displayColumns, 'cashAmountImport'),
      render: (text: number, { id, cashAmountImport }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              value={cashAmountImport || 0}
              controls={false}
              precision={2}
              style={{ width: '100%' }}
              onChange={(value: number) => {
                handleInputChange(value, 'cashAmountImport', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(cashAmountImport ?? 0)}</span>;
      },
    },
    {
      title: '现金消费金额-系统计算',
      key: 'cashAmountCalc',
      dataIndex: 'cashAmountCalc',
      search: false,
      align: 'right',

      width: 120,
      hideInTable: hideColumns(displayColumns, 'cashAmountCalc'),
      render: (text: number, { id, cashAmountCalc }) => {
        return <span>{limitTwoDecimal(cashAmountCalc ?? 0)}</span>;
      },
    },
    {
      title: '人工修正现金',
      key: 'cashAmountCorrect',
      search: false,
      dataIndex: 'cashAmountCorrect',
      width: 120,
      ellipsis: true,
      align: 'right',

      hideInTable: hideColumns(displayColumns, 'cashAmountCorrect'),

      render: (text: number, { id, cashAmountCorrect, transTypeCode }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              value={cashAmountCorrect || 0}
              controls={false}
              precision={2}
              style={{ width: '100%' }}
              onChange={(value: number) => {
                handleInputChange(value, 'cashAmountCorrect', id);
              }}
            />
          );
        }
        return (
          <span
            style={{
              color: cashAmountCorrect && Number(cashAmountCorrect) > 0 ? '#098209' : '#b7003b',
              fontWeight: 'bold',
            }}
          >
            {cashAmountCorrect > 0 ? '+' : ''}
            {limitTwoDecimal(cashAmountCorrect ?? 0)}
          </span>
        );
      },
    },
    {
      title: '修正后现金消费金额',
      key: 'cashAmountLast',
      dataIndex: 'cashAmountLast',
      search: false,
      align: 'right',
      width: 120,
      hideInTable: hideColumns(displayColumns, 'cashAmountLast'),
      render: (text: number, { id, cashAmountLast }) => {
        return <span>{limitTwoDecimal(cashAmountLast ?? 0)}</span>;
      },
    },
    {
      title: '码表公里数',
      key: 'mileage',
      dataIndex: 'mileage',
      width: 120,
      search: false,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'mileage'),
      render: (text: number, { id, mileage }) => {
        return <span>{limitTwoDecimal(mileage ?? 0)}</span>;
      },
    },
    {
      title: '单位ETC成本',
      key: 'unitCost',
      dataIndex: 'unitCost',
      width: 120,
      search: false,
      align: 'right',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'unitCost'),
      render: (text: number, { id, unitCost }) => {
        return <span>{limitTwoDecimal(unitCost ?? 0)}</span>;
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
      title: '操作人',
      key: 'operatorName',
      dataIndex: 'operatorName',
      width: 200,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'operatorName'),
    },
    {
      title: '创建时间',
      key: 'createTime',
      dataIndex: 'createTime',
      align: 'center',
      valueType: 'dateRange',
      hideInTable: hideColumns(displayColumns, 'createTime'),
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 120,
      ellipsis: true,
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
  useEffect(() => {
    queryDataList();
    queryCarCodeList();
    getDisplayCol();
    setTimeout(() => {
      setYData(getResidueHeightByDOMRect());
    }, 0);
  }, []);
  const getDisplayCol = () => {
    listByTableName({ tableName: 'toll_analysis' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(tollAnalysisDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : tollAnalysisDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(tollAnalysisDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  // 获取车牌号下拉
  const queryCarCodeList = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setCarCodeList(res.data || []);
      }
    });
  };
  const queryDataList = (pageProps?: any) => {
    setLoading(true);
    const queryParams = getQueryParams(pageProps);
    getEtcTollAnalysis(queryParams).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '查询失败');
        return;
      }
      const sourceData = res.rows || [];
      const data = sourceData.filter((val: any) => val.plateNumber !== '总计');
      setTableData(data);
      setTotalRow(sourceData.slice(-1));
      setInitTableData(data);
      setTotalData(res.total);
      setLoading(false);
    });
  };
  // 确认导入
  const handleImportFile = (data: any) => {
    setImportLoading(true);
    batchImportEtcToll(data.formData).then((res: any) => {
      if (res.code !== 200) {
        notification.error({
          message: '导入失败',
          description: (
            <div dangerouslySetInnerHTML={{ __html: res.msg.replace(/\n/g, '<br/>') }}></div>
          ),
          duration: null,
        });
        setImportLoading(false);
        return;
      }
      notification.success({
        message: '导入成功',
      });
      setImportLoading(false);
      setUploadVisible(false);
      refreshData();
    });
  };
  // 输入表格数据
  const handleInputChange = (val: any, name: string, id: React.Key) => {
    // 找出修改的这一行数据的初始值
    const currentRowInit: any = initTableData.find((it) => it.id === id);
    const new_tableData = tableData.map((item: any) => {
      // 修正后ETC=人工导入etc+人工修正etc
      // 修正后现金=人工导入现金+人工修正现金
      if (name === 'etcAmountCorrect' || name === 'etcAmountImport') {
        if (item.id === id) {
          return {
            ...item,
            [name]: val,
            etcAmountLast:
              name === 'etcAmountCorrect'
                ? Number(val) + Number(item.etcAmountImport)
                : Number(val) + Number(item.etcAmountCorrect),
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      } else if (name === 'cashAmountCorrect' || name === 'cashAmountImport') {
        if (item.id === id) {
          return {
            ...item,
            [name]: val,
            cashAmountLast:
              name === 'cashAmountCorrect'
                ? Number(val) + Number(item.cashAmountImport)
                : Number(val) + Number(item.cashAmountCorrect),
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      } else {
        if (
          (selectedRowKeys.length &&
            selectedRowKeys.includes(id) &&
            selectedRowKeys.includes(item.id)) ||
          item.id === id
        ) {
          return {
            ...item,
            [name]: name === 'yearMonth' ? moment(val).format('YYYYMM') : val,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      }
    });
    if (selectedRows.length) {
      const filteredObjs = new_tableData.filter((obj) => selectedRows.includes(obj.id));
      setSelectedRows(filteredObjs);
    }
    setTableData(new_tableData);
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryDataList(data);
    });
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
  // 组织查询、导出参数
  const getQueryParams = (pageProps?: any) => {
    const formParams = formRef?.current?.getFieldsValue() || {};
    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
    const { yearMonth, createTime, ...restParams } = formParams;
    const { pageNum, pageSize } = pageParams;
    const newPageNum = pageProps?.pageNum;
    const newPageSize = pageProps?.pageSize;
    const queryParams = {
      yearMonthBegin: yearMonth ? moment(yearMonth[0]).format('YYYY-MM') : '',
      yearMonthEnd: yearMonth ? moment(yearMonth[1]).format('YYYY-MM') : '',
      createTimeBegin: createTime ? moment(createTime[0]).format('YYYY-MM-DD 00:00:00') : '',
      createTimeEnd: createTime ? moment(createTime[1]).format('YYYY-MM-DD 23:59:59') : '',
      ...restParams,
      pageNum: newPageNum || pageNum,
      pageSize: newPageSize || pageSize,
    };
    return queryParams;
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
  const refreshData = () => {
    queryDataList();
    setSelectedRowKeys([]);
    setSelectedRows([]);
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = tollAnalysisDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'toll_analysis',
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
    const targetItem = tollAnalysisDisplayColumns.filter((val: any) =>
      targetKeys.includes(val.key),
    );
    const new_list = differenceWith(
      CARCENTER_EXPORT_TOLL_ANALYSIS,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    let newParams = {
      ...getQueryParams(),
      columnList: new_list,
      pageNum: 0,
      pageSize: 0,
    };
    if (selectedRowKeys.length) {
      newParams = {
        idList: selectedRowKeys,
        columnList: new_list,
      };
    }
    setExportLoading(true);
    exportData(
      '/logistics/etcTollAnalysis/exportGroup',
      { ...newParams },
      setExportLoading,
      `过路费分析-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  //   导入弹窗
  const handleImport = () => {
    setUploadVisible(true);
  };
  // 保存数据
  const handleSave = () => {
    // 数据是否被修改过
    let isEdited = false;
    // 提交参数
    let dataParams: any[] = [];
    if (selectedRows && selectedRows.length) {
      // 整体数据是否被修改过
      isEdited = JSON.stringify(selectedRows) !== JSON.stringify(initTableData);
      // 找出修改过的数据
      if (isEdited) {
        const isEditData = selectedRows.filter((it) => it.isEdit);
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
        batchEditEtcTollAnalysis(dataParams).then((res: any) => {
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
  // 更新分析数据
  const handleUpdate = () => {
    const { yearMonthBegin } = getQueryParams();
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定更新最新分析数据吗？',
      onOk() {
        setUpdateLoading(true);
        batchAutoUpdateToll({
          yearMonth: yearMonthBegin,
        }).then((res: any) => {
          if (res.code !== 200) {
            setUpdateLoading(false);
            message.error(res.msg || '更新失败');
            return;
          }
          message.success('更新成功');
          setUpdateLoading(false);
          refreshData();
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectedRowKeys(selectedRowKeys);
      setSelectedRows(selectedRows);
    },
    selectedRowKeys: selectedRowKeys,
    getCheckboxProps: (record: any) => ({
      disabled: record.plateNumber === '小计' || record.plateNumber === '总计',
      name: record.id,
    }),
  };

  const uploadProps = {
    uploadVisible,
    setUploadVisible,
    handleImportFile,
    importLoading,
    configKey: 'toll_analysis_import.excel',
  };
  return (
    <>
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}
      <ProTable
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200, y: yData }}
        formRef={formRef}
        actionRef={ref}
        dataSource={tableData}
        onSubmit={handleSubmit}
        onReset={handleReset}
        options={false}
        rowKey="id"
        pagination={false}
        tableAlertRender={false}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        rowSelection={{
          ...rowSelection,
          type: 'checkbox',
          selectedRowKeys: selectedRowKeys,
          hideSelectAll: true,
        }}
        summary={() => {
          return totalRow?.length ? totalRows(totalRow[0]) : null;
        }}
        onRow={(record) => {
          return {
            // 鼠标移入行
            onMouseEnter: () => {
              if (record.plateNumber !== '小计' && record.plateNumber !== '总计') {
                setEditRowkey(record.id);
              }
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
                  dataSource={tollAnalysisDisplayColumns}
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
            {/* <Button key="edit" type="primary" onClick={handleImport}>
              导入月度分析基础数据
            </Button> */}
            <Button key="save" type="primary" onClick={handleSave}>
              保存数据
            </Button>
            <Button
              key="update"
              type="primary"
              onClick={handleUpdate}
              disabled={updateLoading}
              loading={updateLoading}
            >
              更新最新分析数据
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
