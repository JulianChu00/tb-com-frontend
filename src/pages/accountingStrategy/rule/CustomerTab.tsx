/*
 * @fileTile:
 * @Description:计费规则-客户结算规则
 * @Autor: zsf
 * @Date: 2022-12-01 13:32:32
 * @LastEditTime: 2024-10-25 09:06:00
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
import { Tooltip, Space, Switch, message, InputNumber, Popconfirm, Tag } from 'antd';
import { useCallbackState, formatDictData, getRowSpanDataNoSort } from '@/utils/utils';
import styles from './ruleStyle.less';
import lodash, { get } from 'lodash';
import { history } from 'umi';
const { cloneDeep } = lodash;

import PaginationIndex from '@/pages/expense/components/PaginationIndex';
import {
  getAllSettleRule,
  updateFeeSwitch,
  updateMainRules,
  updateSettleRuleApply,
} from '@/services/Rules';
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
import UploadModal from './components/UploadModal';
// 编辑数据
const editColumnsData = [
  {
    title: '调车费',
    value: 'shuntingFeeValue',
  },
  {
    title: '放空费',
    value: 'ventingFeeValue',
  },
  {
    title: '空车费',
    value: 'emptyFeeValue',
  },
  {
    title: '尿素费',
    value: 'ureaFeeValue',
  },
  {
    title: '里程/吨位运费',
    value: 'mileageFeeDesc',
  },
  {
    title: '租赁费',
    value: 'rentalFeeValue',
  },
  {
    title: '里程单价',
    value: 'mileageFeeValue',
  },
  {
    title: '计费开关',
    value: 'billingSwitch',
  },
];
export default function CustomerTab() {
  const defaultRuleCode = get(history, 'location.query.ruleCode', ''); //从运输单详情页跳转
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');

  const tableRef = useRef<ActionType>();
  const [allRuleVisible, setAllRuleVisible] = useState(false);
  const [tableData, setTableData] = useState([]); //表格数据
  const [initTableData, setInitTableData] = useState([]); //表格数据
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
  const [uploadVisible, setUpdateVisible] = useState(false);
  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });
  const [submitData, setSubmitData] = useState(null); //提交审核的数据

  // 展示操作按钮操作
  const isShowAction = (deptName: string, record: any) => {
    // 非外部客户 全部禁用；外部客户：仅物流中心可以操作
    // if (deptName !== '外部客户') return false;
    // return userInfo.deptId == 356;
    if (record && record.orderTypeDesc == '饲料运输订单') {
      return false
    }
    return true;
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { car_sub_attribute = [], car_type = [] } = allDicts;
    setCarSubAttributeList(car_sub_attribute);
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
    setPageParams({ ...pages });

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
      ruleCode: defaultRuleCode,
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
        const data = getRowSpanDataNoSort(list, 'deptName', 'orderTypeDesc');
        setTableData(data);
        setInitTableData(data);
        setTotalData(res.total);
        initFeedModal(data);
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
  const initFeedModal = (data: any) => {
    if (!Array.isArray(data) || !data.length) return;
    if (!defaultRuleCode) return;
    if (defaultRuleCode) {
      setCurrentRow(data[0]);
      setFeedTransModal(true);
    }
  };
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
  // 查看单个固定费用
  const viewDetail = (row: any) => {
    setCurrentRow(row);
    setFixedFeeModalVisible(true);
  };
  // 查看说明
  const explainRecord = (row: any) => {
    setCurrentRow(row);
    setFeeDescriptionModalVisible(true);
  };
  // 查看备注
  const remarkRecord = (row: any) => {};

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
  const switchChange = (record: any) => {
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
  // 保存后提交审核
  const handleSave = (otherParams: any) => {
    const newParams = {
      ...submitData,
      ...otherParams,
    };
    setLoading(true);
    updateSettleRuleApply(newParams)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('提交审核成功');

        queryDataList();
        setUpdateVisible(false);
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  const UpdateMainRules = (rowData: any) => {
    const initRow = initTableData.find((it) => it.id === rowData.id);

    if (JSON.stringify(initRow) === JSON.stringify(rowData)) {
      message.info('无需提交审核');
      return;
    }
    const { contents } = rowData;
    const params = {
      title: `${rowData.deptName}-${rowData.orderTypeDesc}-${rowData.carSubAttributeDesc}-${rowData.carTypeDesc}-中心对大区结算规则`,
      oldParam: [{ ...initRow }],
      param: [
        {
          ...rowData,
          contents: contents,
        },
      ],
    };
    setUpdateVisible(true);
    setSubmitData(params);
    const newTableData = tableData.map((item) => {
      if (item.id === rowData.id) {
        return {
          ...rowData,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    setTableData(newTableData);
  };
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
      title: '车辆类型',
      dataIndex: 'carTypeDesc',
      key: 'carTypeCodeListStr',
      width: 100,
      align: 'center',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
      valueEnum: formatDictData(carTypeList),
      hideInTable: true,
    },
    {
      title: '养殖单元',
      dataIndex: 'breedingUnit',
      key: 'breedingUnit',
      width: 100,
      align: 'center',
      hideInTable: true,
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
          title: '大区',
          dataIndex: 'deptName',
          key: 'deptName',
          width: 100,
          align: 'center',
          readonly: '大区',
          ellipsis: true,
          onCell: (record) => {
            if (record.rowSpan || record.rowSpan == 0) {
              return { rowSpan: record.rowSpan };
            }
          },
          fixed: 'left',
        },
        {
          title: '业务类型',
          dataIndex: 'orderTypeDesc',
          key: 'orderTypeDesc',
          width: 120,
          align: 'center',
          readonly: '业务类型',
          ellipsis: true,
          onCell: (record) => {
            if (record.rowSpan2 || record.rowSpan2 == 0) {
              return { rowSpan: record.rowSpan2 };
            }
          },
          fixed: 'left',
        },
        {
          title: '车辆属性',
          dataIndex: 'carSubAttributeDesc',
          key: 'carSubAttributeDesc',
          width: 130,
          align: 'center',
          valueType: 'select',
          valueEnum: formatDictData(carSubAttributeList),
          readonly: '车辆属性',
          ellipsis: true,
          fixed: 'left',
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
          title: () => {
            return (
              <>
                <span>调车费</span>
                <br />
                <span>（元/KM）</span>
              </>
            );
          },
          dataIndex: 'shuntingFeeValue',
          key: 'shuntingFeeValue',
          width: 100,
          align: 'center',
          ellipsis: true,
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].shuntingFeeValue ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record }) => {
            const shuntingFeeValue = tableData[index]?.shuntingFeeValue ?? 'readonly';
            return shuntingFeeValue !== 'readonly' ? (
              <InputNumber controls={false} precision={2} min={0} />
            ) : (
              <span>{record.shuntingFeeValue ?? '-'}</span>
            );
          },
          render: (text, record) => {
            const trueValue = record.shuntingFeeValue ?? 'false';
            return trueValue !== 'false' ? (
              <Tooltip title={`${record.shuntingFeeValue}元/KM ${record.shuntingFeeDesc}`}>
                <span>{text}</span>
              </Tooltip>
            ) : (
              <span>{text}</span>
            );
          },
        },
        {
          title: () => {
            return (
              <>
                <span>放空费</span>
                <br />
                <span>（元/KM）</span>
              </>
            );
          },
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
          title: () => {
            return (
              <>
                <span>空车费</span>
                <br />
                <span>（元/KM）</span>
              </>
            );
          },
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
          title: () => {
            return (
              <>
                <span>尿素费</span>
                <br />
                <span>（元/KM）</span>
              </>
            );
          },
          dataIndex: 'ureaFeeValue',
          key: 'ureaFeeValue',
          width: 100,
          align: 'center',
          ellipsis: true,
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].ureaFeeValue ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record }) => {
            const ureaFeeValue = tableData[index]?.ureaFeeValue ?? 'readonly';
            return ureaFeeValue !== 'readonly' ? (
              <InputNumber controls={false} precision={2} min={0} />
            ) : (
              <span>{record.ureaFeeValue ?? '-'}</span>
            );
          },
          render: (text, record) => {
            const trueValue = record.ureaFeeValue ?? 'false';
            return trueValue !== 'false' ? (
              <Tooltip title={`${record.ureaFeeValue}元/KM ${record.ureaFeeDesc}`}>
                <span>{text}</span>
              </Tooltip>
            ) : (
              <span>{text}</span>
            );
          },
        },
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
        {
          title: () => {
            return (
              <>
                <span>租赁费</span>
                <br />
                <span>（包月）</span>
              </>
            );
          },
          dataIndex: 'rentalFeeValue',
          key: 'rentalFeeValue',
          width: 100,
          align: 'center',
          ellipsis: true,
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].rentalFeeValue ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record }) => {
            const rentalFeeValue = tableData[index]?.rentalFeeValue ?? 'readonly';
            return rentalFeeValue !== 'readonly' ? (
              <InputNumber controls={false} precision={2} min={0} />
            ) : (
              <span>{record.rentalFeeValue ?? '-'}</span>
            );
          },
          render: (text, record) => {
            const trueValue = record.rentalFeeValue ?? 'false';
            return trueValue !== 'false' ? (
              <Tooltip title={record.rentalFeeDesc}>
                <span>{text}</span>
              </Tooltip>
            ) : (
              <span>{text}</span>
            );
          },
        },
      ],
    },
    {
      title: '费率',
      // dataIndex: 'rate',
      // key: 'rate',
      width: 100,
      align: 'center',
      search: false,
      children: [
        {
          title: '里程单价',
          dataIndex: 'mileageFeeValue',
          key: 'mileageFeeValue',
          width: 100,
          align: 'center',
          ellipsis: true,
          formItemProps: (text, { rowIndex }) => {
            const require = tableData[rowIndex].mileageFeeValue ?? 'required';
            return {
              rules: [{ required: require !== 'required', message: '此项为必填项' }],
            };
          },
          renderFormItem: ({ index }, { record }) => {
            const mileageFeeValue = tableData[index]?.mileageFeeValue ?? 'readonly';
            return mileageFeeValue !== 'readonly' ? (
              <InputNumber controls={false} precision={2} min={0} />
            ) : (
              <span>{record.mileageFeeValue ?? '-'}</span>
            );
          },
          render: (text, record) => {
            const trueValue = record.mileageFeeValue ?? 'false';
            return trueValue !== 'false' ? (
              <Tooltip title={record.mileageFeeDesc}>
                <span>{text}</span>
              </Tooltip>
            ) : (
              <span>{text}</span>
            );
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
          // <Popconfirm
          //   title={`确定${tableData[index].billingSwitch == 1 ? '关闭' : '开启'}计费开关吗?`}
          //   onConfirm={() => {
          //     switchChange(record);
          //   }}
          //   okText="确定"
          //   cancelText="取消"
          // >
          //   <Switch
          //     checkedChildren="开启"
          //     unCheckedChildren="关闭"
          //     checked={tableData[index].billingSwitch == 1}
          //     onClick={(checked) => {
          //       setFeeSwitchparams({
          //         billingSwitch: checked ? 1 : 0,
          //         ruleCode: record.ruleCode,
          //       });
          //     }}
          //   />
          // </Popconfirm>
        );
      },
      render: (text, record) => {
        if (record.carTypeDesc == '固定场车辆' && !record.billingSwitch) {
          return <span>-</span>;
        }
        return (
          <Switch
            disabled={true}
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
          // <Popconfirm
          //   title={`确定${record.billingSwitch == 1 ? '关闭' : '开启'}计费开关吗?`}
          //   onConfirm={() => {
          //     switchChange(record);

          //   }}
          //   okText="确定"
          //   cancelText="取消"
          // >
          //   <Switch
          //     checkedChildren="开启"
          //     unCheckedChildren="关闭"
          //     checked={record.billingSwitch == 1}
          //     onClick={(checked) => {
          //       setFeeSwitchparams({
          //         billingSwitch: checked ? 1 : 0,
          //         ruleCode: record.ruleCode,
          //       });
          //     }}
          //   />
          // </Popconfirm>
        );
      },
    },
    {
      title: '审核状态',
      dataIndex: 'approvalStatus',
      key: 'approvalStatus',
      width: 100,
      align: 'center',
      search: false,
      ellipsis: true,
      readonly: '审核状态',
      render: (text: string, record: any) => {
        const colorMap = {
          审核中: 'orange',
          已审核: '#87d068',
          已驳回: 'red',
        };
        return <Tag color={colorMap[record.approvalStatus]}>{record.approvalStatus}</Tag>;
      },
    },
    {
      title: '操作',
      width: 140,
      align: 'center',
      search: false,
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => {
        const { deptName } = record;
        if (record.carTypeDesc == '固定场车辆' && !record.billingSwitch) {
          return <span>-</span>;
        }

        return (
          <Space size="middle" className={styles.action}>
            <SearchOutlined onClick={() => viewDetail(record)} />
            {/* {record.approvalStatus === '审核中' ? (
              ''
            ) : (
              <EditOutlined
                onClick={() => {
                  action?.startEditable?.(record.id);
                }}
              />
            )} */}
            {/* 非外部客户 全部禁用；外部客户：仅物流中心可以操作 */}
            {isShowAction(deptName) ? (
              record.approvalStatus === '审核中' ? (
                ''
              ) : (
                <EditOutlined
                  onClick={() => {
                    action?.startEditable?.(record.id);
                  }}
                />
              )
            ) : (
              ''
            )}

            <MessageOutlined onClick={() => explainRecord(record)} />
            <InfoCircleOutlined onClick={() => remarkRecord(record)} />
          </Space>
        );
      },
    },
  ];
  const FixedFeeModalProps = {
    currentRow,
    fixedFeeModalVisible,
    setFixedFeeModalVisible,
    isShowAction,
  };
  const FeeDescriptionModalProps = {
    currentRow,
    feeDescriptionModalVisible,
    setFeeDescriptionModalVisible,
    isShowAction,
  };
  const PigTransferRulesModalProps = {
    currentRow,
    pigTransferModal,
    setPigTransferTransModal,
    isShowAction,
  };
  const feedTransModalRulesModalProps = {
    currentRow,
    feedTransModal,
    setFeedTransModal,
    allLevelLoadingFactory,
    isShowAction,
  };
  const secondPigSlaughterModalRulesModalProps = {
    currentRow,
    secondPigSlaughterTransModal,
    setSecondPigSlaughterTransModal,
    isShowAction,
  };
  const PigSlaughterTransModalRulesModalProps = {
    currentRow,
    pigSlaughterTransModal,
    setPigSlaughterTransModal,
    isShowAction,
  };
  const FixedCarModalProps = {
    currentRow,
    fixedCarModal,
    setFixedCarModal,
    isShowAction,
  };
  const AllRulesModalCopyProps = {
    allRuleVisible,
    setAllRuleVisible,
  };
  const uploadModalProps = {
    uploadVisible,
    setUpdateVisible,
    handleSave,
  };
  return (
    <GridContent>
      {uploadVisible ? <UploadModal {...uploadModalProps} /> : ''}
      {allRuleVisible ? <AllRulesModalCopy {...AllRulesModalCopyProps} /> : ''}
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
        onReset={handleReset}
        toolBarRender={() => [
          <Space size="large" className={styles.explain}>
            <span>
              <SearchOutlined /> 单个固定费用
            </span>
            <span>
              <EditOutlined /> 修改
            </span>
            <span>
              <MessageOutlined /> 说明
            </span>
            <span>
              <InfoCircleOutlined /> 备注
            </span>
          </Space>,
        ]}
        editable={{
          type: 'multiple',
          editableKeys,
          actionRender: (row, config, defaultDom) => [defaultDom.save, defaultDom.cancel],
          onSave: async (rowKey, data, row) => {
            const switchMap = {
              1: '开启',
              0: '关闭',
            };
            // 对比data和row中不同的字段
            const contents = Object.keys(data).reduce((pre: any, cur: any) => {
              if (data[cur] !== row[cur]) {
                // pre.push(cur);
                pre.push({
                  before: cur === 'billingSwitch' ? switchMap[row[cur]] : row[cur],
                  after: cur === 'billingSwitch' ? switchMap[feeSwitchparams[cur]] : data[cur],
                  name: editColumnsData.find((it) => it.value === cur)?.title,
                });
              }
              return pre;
            }, []);
            const new_auditContent = contents.filter((it) => it.name);
            const { index, ...rest } = data;
            // 更新数据
            UpdateMainRules({
              ...rest,
              contents: new_auditContent,
              billingSwitch: row.billingSwitch,
            });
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
