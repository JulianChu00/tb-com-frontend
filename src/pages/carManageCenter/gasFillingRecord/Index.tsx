import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import {
  DATE_RANGE,
  PAGE_PROPS,
  paymentMethodColor,
  gasRecordDisplayColumns,
} from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Table, message } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AddForm from './AddForm';
import { differenceBy, filter, differenceWith } from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import styles from '../carManage.less';
import ImagePreview from '@/components/ImagePreview';
import {
  getFormatDate,
  hideColumns,
  exportData,
  getCurrentDate,
  getResidueHeightByDOMRect,
  replaceRouteUrl,
  limitTwoDecimal,
} from '@/utils/utils';
import { auditFuelRecord, getFuelRecordAmount } from '@/services/CarCenter';

import { ProFormInstance } from '@ant-design/pro-form';
import { getCarList } from '@/services/Basic';
import moment from 'moment';
import BatchModal from './BatchModal';
const isCanBatchHandle = (selectedRows: any) => {
  if (selectedRows && selectedRows.length !== 1) return true;
  // 是否有处理过的数据
  const data = selectedRows.filter((it: any) => [2, 3, 4].includes(it.auditStatus));

  if (data && data.length) {
    return true;
  }
  return false;
};
export default function Index(props: any) {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const { cardNo } = props.location.query; // url传递的参数
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRows, setSelectRows] = useState([]); //选中数据
  const [imgVisible, setImgVisible] = useState(false); //加油图片预览
  const [totalRow, setTotalRow] = useState<any[]>([]); //合计行数据
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [imgIds, setImgIds] = useState([]); // 展示加油量图片
  const [fuelTypeOPtion, setFuelTypeOPtion] = useState([]); // 展示加油量图片
  const [paymentMethodOption, setPaymentMethodOption] = useState([]); // 展示加油量图片
  const [carCodeList, setCarCodeList] = useState([]); //车牌号下拉
  const [yData, setYData] = useState(300); //table 纵向滚动距离
  const [batchHandleVisible, setBatchHandleVisible] = useState(false); //批量处理弹窗
  const [pageType, setPageType] = useState('edit'); //编辑弹窗类型
  const [queryAllFlag, setQueryAllFlag] = useState(false); //	查询所有标识(true:查询所有 false:只查询有效)
  const getDisplayCol = () => {
    listByTableName({ tableName: 'car_gas_record' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(gasRecordDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : gasRecordDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(gasRecordDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  // 获取所需字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { fuel_type = [], payment_method_fuel = [] } = allDicts;
    setPaymentMethodOption(payment_method_fuel);
    setFuelTypeOPtion(fuel_type);
  };
  // 获取车牌号下拉
  const queryCarCodeList = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setCarCodeList(res.data || []);
      }
    });
  };
  const encrypt = (num, key) => {
    return num ^ key;
  };
  useEffect(() => {
    getDisplayCol();
    getListByDict();
    queryCarCodeList();
    setTimeout(() => {
      setYData(getResidueHeightByDOMRect());
    }, 0);
    console.log(encrypt(Number('02020650'), 123456), 'ssss');
  }, []);
  useEffect(() => {
    if (cardNo) {
      formRef.current?.setFieldValue('cardNo', cardNo);
      formRef.current?.submit();
      replaceRouteUrl();
      refreshData();
    }
  }, [cardNo]);
  const totalRows = ({ fuelVolume, amount }: any) => {
    const totalRenderList = [
      { value: '-' },
      { value: '-', hideInTable: hideColumns(displayColumns, 'yearMonth') },
      { value: '合计', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'carTypeDesc') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'cardNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelTime') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelCity') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelStation') },
      { value: fuelVolume, hideInTable: hideColumns(displayColumns, 'fuelVolume') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelType') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'unitPrice') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'payableAmount') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'discountAmount') },
      { value: amount, hideInTable: hideColumns(displayColumns, 'amount') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'paymentMethod') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'systemAutoRead') },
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
  const columns = [
    {
      title: '月份',
      key: 'yearMonth',
      dataIndex: 'yearMonth',
      valueType: 'dateRange',
      align: 'center',
      width: 80,
      ellipsis: true,
      formItemProps: { label: '账期区间' },
      fieldProps: {
        picker: 'month',
        format: 'YYYY-MM',
        ranges: { ...DATE_RANGE },
      },
      hideInTable: hideColumns(displayColumns, 'yearMonth'),
      render: (text: string, { yearMonth }) => {
        return <span>{yearMonth ? moment(yearMonth).format('YY-MM') : ''}</span>;
      },
    },
    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      valueType: 'select',
      align: 'center',
      width: 100,
      ellipsis: true,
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
      hideInTable: hideColumns(displayColumns, 'plateNumber'),
    },
    {
      title: '车型',
      key: 'carTypeDesc',
      search: false,
      dataIndex: 'carTypeDesc',
      align: 'center',
      width: 100,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'carTypeDesc'),
    },
    {
      title: '卡号',
      key: 'cardNo',
      dataIndex: 'cardNo',
      width: 180,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'cardNo'),
      renderText: (text: string, { sameCardFlag }) => {
        return (
          <span
            style={{
              color: sameCardFlag ? '#000' : 'red',
            }}
          >
            {text}
          </span>
        );
      },
    },
    {
      title: '加油时间',
      key: 'fuelTime',
      search: false,
      dataIndex: 'fuelTime',
      align: 'center',
      width: 100,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'fuelTime'),

      render: (text: any, { fuelTime }: any) => {
        const date = getFormatDate(fuelTime).split(' ');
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
      title: '加油城市',
      key: 'fuelCity',
      search: false,
      dataIndex: 'fuelCity',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'fuelCity'),
    },
    {
      title: '加油站名称',
      key: 'fuelStation',
      align: 'center',
      dataIndex: 'fuelStation',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'fuelStation'),
    },
    {
      title: '加油量（升）',
      key: 'fuelVolume',
      search: false,
      dataIndex: 'fuelVolume',
      align: 'right',
      width: 110,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'fuelVolume'),

      render: (text: string | number, record: any) => {
        if (record.displayRefuelAttachmentIds) {
          return (
            <span
              style={{
                color: '#1f87f5',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
              onClick={() => {
                handlePreview(record);
              }}
            >
              {limitTwoDecimal(record.fuelVolume ?? 0)}
            </span>
          );
        }
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(record.fuelVolume ?? 0)}
          </span>
        );
      },
    },
    {
      title: '品种',
      key: 'fuelType',
      dataIndex: 'fuelType',
      align: 'center',
      valueType: 'select',
      fieldProps: {
        options: fuelTypeOPtion,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
      width: 100,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'fuelType'),
    },
    {
      title: '单价（元/升）',
      key: 'unitPrice',
      search: false,
      dataIndex: 'unitPrice',
      width: 110,
      ellipsis: true,
      align: 'right',

      hideInTable: hideColumns(displayColumns, 'unitPrice'),
      render: (_, record: any) => {
        return <span>{limitTwoDecimal(record.unitPrice ?? 0)}</span>;
      },
    },
    {
      title: '应付金额（元）/积分',
      key: 'payableAmount',
      dataIndex: 'payableAmount',
      search: false,
      align: 'right',
      width: 150,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'payableAmount'),

      render: (_, { payableAmount }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(payableAmount ?? 0)}
          </span>
        );
      },
    },
    {
      title: '折扣金额（元）',
      key: 'discountAmount',
      dataIndex: 'discountAmount',
      search: false,
      align: 'right',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'discountAmount'),

      render: (_, { discountAmount }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(discountAmount ?? 0)}
          </span>
        );
      },
    },
    {
      title: '支付金额（元）',
      key: 'amount',
      dataIndex: 'amount',
      search: false,
      align: 'right',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'amount'),

      render: (_, { amount }) => {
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
      align: 'center',
      valueType: 'select',
      fieldProps: {
        options: paymentMethodOption,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
      width: 110,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'paymentMethod'),

      render: (_, { paymentMethod }) => {
        return <span style={{ color: paymentMethodColor[paymentMethod] }}>{paymentMethod}</span>;
      },
    },
    {
      title: '系统自动读取',
      key: 'systemAutoRead',
      search: false,
      align: 'center',
      dataIndex: 'systemAutoRead',
      width: 120,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'systemAutoRead'),
      render: (text: string, { systemAutoRead }) => {
        const newSystemAutoRead = systemAutoRead ? JSON.parse(systemAutoRead) : {};
        if (JSON.stringify(newSystemAutoRead) === '{}') {
          return <span style={{ color: 'red' }}>读取失败</span>;
        }
        return (
          <>
            <div>加油量：{limitTwoDecimal(newSystemAutoRead.fuelVolume ?? 0)}</div>
            <div>单价：{limitTwoDecimal(newSystemAutoRead.unitPrice ?? 0)}</div>
            <div>金额：{limitTwoDecimal(newSystemAutoRead.amount ?? 0)}</div>
          </>
        );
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
      dataIndex: 'createTime',
      align: 'center',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 100,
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
  //   预览图片
  const handlePreview = (record: any) => {
    const { displayRefuelAttachmentIds } = record;
    const ids = displayRefuelAttachmentIds ? displayRefuelAttachmentIds.split(';') : [];
    setImgIds(ids);
    setImgVisible(true);
  };
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
    setSelectRowKey([]);
    setSelectRows([]);
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = gasRecordDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'car_gas_record',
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
    const targetItem = gasRecordDisplayColumns.filter((val: any) => targetKeys.includes(val.key));
    const exportColumn = displayColumns.map((it) => it.title);
    const new_list = differenceWith(exportColumn, targetItem, (arrVal: any, othVal: any) =>
      othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    // idList
    const formParams = formRef?.current?.getFieldsValue();
    const { yearMonth, createTime, fuelStation, paymentMethod, ...rest } = formParams;
    let newParams = {
      pageNum: 1,
      pageSize: 99999999999,
      createTimeStart: createTime ? moment(createTime[0]).format('YYYY-MM-DD 00:00:00') : '',
      createTimeEnd: createTime ? moment(createTime[1]).format('YYYY-MM-DD 23:59:59') : '',
      yearMonthStart: yearMonth ? moment(yearMonth[0]).format('YYYY-MM') : '',
      yearMonthEnd: yearMonth ? moment(yearMonth[1]).format('YYYY-MM') : '',
      stationName: fuelStation,
      paymentMethodCode: paymentMethod,
      ...rest,
      columnList: new_list,
    };
    if (selectRowKey.length) {
      newParams = {
        idList: selectRowKey,
        columnList: new_list,
      };
    }
    setExportLoading(true);
    exportData(
      '/logistics/fuelRecord/export',
      { ...newParams },
      setExportLoading,
      `加油记录明细-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  const handleEdit = () => {
    setAddFormVisible(true);
  };
  // 批量处理
  const handleBatch = () => {
    setBatchHandleVisible(true);
  };
  // 点击显示删除单据
  const handleShowDeleteData = () => {
    setQueryAllFlag(() => !queryAllFlag);
    refreshData();
  };
  // 点击申请理由查看详情
  const handleDetail = (id: string | number) => {
    setSelectRowKey([id]);
    setPageType('view');
    handleEdit();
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
    auditFuelRecord({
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
      {/* 附件左右切换预览 */}
      <ImagePreview imgIds={imgIds} imgVisible={imgVisible} setImgVisible={setImgVisible} />
      <ProTable
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200, y: yData }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        rowKey="id"
        actionRef={ref}
        formRef={formRef}
        rowSelection={rowSelection}
        tableAlertRender={false}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        request={async (params) => {
          setLoading(true);
          const { current, pageSize, yearMonth, createTime, fuelStation, paymentMethod, ...rest } =
            params;
          delete params.current;
          const new_params = {
            ...rest,
            createTimeStart: createTime ? moment(createTime[0]).format('YYYY-MM-DD 00:00:00') : '',
            createTimeEnd: createTime ? moment(createTime[1]).format('YYYY-MM-DD 23:59:59') : '',
            yearMonthStart: yearMonth ? moment(yearMonth[0]).format('YYYY-MM') : '',
            yearMonthEnd: yearMonth ? moment(yearMonth[1]).format('YYYY-MM') : '',
            stationName: fuelStation,
            paymentMethodCode: paymentMethod,
            pageNum: current,
            pageSize,
            queryAllFlag,
          };
          const result: any = await getFuelRecordAmount(new_params);
          let totalData = [
            {
              fuelVolume: result.sumFuelVolume,
              amount: result.sumAmount,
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
                  dataSource={gasRecordDisplayColumns}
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
            <div
              key="showDelete"
              className={queryAllFlag ? styles.showDeleteDataChecked : styles.showDeleteData}
              onClick={handleShowDeleteData}
            >
              显示删除单据
            </div>
          </Space>
        }
      />
    </>
  );
}
