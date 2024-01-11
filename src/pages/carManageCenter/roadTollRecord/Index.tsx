/*
 * @fileTile:
 * @Description: 过路费记录明细
 * @Autor: zsf
 * @Date: 2023-12-21 14:12:06
 * @LastEditTime: 2024-01-11 14:18:25
 */
import React, { useEffect, useState } from 'react';
import ProTable from '@ant-design/pro-table';
import { DATE_RANGE, PAGE_PROPS } from '@/utils/common';
import { Button, Popconfirm, Space, Tooltip, Transfer, Image } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AddForm from './AddForm';
import ImagePreview from '@/components/ImagePreview';
import { getEtcTollRecordList } from '@/services/CarCenter';
import { getFormatDate } from '@/utils/utils';
import { getCarList } from '@/services/Basic';
import { roadTollDisplayColumns } from '../common';
export default function Index() {
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [imgVisible, setImgVisible] = useState(false); //加油图片预览
  const [carCodeList, setCarCodeList] = useState([]); //车牌号下拉
  const [paymentMethodOption, setPaymentMethodOption] = useState([]); // 展示加油量图片
  // 获取所需字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { payment_method_fuel = [] } = allDicts;
    setPaymentMethodOption(payment_method_fuel);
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
    queryCarCodeList();
    getListByDict();
  }, []);
  const columns = [
    {
      title: '账期区间',
      key: 'orderType',
      dataIndex: 'orderType',
      hideInTable: true,
      valueType: 'dateRange',
      width: 120,
      ellipsis: true,
      fieldProps: {
        picker: 'month',
        format: 'YYYY-MM',
        ranges: { ...DATE_RANGE },
      },
    },
    {
      title: '月份',
      key: 'month',
      dataIndex: 'month',
      search: false,
      width: 120,
      ellipsis: true,
    },

    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      width: 120,
      ellipsis: true,
      valueType: 'select',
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
      key: 'carType',
      search: false,
      dataIndex: 'carType',
      width: 120,
      ellipsis: true,
    },
    {
      title: '卡号',
      key: 'cardNo',
      dataIndex: 'cardNo',
      width: 120,
      ellipsis: true,
    },
    {
      title: '关联运输单',
      key: 'transportOrderNo',
      search: false,
      dataIndex: 'transportOrderNo',
      width: 200,
      ellipsis: true,
    },
    {
      title: '过路费起止站点',
      key: 'stationName',
      dataIndex: 'stationName',
      formItemProps: { label: '站点' },
      width: 200,
      ellipsis: true,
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
      ellipsis: true,
    },
    {
      title: '重车交易时间',
      key: 'heavyVehicleTransTime',
      search: false,
      dataIndex: 'heavyVehicleTransTime',
      width: 120,
      ellipsis: true,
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
      title: '空车过路费',
      key: 'emptyToll',
      dataIndex: 'emptyToll',
      search: false,
      width: 120,
      ellipsis: true,
    },
    {
      title: '空车交易时间',
      key: 'emptyTransTime',
      search: false,
      dataIndex: 'emptyTransTime',
      width: 120,
      ellipsis: true,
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
    },
    {
      title: '付款方式',
      key: 'paymentMethod',
      dataIndex: 'paymentMethod',
      valueType: 'select',
      width: 120,
      ellipsis: true,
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
      width: 120,
      ellipsis: true,
    },
    {
      title: '创建时间',
      key: 'createTime',
      dataIndex: 'createTime',
      valueType: 'dateRange',
      width: 120,
      ellipsis: true,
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
  ];
  //   预览图片
  const handlePreview = (record: any) => {
    setImgVisible(true);
  };
  const refreshData = () => {};
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };
  const downLoadData = () => {};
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
    paymentMethodOption,
    setAddFormVisible,
    refreshData,
  };
  const imgIds = [958271, 958272, 958273];
  return (
    <>
      {addFormVisible ? <AddForm {...addFormProps} /> : ''}
      {/* 附件左右切换预览 */}
      <ImagePreview imgIds={imgIds} imgVisible={imgVisible} setImgVisible={setImgVisible} />
      <ProTable
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{ ...PAGE_PROPS }}
        options={false}
        rowKey="id"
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
          const result: any = await getEtcTollRecordList(new_params);

          return {
            data: result.rows,
            success: true,
            total: result.total,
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
