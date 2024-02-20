/*
 * @fileTile:
 * @Description: 过路费记录明细
 * @Autor: zsf
 * @Date: 2023-12-21 14:12:06
 * @LastEditTime: 2024-02-20 13:40:14
 */
import React, { useEffect, useState, useRef } from 'react';
import type { ActionType } from '@ant-design/pro-table';

import ProTable from '@ant-design/pro-table';
import { DATE_RANGE, PAGE_PROPS } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Image, message, Table } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AddForm from './AddForm';
import { auditTollRecord, getEtcTollRecordList } from '@/services/CarCenter';
import {
  getFormatDate,
  exportData,
  getCurrentDate,
  hideColumns,
  limitTwoDecimal,
  getResidueHeightByDOMRect,
} from '@/utils/utils';
import { getCarList } from '@/services/Basic';
import { roadTollDisplayColumns } from '@/utils/common';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import _, { differenceBy, differenceWith, filter } from 'lodash';
import { ProFormInstance } from '@ant-design/pro-form';
import type { TransferItem } from 'antd/lib/transfer';
import moment from 'moment';
import BatchModal from '../gasFillingRecord/BatchModal';
const isCanBatchHandle = (selectedRows: any) => {
  if (selectedRows && selectedRows.length !== 1) return true;
  // 是否有处理过的数据
  const data = selectedRows.filter((it: any) => [2, 3, 4].includes(it.auditStatus));
  if (data && data.length) {
    return true;
  }
  return false;
};
export default function Index() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单

  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRows, setSelectRows] = useState([]); //选中数据

  const [carCodeList, setCarCodeList] = useState([]); //车牌号下拉
  const [paymentMethodOption, setPaymentMethodOption] = useState([]); // 展示加油量图片
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [totalRow, setTotalRow] = useState<any[]>([]); //合计行数据
  const [batchHandleVisible, setBatchHandleVisible] = useState(false); //批量处理弹窗
  const [pageType, setPageType] = useState('edit'); //编辑弹窗类型
  const [yData, setYData] = useState(300); //table 纵向滚动距离

  // 获取所需字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { payment_method_toll = [] } = allDicts;
    setPaymentMethodOption(payment_method_toll);
  };
  const getDisplayCol = () => {
    listByTableName({ tableName: 'road_toll_record' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(roadTollDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : roadTollDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(roadTollDisplayColumns, disCol, 'key')?.map(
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
  // 批量处理
  const handleBatch = () => {
    setBatchHandleVisible(true);
  };
  useEffect(() => {
    queryCarCodeList();
    getListByDict();
    getDisplayCol();
    setTimeout(() => {
      setYData(getResidueHeightByDOMRect());
    }, 0);
  }, []);
  const totalRows = ({ heavyVehicleToll, amount, emptyToll }: any) => {
    const totalRenderList = [
      { value: '合计' },
      { value: '-', hideInTable: hideColumns(displayColumns, 'yearMonth') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'carTypeDesc') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'cardNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'transportOrderNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'stationName') },
      { value: heavyVehicleToll, hideInTable: hideColumns(displayColumns, 'heavyVehicleToll') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'heavyVehicleTransTime') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'emptyStartPoint') },
      { value: emptyToll, hideInTable: hideColumns(displayColumns, 'emptyToll') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'emptyTransTime') },
      { value: amount, hideInTable: hideColumns(displayColumns, 'amount') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'paymentMethod') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'remark') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'createTime') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'optType') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'auditContent') },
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
  // 点击申请理由查看详情
  const handleDetail = (id: string | number) => {
    setSelectRowKey([id]);
    setPageType('view');
    handleEdit();
  };
  const columns = [
    {
      title: '月份',
      key: 'yearMonth',
      dataIndex: 'yearMonth',
      width: 120,
      align: 'center',
      ellipsis: true,
      valueType: 'dateRange',
      fieldProps: {
        picker: 'month',
        format: 'YYYY-MM',
        ranges: { ...DATE_RANGE },
      },
      formItemProps: { label: '账期区间' },

      hideInTable: hideColumns(displayColumns, 'yearMonth'),
      render: (text: string, record: any) => {
        return <span>{record.yearMonth ? moment(record.yearMonth).format('YY-MM') : ''}</span>;
      },
    },

    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      width: 120,
      ellipsis: true,
      align: 'center',
      valueType: 'select',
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
      title: '卡号',
      key: 'cardNo',
      dataIndex: 'cardNo',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'cardNo'),
    },
    {
      title: '关联运输单',
      key: 'transportOrderNo',
      search: false,
      align: 'center',
      dataIndex: 'transportOrderNo',
      width: 200,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'transportOrderNo'),
    },
    {
      title: '重车起止站点',
      key: 'stationName',
      align: 'center',
      dataIndex: 'stationName',
      formItemProps: { label: '站点' },
      width: 200,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'stationName'),

      render: (test: string, { tollStartPoint, tollEndPoint }: any) => {
        return (
          <Tooltip title={`${tollStartPoint}-${tollEndPoint}`}>
            <span style={{ fontSize: 12 }}>{tollStartPoint}-</span>
            <br />
            <span style={{ fontSize: 12 }}>{tollEndPoint}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '重车过路费',
      key: 'heavyVehicleToll',
      dataIndex: 'heavyVehicleToll',
      search: false,
      width: 120,
      align: 'right',

      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'heavyVehicleToll'),
      render: (_, { heavyVehicleToll }) => {
        return <span>{limitTwoDecimal(heavyVehicleToll ?? 0)}</span>;
      },
    },
    {
      title: '重车交易时间',
      key: 'heavyVehicleTransTime',
      search: false,
      dataIndex: 'heavyVehicleTransTime',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'heavyVehicleTransTime'),

      render: (text: any, { heavyVehicleTransTime }: any) => {
        const date = getFormatDate(heavyVehicleTransTime).split(' ');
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
      title: '空车起止站点',
      key: 'emptyStartPoint',
      align: 'center',
      dataIndex: 'emptyStartPoint',
      width: 200,
      ellipsis: true,
      search: false,
      hideInTable: hideColumns(displayColumns, 'emptyStartPoint'),

      render: (test: string, { emptyStartPoint, emptyEndPoint }: any) => {
        return (
          <Tooltip title={`${emptyStartPoint}-${emptyEndPoint}`}>
            <span style={{ fontSize: 12 }}>{emptyStartPoint}-</span>
            <br />
            <span style={{ fontSize: 12 }}>{emptyEndPoint}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '空车过路费',
      key: 'emptyToll',
      dataIndex: 'emptyToll',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'right',

      hideInTable: hideColumns(displayColumns, 'emptyToll'),
      render: (_, { emptyToll }) => {
        return <span>{limitTwoDecimal(emptyToll ?? 0)}</span>;
      },
    },
    {
      title: '空车交易时间',
      key: 'emptyTransTime',
      search: false,
      dataIndex: 'emptyTransTime',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'emptyTransTime'),

      render: (text: any, { emptyTransTime }: any) => {
        const date = getFormatDate(emptyTransTime).split(' ');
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
      title: '总金额（元）',
      key: 'amount',
      dataIndex: 'amount',
      search: false,
      align: 'right',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'amount'),
      render: (text: number, { amount }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(amount ?? 0)}
          </span>
        );
      },
    },
    {
      title: '付款方式',
      key: 'paymentMethod',
      dataIndex: 'paymentMethod',
      valueType: 'select',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'paymentMethod'),
      align: 'center',

      fieldProps: {
        options: paymentMethodOption,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
    },
    {
      title: '备注',
      key: 'remark',
      search: false,
      dataIndex: 'remark',
      align: 'center',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'remark'),
    },
    {
      title: '创建时间',
      key: 'createTime',
      dataIndex: 'createTime',
      align: 'center',
      valueType: 'dateRange',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'createTime'),

      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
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
    {
      title: '申请处理',
      key: 'optType',
      search: false,
      dataIndex: 'optType',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'optType'),
      render: (_, record: any) => {
        const optTypeMap = {
          1: '新增',
          2: '修改',
          3: '删除',
        };
        return <span>{optTypeMap[record.optType]}</span>;
      },
    },
    {
      title: '申请理由',
      key: 'auditContent',
      search: false,
      dataIndex: 'auditContent',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'auditContent'),
      render: (_, record: any) => {
        return (
          <span
            style={{
              textDecoration: 'underline',
              color: '#1890ff',
              cursor: 'pointer',
            }}
            onClick={() => {
              handleDetail(record.id);
            }}
          >
            {record.auditContent}
          </span>
        );
      },
    },
  ];

  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
    setSelectRows([]);
    setSelectRowKey([]);
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = roadTollDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'road_toll_record',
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
    const targetItem = roadTollDisplayColumns.filter((val: any) => targetKeys.includes(val.key));
    const exportColumn = displayColumns.map((it) => it.title);
    let new_column = exportColumn;
    const index1 = new_column.findIndex((it) => it === '重车起止站点');
    const index2 = new_column.findIndex((it) => it === '空车起止站点');
    if (index1 > 0) {
      new_column.splice(index1, 0, ...['重车过路费起点', '重车过路费终点']);
    }
    if (index2 > 0) {
      new_column.splice(index2, 0, ...['空车收费站起点', '空车收费站终点']);
    }

    new_column = new_column.filter((item) => item !== '重车起止站点' && item !== '空车起止站点');

    const new_list = differenceWith(new_column, targetItem, (arrVal: any, othVal: any) =>
      othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );

    const formParams = formRef?.current?.getFieldsValue();
    const { yearMonth, createTime, paymentMethod, ...rest } = formParams;
    const newParams = {
      ...rest,
      pageNum: 1,
      pageSize: 99999999999,
      createTimeStart: createTime ? moment(createTime[0]).format('YYYY-MM-DD 00:00:00') : '',
      createTimeEnd: createTime ? moment(createTime[1]).format('YYYY-MM-DD 23:59:59') : '',
      yearMonthStart: yearMonth ? moment(yearMonth[0]).format('YYYY-MM') : '',
      yearMonthEnd: yearMonth ? moment(yearMonth[1]).format('YYYY-MM') : '',

      paymentMethodCode: paymentMethod,
      columnList: new_list,
    };
    setExportLoading(true);
    exportData(
      '/logistics/etcTollRecord/export',
      { ...newParams },
      setExportLoading,
      `过路费记录明细-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  const handleEdit = () => {
    setAddFormVisible(true);
  };
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRows(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  // 处理审核
  const handleAudit = (obj: any) => {
    auditTollRecord({
      idList: selectRowKey,
      remark: obj.reason,
      auditStatus: obj.type,
    }).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '处理失败');
        return;
      }
      message.success('处理成功');

      refreshData();
      setBatchHandleVisible(false);
    });
  };
  const addFormProps = {
    addFormVisible,
    selectRowKey,
    paymentMethodOption,
    setAddFormVisible,
    refreshData,
    pageType,
  };
  const batchModalProps = {
    batchHandleVisible,
    selectRowKey,
    setBatchHandleVisible,
    refreshData,
    handleAudit,
  };
  return (
    <>
      {addFormVisible ? <AddForm {...addFormProps} /> : ''}
      {batchHandleVisible ? <BatchModal {...batchModalProps} /> : ''}

      <ProTable
        columns={columns}
        loading={loading}
        scroll={{ x: 1200, y: yData }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        bordered
        rowKey="id"
        formRef={formRef}
        actionRef={ref}
        tableAlertRender={false}
        rowSelection={{
          ...rowSelection,
          type: 'checkbox',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        request={async (params) => {
          setLoading(true);
          const { current, pageSize, yearMonth, createTime, paymentMethod, ...rest } = params;
          delete params.current;
          const new_params = {
            ...rest,
            createTimeStart: createTime ? moment(createTime[0]).format('YYYY-MM-DD 00:00:00') : '',
            createTimeEnd: createTime ? moment(createTime[1]).format('YYYY-MM-DD 23:59:59') : '',
            yearMonthStart: yearMonth ? moment(yearMonth[0]).format('YYYY-MM') : '',
            yearMonthEnd: yearMonth ? moment(yearMonth[1]).format('YYYY-MM') : '',

            paymentMethodCode: paymentMethod,
            pageNum: current,
            pageSize,
          };
          const result: any = await getEtcTollRecordList(new_params);
          let totalData = [
            {
              amount: _.get(result, 'sumEtcRecordVo.sumEtcToll', 0),
              heavyVehicleToll: _.get(result, 'sumEtcRecordVo.sumHeavyVehicleToll', 0),
              emptyToll: _.get(result, 'sumEtcRecordVo.sumEmptyToll', 0),
            },
          ];
          setTotalRow(result.total ? totalData : []);

          return {
            data: result.rows,
            success: true,
            total: result.total,
          };
        }}
        summary={() => {
          return totalRow?.length ? totalRows(totalRow[0]) : null;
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
                  dataSource={roadTollDisplayColumns}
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
              key="edit"
              type="primary"
              onClick={handleEdit}
              disabled={selectRowKey && selectRowKey.length !== 1}
            >
              修改
            </Button>
            <Button
              key="handle"
              type="primary"
              onClick={handleBatch}
              disabled={isCanBatchHandle(selectRows)}
            >
              批量处理
            </Button>
          </Space>
        }
      />
    </>
  );
}
