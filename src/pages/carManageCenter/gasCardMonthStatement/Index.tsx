/*
 * @fileTile:
 * @Description:油卡月结
 * @Autor: zsf
 * @Date: 2023-12-20 10:09:00
 * @LastEditTime: 2023-12-20 15:20:26
 */

import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { DATE_RANGE, PAGE_PROPS, transactionTypeColor } from '@/utils/common';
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
} from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import UploadModal from '../components/UploadModal';
import { getFormatDate, getMomentDate, useCallbackState } from '@/utils/utils';
import type { ProFormInstance } from '@ant-design/pro-form';
import moment from 'moment';
import PaginationIndex from '@/pages/expense/components/PaginationIndex';
const { confirm } = Modal;
export default function Index() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKeys, setSelectRowKeys] = useState([]); //选中数据key
  const [editRowkey, setEditRowkey] = useState(''); //移入行标记
  const [selectRowItem, setSelectRowItem] = useState<any[]>([]); //选中数据
  const [uploadVisible, setUploadVisible] = useState(false); //导入
  const [uploadType, setUploadType] = useState(''); //导入类型
  const [initTableData, setInitTableData] = useState<any[]>([]); //初始化获取的表格数据
  const [tableData, setTableData] = useState<any[]>([]); //表格数据
  const [totalData, setTotalData] = useState(0); //表格总数
  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });

  const columns = [
    {
      title: '账期区间',
      key: 'accountPeriod',
      dataIndex: 'accountPeriod',
      hideInTable: true,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 100,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '月份',
      key: 'month',
      dataIndex: 'month',
      search: false,
      width: 100,
      ellipsis: true,
      align: 'center',
      render: (text: string, record: any) => {
        if (record.id === editRowkey) {
          return (
            <DatePicker
              picker="month"
              allowClear={false}
              value={getMomentDate(record.month)}
              style={{ width: '100%' }}
              onChange={(date: any, dateString: string) => {
                handleInputChange(dateString, 'month', record.id);
              }}
            />
          );
        }
        return <span>{record.month ? moment(record.month).format('YY-MM') : ''}</span>;
      },
    },
    {
      title: '交易流水',
      key: 'transactionFlow',
      dataIndex: 'transactionFlow',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '所属车辆',
      key: 'belongCar',
      dataIndex: 'belongCar',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '车型',
      key: 'carType',
      search: false,
      dataIndex: 'carType',
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '卡号',
      key: 'cardNo',
      dataIndex: 'cardNo',
      width: 180,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '交易地点',
      key: 'transactionPlace',
      dataIndex: 'transactionPlace',
      hideInTable: true,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '操作人',
      key: 'operater',
      dataIndex: 'operater',
      hideInTable: true,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '付款方式',
      key: 'paymentMethod',
      dataIndex: 'paymentMethod',
      valueType: 'select',
      valueEnum: {
        1: '中石油卡支付',
        2: '中石化卡支付',
        3: '中石化积分支付',
        4: '现金支付',
      },
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '交易类型',
      key: 'transactionTypeCode',
      dataIndex: 'transactionTypeCode',
      valueType: 'select',
      valueEnum: {
        1: '充值',
        2: '扣减',
        3: '消费',
      },
      width: 120,
      ellipsis: true,
      align: 'center',
      render: (text: number, { id, transactionType, transactionTypeCode }) => {
        if (id === editRowkey) {
          return (
            <Select
              placeholder="请选择"
              value={transactionTypeCode}
              labelInValue
              options={[
                { value: 1, label: '充值' },
                { value: 2, label: '扣减' },
                { value: 3, label: '消费' },
              ]}
              onChange={(value) => {
                console.log(value);
                handleInputChange(value, 'transactionTypeCode', id);
              }}
            />
          );
        }
        return (
          <span style={{ color: transactionTypeColor[transactionType] }}>{transactionType}</span>
        );
      },
    },
    {
      title: '品种',
      key: 'fuelType',
      search: false,
      dataIndex: 'fuelType',
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '交易时间',
      key: 'transactionTime',
      dataIndex: 'transactionTime',
      align: 'center',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 120,
      ellipsis: true,
      render: (text: any, { transactionTime }: any) => {
        const date = getFormatDate(transactionTime).split(' ');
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
      key: 'unit',
      dataIndex: 'unit',
      search: false,
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '加油量',
      key: 'fuelVolume',
      search: false,
      dataIndex: 'fuelVolume',
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '金额/积分',
      key: 'amount',
      dataIndex: 'amount',
      align: 'right',
      search: false,
      width: 120,
      ellipsis: true,
      render: (text: number, { id, amount }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入"
              value={amount}
              controls={false}
              precision={2}
              onInput={(value) => {
                handleInputChange(value, 'amount', id);
              }}
            />
          );
        }
        return <span>{text}</span>;
      },
    },
    {
      title: '卡内余额',
      key: 'cardIntegral',
      dataIndex: 'cardIntegral',
      search: false,
      align: 'right',
      width: 120,
      ellipsis: true,
      render: (_, { cardIntegral }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {cardIntegral}
          </span>
        );
      },
    },
    {
      title: '奖励积分',
      key: 'estimatedBalance',
      search: false,
      dataIndex: 'estimatedBalance',
      width: 120,
      ellipsis: true,
      align: 'center',
      render: (text: number, { id, estimatedBalance }) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入"
              value={estimatedBalance}
              controls={false}
              precision={2}
              onInput={(value) => {
                handleInputChange(value, 'estimatedBalance', id);
              }}
            />
          );
        }
        return <span>{text}</span>;
      },
    },
    {
      title: '数据来源',
      key: 'dataSource',
      dataIndex: 'dataSource',
      valueType: 'select',
      valueEnum: {
        1: '物流系统',
        2: '邦运通',
        3: '人工导入',
      },
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '备注',
      key: 'remark',
      search: false,
      dataIndex: 'remark',
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '创建时间',
      key: 'creatTime',
      search: false,
      dataIndex: 'creatTime',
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
  ];
  // 输入表格数据
  const handleInputChange = (val: any, name: string, id: React.Key) => {
    // 找出修改的这一行数据的初始值
    const currentRowInit: any = initTableData.find((it) => it.id === id);
    const nameList = ['month'];
    const new_tableData = tableData.map((item: any) => {
      // 修改账期、运费归属，管理公司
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
          if (name === 'transactionTypeCode') {
            // 修改管理公司 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              transactionType: val.label,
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
    console.log(formParams);
    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
    // freightAttributionIdList
    const {
      settleTime,
      stateOperateTime,
      carrierName,
      stateDesc,
      plateNumber,
      transportCreateTime,
      settleMonth,
      loadingTime,
      costCenter,
      loadingFarm: loadingFarmValue,
      unloadingFarm: unloadingFarmValue,
      ...restParams
    } = formParams;
    const { pageNum, pageSize } = pageParams;
    const newPageNum = pageProps?.pageNum;
    const newPageSize = pageProps?.pageSize;
    const queryParams = {
      ...restParams,
      pageNum: newPageNum || pageNum,
      pageSize: newPageSize || pageSize,
    };
    return queryParams;
  };
  // 查询列表
  const queryCarrierPigList = (pageProps?: any) => {
    console.log('查询');
    // setLoading(true);
    const queryParams = getQueryParams(pageProps);
    setTableData([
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
        validityPeriod: '2055-12-31',
        cardStatus: '正常',
        belongCar: '苏A12345',
        carType: '9.6米恒温车',
        lastUse: '2024-01-04 08:40:32',
        remark: '谷昌洋666',
        creatTime: '2024-01-03 08:40:32',
        paymentMethod: '现金支付',
        unit: 8.15,
        fuelType: '0号柴油',
        fuelVolume: 300,
        fuelStation: '铁心桥加油站',
        fuelCity: '南京',
        fuelTime: '2024-01-05 18:03:25',
        amount: 2543.25,
        month: '2024-01',
        transactionTime: '2024-01-05 18:03:25',
        transactionType: '消费',
        transactionTypeCode: 3,
      },
      {
        id: 2,
        initBalance: 80000,
        costAmount: 30000,
        estimatedBalance: 50000,
        monthlyCostAmount: 150000,
        monthlyReconciliationBalance: 70000,
        cardIntegral: 2000,
        saleCompany: '中石油',
        lastRecharge: '2024-01-04 08:40:32',
        lastRechargePeriod: '2024-01-04～2024-01-05',
        lastRefuel: '2024-01-04 08:40:32',
        assignDate: '2024-01-01 08:40:32',
        cardType: '借记卡',
        cardNo: '5632214254564234',
        cardholder: '谷昌洋',
        validityPeriod: '2055-12-31',
        cardStatus: '挂失',
        belongCar: '苏B12345',
        carType: '9.6米恒温车',
        lastUse: '2024-01-04 08:40:32',
        remark: '谷昌洋666',
        creatTime: '2024-01-03 08:40:32',
        paymentMethod: '中石化卡支付',
        unit: 8.15,
        fuelType: '0号柴油',
        fuelVolume: 300,
        fuelStation: '铁心桥加油站',
        fuelCity: '南京',
        fuelTime: '2024-01-05 18:03:25',
        amount: 2543.25,
        month: '2024-01',
        transactionTime: '2024-01-05 18:03:25',
        transactionType: '充值',
        transactionTypeCode: 1,
      },
    ]);
    setInitTableData([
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
        validityPeriod: '2055-12-31',
        cardStatus: '正常',
        belongCar: '苏A12345',
        carType: '9.6米恒温车',
        lastUse: '2024-01-04 08:40:32',
        remark: '谷昌洋666',
        creatTime: '2024-01-03 08:40:32',
        paymentMethod: '现金支付',
        unit: 8.15,
        fuelType: '0号柴油',
        fuelVolume: 300,
        fuelStation: '铁心桥加油站',
        fuelCity: '南京',
        fuelTime: '2024-01-05 18:03:25',
        amount: 2543.25,
        month: '2024-01',
        transactionTime: '2024-01-05 18:03:25',
        transactionType: '消费',
        transactionTypeCode: 3,
      },
      {
        id: 2,
        initBalance: 80000,
        costAmount: 30000,
        estimatedBalance: 50000,
        monthlyCostAmount: 150000,
        monthlyReconciliationBalance: 70000,
        cardIntegral: 2000,
        saleCompany: '中石油',
        lastRecharge: '2024-01-04 08:40:32',
        lastRechargePeriod: '2024-01-04～2024-01-05',
        lastRefuel: '2024-01-04 08:40:32',
        assignDate: '2024-01-01 08:40:32',
        cardType: '借记卡',
        cardNo: '5632214254564234',
        cardholder: '谷昌洋',
        validityPeriod: '2055-12-31',
        cardStatus: '挂失',
        belongCar: '苏B12345',
        carType: '9.6米恒温车',
        lastUse: '2024-01-04 08:40:32',
        remark: '谷昌洋666',
        creatTime: '2024-01-03 08:40:32',
        paymentMethod: '中石化卡支付',
        unit: 8.15,
        fuelType: '0号柴油',
        fuelVolume: 300,
        fuelStation: '铁心桥加油站',
        fuelCity: '南京',
        fuelTime: '2024-01-05 18:03:25',
        amount: 2543.25,
        month: '2024-01',
        transactionTime: '2024-01-05 18:03:25',
        transactionType: '充值',
        transactionTypeCode: 1,
      },
    ]);
    setTotalData(2);
    // carrierPigList({ ...queryParams })
    //   .then((res: any) => {
    //     if (res.success) {
    //       const sourceData = res.data || [];
    //       const data = sourceData.filter((val) => val.plateNumber !== '合计');
    //       setTableData(data);
    //       setTotalRow(sourceData.slice(-1));
    //       setInitTableData(data);
    //       setTotalData(res.total);
    //       setLoading(false);
    //     }
    //   })
    //   .catch(() => {
    //     setLoading(false);
    //   });
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryCarrierPigList(data);
    });
  };
  // 刷新列表
  const refreshData = () => {
    // ref?.current?.reload(); // 刷新表格数据
    queryCarrierPigList();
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
    queryCarrierPigList();
  }, []);

  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };
  const downLoadData = () => {};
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
  // 保存数据接口-重算
  const handleSaveData = (data: any[], callback?: any) => {
    console.log('保存数据');
    // setLoading(true);
    // return carrierPigSapSave({ settleModifyInfoList: data })
    //   .then((res: any) => {
    //     if (res.code === 200) {
    //       message.success('保存数据成功');
    //       // callback不是布尔类型 并且存在------函数
    //       if (typeof callback !== 'boolean' && callback) {
    //         callback();
    //         refreshData();
    //         // callback是布尔类型 并且为true
    //       } else if (typeof callback === 'boolean' && callback) {
    //         refreshData();
    //       }
    //     } else {
    //       const data = res.data || [];
    //       Modal.error({
    //         title: '异常提示',
    //         content: data.length ? data[0].calcStatus : '保存数据失败',
    //       });
    //     }
    //   })
    //   .finally(() => {
    //     setLoading(false);
    //   });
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
    console.log('删除数据');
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
  };

  return (
    <>
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}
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
              key="import1"
              onClick={() => {
                handleImport('zsh');
              }}
              //   disabled={selectRowKeys && selectRowKeys.length === 1}
            >
              导入月结消费清单-中石化
            </Button>
            <Button
              key="import2"
              onClick={() => {
                handleImport('zsy');
              }}
              //   disabled={selectRowKeys && selectRowKeys.length === 1}
            >
              导入月结消费清单-中石油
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
