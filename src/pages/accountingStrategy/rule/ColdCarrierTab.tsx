/*
 * @fileTile:
 * @Description:计费规则-客户结算规则
 * @Autor: zsf
 * @Date: 2022-12-01 13:32:32
 * @LastEditTime: 2024-04-09 17:03:55
 */

import React, { useEffect, useState, useRef } from 'react';

import { GridContent } from '@ant-design/pro-layout';
import { ActionType, ProTable } from '@ant-design/pro-table';
import {
  SearchOutlined,
  EditOutlined,
  MessageOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import {
  Tooltip,
  Space,
  Switch,
  message,
  InputNumber,
  Popconfirm,
  Button,
  Divider,
  Input,
  Cascader,
  Select,
} from 'antd';
import { useCallbackState, formatDictData, getRowSpanData } from '@/utils/utils';
import styles from './ruleStyle.less';
import lodash, { get } from 'lodash';
const { cloneDeep } = lodash;

import PaginationIndex from '@/pages/expense/components/PaginationIndex';
import { getAllSettleRule, updateFeeSwitch, updateMainRules } from '@/services/Rules';
import { getAllL3DeptList } from '@/services/System';
import { getAllLevelLoadingFactory, getOwnRoleRegionList } from '@/services/Common';
import FixedFeeModal from './components/FixedFeeModal';
import FeeDescriptionModal from './components/FeeDescriptionModal';
import PigTransferRulesModal from './components/PigTransferRulesModal';
import FeedTransModalRulesModal from './components/FeedTransModal';
import SecondPigSlaughterRulesTransModal from './components/SecondPigSlaughterTransModal';
import PigSlaughterTransModalRulesModal from './components/PigSlaughterTransModal';
import FixedCarModal from './components/FixedCarModal';
import AllRulesModalCopy from './components/AllRulesModalCopy';
import MonthlyExecutionModal from './components/MonthlyExecutionModal';

export default function CustomerTab() {
  const tableRef = useRef<ActionType>();
  const [allRuleVisible, setAllRuleVisible] = useState(false);
  const [tableData, setTableData] = useState([]); //表格数据
  const [totalData, setTotalData] = useState(0); //表格总数
  const [yData, setYData] = useState(300); //table 纵向滚动距离
  const [loading, setLoading] = useState(false);
  const [deptList, setDeptList] = useState([]); //大区列表
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); // 车辆用途下拉（子属性）
  const [carTypeList, setCarTypeList] = useState([]); // 车辆类型下拉
  const [currentRow, setCurrentRow] = useState({});
  const [fixedFeeModalVisible, setFixedFeeModalVisible] = useState(false); // 固定费用计费项弹窗
  const [feeDescriptionModalVisible, setFeeDescriptionModalVisible] = useState(false); // 费用说明弹窗
  const [pigTransferModal, setPigTransferTransModal] = useState(false); // 生猪运输规则详情弹窗
  const [feedTransModal, setFeedTransModal] = useState(false); // 饲料运输规则详情弹窗
  const [pigSlaughterTransModal, setPigSlaughterTransModal] = useState(false); // 肥猪送宰规则详情弹窗
  const [secondPigSlaughterTransModal, setSecondPigSlaughterTransModal] = useState(false); // 肥猪送宰（二次育肥）规则详情弹窗
  const [fixedCarModal, setFixedCarModal] = useState(false); // 固定场车辆规则详情弹窗
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>(() => []);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场下拉
  const [feeSwitchparams, setFeeSwitchparams] = useState({});
  const [queryParams, setQueryParams] = useState({});
  const [monthlyExecutioVisible, setMonthlyExecutionVisible] = useState(false); //当月运费
  const [editRowKey, setEditRowKey] = useState(''); //修改行标记

  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { car_sub_attribute = [], car_type = [] } = allDicts;
    const new_car_sub_attribute=car_sub_attribute.map((it)=>{
      return {
        ...it,
        dictValue:Number(it.dictValue)
      }
    })
    setCarSubAttributeList(new_car_sub_attribute);
    setCarTypeList(car_type);
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      setAllLevelLoadingFactory(res.data || []);
    });
  };
  const formatData = (data: string | any[]) => {
    const obj = {};
    for (let i = 0; i < data.length; i++) {
      obj[data[i].deptId] = data[i].deptName;
    }
    return obj;
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
  /* const queryAllL3DeptList = () => {
    getAllL3DeptList().then((res: any) => {
      if (res.code === 200) {
        const filterArr = res.data?.filter((val: any) => val.email == '3');
        setDeptList(filterArr);
      } else {
        setDeptList([]);
      }
    });
  }; */
  // 处理查询参数
  const handleParams = (params: any, pages: any) => {
    // 查询条件删除前后多余空格
    for (let key in params) {
      params[key] = typeof params[key] === 'string' ? params[key].trim() : params[key];
    }
    const { deptIdListStr, carSubAttributeCodeListStr, carTypeCodeListStr } = params;
    const newParams = {
      ...pages,
      ...params,
      deptIdListStr: deptIdListStr?.toString(),
      carSubAttributeCodeListStr: carSubAttributeCodeListStr?.toString(),
      carTypeCodeListStr: carTypeCodeListStr?.toString(),
      category: 1,
    };
    return newParams;
  };
  //   初始化列表
  const queryDataList = (params: any = {}, pages: any = { pageNum: 1, pageSize: 20 }) => {
    const newParams = handleParams(params, pages);
    setLoading(true);
    getAllSettleRule(newParams)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setLoading(false);
        const list = get(res, 'rows', []);
        const data = getRowSpanData(list, 'deptName', 'orderTypeDesc');
        setTableData(data);
        setTotalData(res.total);
        editableKeys.forEach((val) => tableRef?.current?.cancelEditable(val));
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };
  useEffect(() => {
    queryDataList();
    getAllFactory();
    getListByDict();
    getUserRegionList();
    // setTimeout(() => {
    //   setYData(getResidueHeightByDOMRect(0));
    // }, 0);
  }, []);
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (pages: any) => {
      queryDataList(queryParams, pages);
    });
  };
  //   重置
  const handleReset = () => {
    tableRef?.current?.reset();
    setQueryParams({});
    setPageParams(
      {
        pageNum: 1,
        pageSize: 20,
      },
      (pages: any) => {
        queryDataList(pages);
      },
    );
  };
  // 查看单个规则详情
  const viewRulesDetail = (row: any) => {
    setCurrentRow(row);

    if (row.carTypeCode === 10) {
      setFixedCarModal(true);
      return;
    }
    switch (row.orderType) {
      case 1:
        setFeedTransModal(true);
        break;
      case 2:
        setPigTransferTransModal(true);
        break;
      case 3:
        setPigSlaughterTransModal(true);
        break;
      case 5:
        setSecondPigSlaughterTransModal(true);
        break;
      default:
        break;
    }
  };
  // 计费开关操作
  const switchChange = () => {
    setLoading(true);
    updateFeeSwitch(feeSwitchparams)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const index = tableData.findIndex((val) => val.ruleCode == feeSwitchparams.ruleCode);
        const newTableData = cloneDeep(tableData);
        newTableData[index].billingSwitch = feeSwitchparams.billingSwitch;
        setTableData(newTableData);
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  const UpdateMainRules = (rowData: any) => {
    setLoading(true);
    updateMainRules(rowData)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const newTableData = cloneDeep(tableData);
        newTableData.splice(rowData.index, 1, rowData);
        setTableData(newTableData);
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 修改行标记
  const handleEdit = (record: any) => {
    setEditRowKey(record.id);
  };
  // 输入编辑字段
  const inputChange = (value: string | number, name: string, record: any) => {
    const newTableData = tableData.map((it: any) => {
      if (it.id === record.id) {
        return {
          ...it,
          [name]: value,
        };
      } else {
        return { ...it };
      }
    });
    setTableData(newTableData);
  };
  const options: any[] = [
    {
      value: 'zhejiang',
      label: 'Zhejiang',
      children: [
        {
          value: 'hangzhou',
          label: 'Hangzhou',
          children: [
            {
              value: 'xihu',
              label: 'West Lake',
            },
          ],
        },
      ],
    },
    {
      value: 'jiangsu',
      label: 'Jiangsu',
      children: [
        {
          value: 'nanjing',
          label: 'Nanjing',
          children: [
            {
              value: 'zhonghuamen',
              label: 'Zhong Hua Men',
            },
          ],
        },
      ],
    },
  ];

  const columns: any = [
    {
      title: '大区',
      dataIndex: 'deptName',
      key: 'deptIdListStr',
      width: 100,
      align: 'center',
      hideInTable: true,
      valueType: 'select',
      valueEnum: formatData(deptList),
      fieldProps: {
        showSearch: true,
        dropdownMatchSelectWidth: false,
        autoClearSearchValue: true,
        allowClear: false,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      title: '业务类型',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      hideInTable: true,
    },
    {
      title: '车辆用途',
      dataIndex: 'carSubAttributeDesc',
      key: 'carSubAttributeCodeListStr',
      width: 100,
      align: 'center',
      valueType: 'select',
      valueEnum: formatDictData(carSubAttributeList),
      hideInTable: true,
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
    },

    {
      title: '计费条件',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      align: 'center',
      search: false,
      fixed: 'left',
      children: [
        {
          title: '所属工厂',
          dataIndex: 'deptName',
          key: 'deptName',
          width: 100,
          align: 'center',
          readonly: '所属工厂',
          ellipsis: true,
          onCell: (record) => {
            if (record.rowSpan || record.rowSpan == 0) {
              return { rowSpan: record.rowSpan };
            }
          },
          fixed: 'left',
        },
        {
          title: '区域线路',
          dataIndex: 'deptName',
          key: 'deptName',
          width: 100,
          align: 'center',
          readonly: '区域线路',
          ellipsis: true,
        },
        {
          title: '主要城市',
          dataIndex: 'deptName',
          key: 'deptName',
          width: 120,
          align: 'center',
          readonly: '主要城市',
          ellipsis: true,
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].deptName ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record, isEditable }) => {
            const deptName = tableData[index]?.deptName ?? 'readonly';
            let nodes;
            if (deptName == 'readonly') {
              nodes = <span>{record.deptName ?? '-'}</span>;
            } else if (isEditable) {
              nodes = (
                <Cascader options={options} placeholder="Please select" style={{ width: '100%' }} />
              );
            }
            return nodes;
          },
          render: (text, record) => {
            return <span>{text}</span>;
          },
        },
        {
          title: '业务类型',
          dataIndex: 'orderTypeDesc',
          key: 'orderType',
          width: 120,
          align: 'center',
          readonly: '业务类型',
          ellipsis: true,
          fixed: 'left',
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].orderTypeDesc ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record, isEditable }) => {
            const orderTypeDesc = tableData[index]?.orderTypeDesc ?? 'readonly';
            let nodes;
            if (orderTypeDesc == 'readonly') {
              nodes = <span>{record.orderTypeDesc ?? '-'}</span>;
            } else if (isEditable) {
              nodes = (
                <Select
                  options={[
                    {
                      value: '2',
                      label: 'Jack',
                    },
                    {
                      value: 'lucy',
                      label: 'Lucy',
                    },
                    {
                      value: 'disabled',
                      disabled: true,
                      label: 'Disabled',
                    },
                    {
                      value: 'Yiminghe',
                      label: 'yiminghe',
                    },
                  ]}
                  placeholder="Please select"
                  style={{ width: '100%' }}
                />
              );
            }
            return nodes;
          },
        },
        {
          title: '车辆属性',
          dataIndex: 'carSubAttributeDesc',
          key: 'carSubAttributeCode',
          width: 130,
          align: 'center',
          valueType: 'select',
          valueEnum: formatDictData(carSubAttributeList),
          readonly: '车辆属性',
          ellipsis: true,
          fixed: 'left',
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].carSubAttributeDesc ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record, isEditable }) => {
            const carSubAttributeDesc = tableData[index]?.carSubAttributeDesc ?? 'readonly';
            let nodes;
            if (carSubAttributeDesc == 'readonly') {
              nodes = <span>{record.carSubAttributeDesc ?? '-'}</span>;
            } else if (isEditable) {
              nodes = (
                <Select
                  fieldNames={{
                    label: 'dictLabel',
                    value: 'dictValue',
                  }}
                  options={carSubAttributeList}
                  placeholder="Please select"
                  style={{ width: '100%' }}
                />
              );
            }
            return nodes;
          },
        },
        {
          title: '车辆类型',
          dataIndex: 'carTypeDesc',
          key: 'carTypeDesc',
          width: 130,
          align: 'center',
          valueType: 'select',
          valueEnum: formatDictData(carTypeList),
          readonly: '车辆类型',
          ellipsis: true,
          fixed: 'left',
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].carTypeDesc ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record, isEditable }) => {
            const carTypeDesc = tableData[index]?.carTypeDesc ?? 'readonly';
            let nodes;
            if (carTypeDesc == 'readonly') {
              nodes = <span>{record.carTypeDesc ?? '-'}</span>;
            } else if (isEditable) {
              nodes = (
                <Select
                  fieldNames={{
                    label: 'dictLabel',
                    value: 'dictValue',
                  }}
                  options={carSubAttributeList}
                  placeholder="Please select"
                  style={{ width: '100%' }}
                />
              );
            }
            return nodes;
          },
        },
      ],
    },
    {
      title: '计费项（【√】表示该计费项为手动输入，【--】代表该计费项无需结算）',
      dataIndex: 'calcRuleDesc',
      key: 'calcRuleDesc',
      align: 'center',
      search: false,
      children: [
        {
          title: '里程/吨位运费',
          dataIndex: 'mileageFeeDesc',
          key: 'mileageFeeDesc',
          width: 140,
          align: 'center',
          ellipsis: true,
          renderFormItem: (_, { record }) => {
            if (record.carSubAttributeCode == 2 && record.mileageFeeRuleId) {
              return <span>{record.mileageFeeDesc}</span>;
            } else if (record.carSubAttributeCode == 2 && !record.mileageFeeRuleId) {
              return <span>-</span>;
            } else {
              return <a onClick={() => viewRulesDetail(record)}>查看规则</a>;
            }
          },
          render: (text, record) => {
            // return record.carSubAttributeCode == 2 && record.mileageFeeRuleId ? (
            //   <span>{text}</span>
            // ) : (
            //   <a onClick={() => viewRulesDetail(record)}>查看规则</a>
            // );
            if (record.carSubAttributeCode == 2 && record.mileageFeeRuleId) {
              return <span>{text}</span>;
            } else if (record.carSubAttributeCode == 2 && !record.mileageFeeRuleId) {
              return <span>-</span>;
            } else {
              return <a onClick={() => viewRulesDetail(record)}>查看规则</a>;
            }
          },
        },
        {
          title: '运费单价（含税费）',
          dataIndex: 'ventingFeeValue',
          key: 'ventingFeeValue',
          width: 100,
          align: 'center',
          ellipsis: true,
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].ventingFeeValue ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record }) => {
            const ventingFeeValue = tableData[index]?.ventingFeeValue ?? 'readonly';
            return ventingFeeValue !== 'readonly' ? (
              <InputNumber controls={false} precision={2} min={0} />
            ) : (
              <span>{record.ventingFeeValue ?? '-'}</span>
            );
          },
          render: (text, record) => {
            const trueValue = record.ventingFeeValue ?? 'false';
            return trueValue !== 'false' ? (
              <Tooltip title={`${record.ventingFeeValue}元/KM ${record.ventingFeeDesc}`}>
                <span>{text}</span>
              </Tooltip>
            ) : (
              <span>{text}</span>
            );
          },
        },
        {
          title: '中标价',
          dataIndex: 'emptyFeeValue',
          key: 'emptyFeeValue',
          width: 100,
          align: 'center',
          ellipsis: true,
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].emptyFeeValue ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record, isEditable }) => {
            const emptyFeeValue = tableData[index]?.emptyFeeValue ?? 'readonly';
            let nodes;
            if (emptyFeeValue == 'readonly') {
              nodes = <span>{record.emptyFeeValue ?? '-'}</span>;
            } else if (isEditable) {
              nodes = <InputNumber controls={false} precision={2} min={0} />;
            }
            return nodes;
          },
          render: (text, record) => {
            const trueValue = record.emptyFeeValue ?? 'false';
            return record.emptyFeeValue ? (
              <Tooltip title={`${record.emptyFeeValue}元/KM ${record.emptyFeeDesc}`}>
                <span>{text}</span>
              </Tooltip>
            ) : (
              <span>{text}</span>
            );
          },
        },

        {
          title: '固定费用计费项',
          dataIndex: 'fixedChargeFlag',
          key: 'fixedChargeFlag',
          width: 100,
          align: 'center',
          readonly: '固定费用计费项',
          ellipsis: true,
          renderFormItem: (text, { record }) => {
            return <span>{record.fixedChargeFlag == '1' ? '√' : '-'}</span>;
          },
          render: (text, record) => {
            return <span>{record.fixedChargeFlag == '1' ? '√' : '-'}</span>;
          },
        },
      ],
    },
    {
      title: '计费开关',
      dataIndex: 'billingSwitch',
      key: 'billingSwitch',
      width: 100,
      align: 'center',
      search: false,
      ellipsis: true,
      readonly: '计费开关',
      valueType: 'switch',
      renderFormItem: ({ index }, { record }) => {
        // carTypeDesc是固定场车辆 并且关闭 不显示
        if (record.carTypeDesc == '固定场车辆' && !record.billingSwitch) {
          return <span>-</span>;
        }
        return (
          <Popconfirm
            title={`确定${tableData[index].billingSwitch == 1 ? '关闭' : '开启'}计费开关吗?`}
            onConfirm={() => {
              switchChange(record);
            }}
            okText="确定"
            cancelText="取消"
          >
            <Switch
              checkedChildren="开启"
              unCheckedChildren="关闭"
              checked={tableData[index].billingSwitch == 1}
              onClick={(checked) => {
                setFeeSwitchparams({
                  billingSwitch: checked ? 1 : 0,
                  ruleCode: record.ruleCode,
                });
              }}
            />
          </Popconfirm>
        );
      },
      render: (text, record) => {
        if (record.carTypeDesc == '固定场车辆' && !record.billingSwitch) {
          return <span>-</span>;
        }
        return (
          <Popconfirm
            title={`确定${record.billingSwitch == 1 ? '关闭' : '开启'}计费开关吗?`}
            onConfirm={() => {
              switchChange(record);
            }}
            okText="确定"
            cancelText="取消"
          >
            <Switch
              checkedChildren="开启"
              unCheckedChildren="关闭"
              checked={record.billingSwitch == 1}
              onClick={(checked) => {
                setFeeSwitchparams({
                  billingSwitch: checked ? 1 : 0,
                  ruleCode: record.ruleCode,
                });
              }}
            />
          </Popconfirm>
        );
      },
    },
    {
      title: '操作',
      width: 120,
      align: 'center',
      search: false,
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => {
        if (record.carTypeDesc == '固定场车辆' && !record.billingSwitch) {
          return <span>-</span>;
        }
        return (
          <div>
            <Button type="link">查看</Button>
            <Divider type="vertical" />
            <Button
              type="link"
              onClick={() => {
                action?.startEditable?.(record.id);
              }}
            >
              修改
            </Button>
          </div>
        );
      },
    },
  ];
  const FixedFeeModalProps = {
    currentRow,
    fixedFeeModalVisible,
    setFixedFeeModalVisible,
  };
  const FeeDescriptionModalProps = {
    currentRow,
    feeDescriptionModalVisible,
    setFeeDescriptionModalVisible,
  };
  const PigTransferRulesModalProps = {
    currentRow,
    pigTransferModal,
    setPigTransferTransModal,
  };
  const feedTransModalRulesModalProps = {
    currentRow,
    feedTransModal,
    setFeedTransModal,
    allLevelLoadingFactory,
  };
  const secondPigSlaughterModalRulesModalProps = {
    currentRow,
    secondPigSlaughterTransModal,
    setSecondPigSlaughterTransModal,
  };
  const PigSlaughterTransModalRulesModalProps = {
    currentRow,
    pigSlaughterTransModal,
    setPigSlaughterTransModal,
  };
  const FixedCarModalProps = {
    currentRow,
    fixedCarModal,
    setFixedCarModal,
  };
  const AllRulesModalCopyProps = {
    allRuleVisible,
    setAllRuleVisible,
  };
  const MonthlyExecutionModalProps = {
    monthlyExecutioVisible,
    setMonthlyExecutionVisible,
  };
  return (
    <GridContent>
      {allRuleVisible ? <AllRulesModalCopy {...AllRulesModalCopyProps} /> : ''}
      {monthlyExecutioVisible ? <MonthlyExecutionModal {...MonthlyExecutionModalProps} /> : ''}
      {fixedFeeModalVisible ? <FixedFeeModal {...FixedFeeModalProps} /> : ''}
      {feeDescriptionModalVisible ? <FeeDescriptionModal {...FeeDescriptionModalProps} /> : ''}
      {pigTransferModal ? <PigTransferRulesModal {...PigTransferRulesModalProps} /> : ''}
      {feedTransModal ? <FeedTransModalRulesModal {...feedTransModalRulesModalProps} /> : ''}
      {secondPigSlaughterTransModal ? (
        <SecondPigSlaughterRulesTransModal {...secondPigSlaughterModalRulesModalProps} />
      ) : (
        ''
      )}
      {pigSlaughterTransModal ? (
        <PigSlaughterTransModalRulesModal {...PigSlaughterTransModalRulesModalProps} />
      ) : (
        ''
      )}
      {fixedCarModal ? <FixedCarModal {...FixedCarModalProps} /> : ''}
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={tableRef}
        pagination={false}
        options={false}
        bordered
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        rowKey="id"
        search={{
          defaultCollapsed: false,
          span: 6,
        }}
        dataSource={tableData}
        onSubmit={(params: any) => {
          setQueryParams(params);
          queryDataList({ ...params, ...pageParams, pageNum: 1 });
        }}
        headerTitle={
          <Button
            type="primary"
            onClick={() => {
              setMonthlyExecutionVisible(true);
            }}
          >
            当月运费
          </Button>
        }
        onReset={handleReset}
        editable={{
          type: 'multiple',
          editableKeys,
          actionRender: (row, config, defaultDom) => [defaultDom.save, defaultDom.cancel],
          onSave: async (rowKey, data, row) => {
            UpdateMainRules({ ...data, billingSwitch: row.billingSwitch });
          },
          onChange: setEditableRowKeys,
        }}
      />
      <PaginationIndex
        total={totalData}
        pageSize={pageParams.pageSize}
        current={pageParams.pageNum}
        onChangePage={(page: number, pageSize: number) => {
          const pages = {
            pageNum: page,
            pageSize: pageSize,
          };
          handlePageParams(pages);
        }}
        needConfirm={false}
      />
    </GridContent>
  );
}
