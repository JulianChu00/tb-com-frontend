import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { DATE_RANGE, PAGE_PROPS, paymentMethodColor } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Image, Table, message } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AddForm from './AddForm';
import { differenceBy, filter, differenceWith } from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';

import ImagePreview from '@/components/ImagePreview';
import { getFormatDate, hideColumns, exportData, getCurrentDate } from '@/utils/utils';
import { getFuelRecordAmount } from '@/services/CarCenter';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';

import { ProFormInstance } from '@ant-design/pro-form';
import { gasRecordDisplayColumns } from '../common';
import { getCarList } from '@/services/Basic';
export default function Index() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单

  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [imgVisible, setImgVisible] = useState(false); //加油图片预览
  const [totalRow, setTotalRow] = useState<any[]>([]); //合计行数据
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [imgIds, setImgIds] = useState([]); // 展示加油量图片
  const [fuelTypeOPtion, setFuelTypeOPtion] = useState([]); // 展示加油量图片
  const [paymentMethodOption, setPaymentMethodOption] = useState([]); // 展示加油量图片
  const [carCodeList, setCarCodeList] = useState([]); //车牌号下拉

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
  useEffect(() => {
    getDisplayCol();
    getListByDict();
    queryCarCodeList();
  }, []);
  const totalRows = ({ fuelVolume, amount }: any) => {
    const totalRenderList = [
      { value: '合计' },
      { value: '-', hideInTable: hideColumns(displayColumns, 'month') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'carType') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'cardNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelTime') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelCity') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelStation') },
      { value: fuelVolume, hideInTable: hideColumns(displayColumns, 'fuelVolume') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'fuelType') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'unitPrice') },
      { value: amount, hideInTable: hideColumns(displayColumns, 'amount') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'paymentMethod') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'automaticallyRead') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'remark') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'creatTime') },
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
                {value || '-'}
              </span>
            </Table.Summary.Cell>
          ))}
        </Table.Summary.Row>
      </Table.Summary>
    );
  };
  const columns = [
    {
      title: '账期区间',
      key: 'accountPeriod',
      dataIndex: 'accountPeriod',
      hideInTable: true,
      valueType: 'dateRange',
      fieldProps: {
        picker: 'month',
        format: 'YYYY-MM',
        ranges: { ...DATE_RANGE },
      },
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '月份',
      key: 'month',
      dataIndex: 'month',
      search: false,
      width: 80,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'month'),
    },
    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      valueType: 'select',
      width: 100,
      ellipsis: true,
      align: 'center',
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
      key: 'carType',
      search: false,
      dataIndex: 'carType',
      width: 100,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'carType'),
    },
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
      title: '加油时间',
      key: 'fuelTime',
      search: false,
      dataIndex: 'fuelTime',
      width: 100,
      ellipsis: true,
      align: 'center',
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
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelCity'),
    },
    {
      title: '加油站名称',
      key: 'fuelStation',
      dataIndex: 'fuelStation',
      width: 120,
      ellipsis: true,
      align: 'center',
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
            {record.fuelVolume}
          </span>
        );
      },
    },
    {
      title: '品种',
      key: 'fuelType',
      dataIndex: 'fuelType',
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
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelType'),
    },
    {
      title: '单价（元/升）',
      key: 'unitPrice',
      search: false,
      dataIndex: 'unitPrice',
      width: 110,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'unitPrice'),
    },
    {
      title: '金额（元）',
      key: 'amount',
      dataIndex: 'amount',
      search: false,
      align: 'right',
      width: 100,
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
            {amount}
          </span>
        );
      },
    },
    {
      title: '付款方式',
      key: 'paymentMethod',
      dataIndex: 'paymentMethod',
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
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'paymentMethod'),

      render: (_, { paymentMethod }) => {
        return <span style={{ color: paymentMethodColor[paymentMethod] }}>{paymentMethod}</span>;
      },
    },
    {
      title: '系统自动读取',
      key: 'automaticallyRead',
      search: false,
      dataIndex: 'automaticallyRead',
      width: 120,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'automaticallyRead'),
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
      hideInTable: hideColumns(displayColumns, 'creatTime'),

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
  //   预览图片
  const handlePreview = (record: any) => {
    const { afterRefuelAttachmentIds } = record;
    const ids = afterRefuelAttachmentIds ? afterRefuelAttachmentIds.split(',') : [];
    setImgIds(ids);
    setImgVisible(true);
  };
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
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

    const formParams = formRef?.current?.getFieldsValue();
    const { current, pageSize, accountPeriod, creatTime, fuelStation, paymentMethod, ...rest } =
      formParams;
    const newParams = {
      pageNum: 1,
      pageSize: 99999999999,
      createTimeStart: creatTime ? creatTime[0] : '',
      createTimeEnd: creatTime ? creatTime[1] : '',
      orderTimeStart: accountPeriod ? accountPeriod[0] : '',
      orderTimeEnd: accountPeriod ? accountPeriod[1] : '',
      stationName: fuelStation,
      paymentMethodCode: paymentMethod,
      ...rest,
      columnList: new_list,
    };

    setExportLoading(true);
    exportData(
      '/logistics/fuelRecord/export',
      { ...newParams },
      setExportLoading,
      `付款单数据-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  const handleEdit = () => {
    setAddFormVisible(true);
  };
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };

  const addFormProps = {
    addFormVisible,
    selectRowKey,
    setAddFormVisible,
    refreshData,
  };
  return (
    <>
      {addFormVisible ? <AddForm {...addFormProps} /> : ''}
      {/* 附件左右切换预览 */}
      <ImagePreview imgIds={imgIds} imgVisible={imgVisible} setImgVisible={setImgVisible} />
      <ProTable
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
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
          const {
            current,
            pageSize,
            accountPeriod,
            creatTime,
            fuelStation,
            paymentMethod,
            ...rest
          } = params;
          delete params.current;
          const new_params = {
            ...rest,
            createTimeStart: creatTime ? creatTime[0] : '',
            createTimeEnd: creatTime ? creatTime[1] : '',
            orderTimeStart: accountPeriod ? accountPeriod[0] : '',
            orderTimeEnd: accountPeriod ? accountPeriod[1] : '',
            stationName: fuelStation,
            paymentMethodCode: paymentMethod,
            pageNum: current,
            pageSize,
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
          </Space>
        }
      />
    </>
  );
}
