import React, { useEffect, useState, useRef } from 'react';
import ProTable from '@ant-design/pro-table';
import { GridContent } from '@ant-design/pro-layout';
import PaginationIndex from '@/pages/expense/components/PaginationIndex';
import type { ActionType, ProFormInstance } from '@ant-design/pro-table';
// import { EditableProTable } from '@ant-design/pro-components';
import { useCallbackState, formatDictData } from '@/utils/utils';
import { message, Space, Switch, Tooltip, Popconfirm, InputNumber, Button, Tag } from 'antd';
import {
  SearchOutlined,
  EditOutlined,
  InfoCircleOutlined,
  MessageOutlined,
} from '@ant-design/icons';
import styles from './ruleStyle.less';
import {
  getAllSettleRule,
  updateFeeSwitch,
  updateMainRules,
  updateSettleRuleApply,
} from '@/services/Rules';
import KMSubsidyRulesModal from './components/KMSubsidyRulesModal';
import FixedFeeModal from './components/FixedFeeModal';
import FeeDescriptionModal from './components/FeeDescriptionModal';
import FeedModal from './components/FeedModal';
import CarModal from './components/CarModal';
import AllRulesModal from './components/AllRulesModal';
import lodash from 'lodash';
import { getAllLevelLoadingFactory } from '@/services/Common';
import UploadModal from './components/UploadModal';

const { cloneDeep } = lodash;
const editColumnsData = [
  {
    title: '尿素费',
    value: 'ureaFeeValue',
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
    title: '吨位单价',
    value: 'tonnageFeeValue',
  },
  {
    title: '计费开关',
    value: 'billingSwitch',
  },
];
export default function CarrierTab() {
  const tableRef = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [loading, setLoading] = useState(false); //表格Loading
  const [tableData, setTableData] = useState<[]>([]); //表格数据
  const [initTableData, setInitTableData] = useState<[]>([]); //原始表格数据
  // const [yData, setYData] = useState(300); //table 纵向滚动距离
  const [totalData, setTotalData] = useState(0); //表格总数
  const [orderTypeList, setOrderTypeList] = useState([]); // 业务类型下拉
  const [carTypeList, setCarTypeList] = useState([]); // 车辆类型下拉
  const [chargingList, setChargingList] = useState([]); // 计费项下拉
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); // 车辆用途下拉（子属性）
  const [KMSubsidyRulesModalVisible, setKMSubsidyRulesModalVisible] = useState(false); // 公里补贴结算规则详情弹窗
  const [fixedFeeModalVisible, setFixedFeeModalVisible] = useState(false); // 固定费用计费项弹窗
  const [feeDescriptionModalVisible, setFeeDescriptionModalVisible] = useState(false); // 说明弹窗
  const [feedModalVisible, setFeedModalVisible] = useState(false); // 饲料规则弹窗
  const [carModalVisible, setCarModalVisible] = useState(false); // 车辆规则弹窗
  const [currentRow, setCurrentRow] = useState({});
  const [pageProps, setPageProps] = useState({}); // 主表查询参数
  const [sourceTableData, setSourceTableData] = useState([]);
  const [feeSwitchparams, setFeeSwitchparams] = useState({});
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场下拉
  const [allRuleVisible, setAllRuleVisible] = useState(false); //车牌号规则
  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState(null); //提交审核的数据

  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      setAllLevelLoadingFactory(res.data || []);
    });
  };
  useEffect(() => {
    getAllFactory();
    queryCarrierRuleList();
    getListByDict();
    // setTimeout(() => {
    //   setYData(getResidueHeightByDOMRect(1));
    // }, 0);
  }, []);

  // 更新行-通用方法
  const handleUpdateRow = (row: any, key: any, value: any) => {
    const copyTable = tableData.map((item: any) => {
      if (item.id === row.id) {
        return {
          ...item,
          [key]: value,
        };
      } else {
        return { ...item };
      }
    });
    setTableData(copyTable);
  };
  // 修改价格
  const changeUreaFeeValue = (row: any, value: any) => {
    handleUpdateRow(row, 'ureaFeeValue', value);
  };
  // 修改租赁费
  const changeRentalFeeValue = (row: any, value: any) => {
    handleUpdateRow(row, 'rentalFeeValue', value);
  };
  // 修改费率
  const changeMileageFeeValue = (row: any, value: any) => {
    handleUpdateRow(row, 'mileageFeeValue', value);
  };
  // 修改吨位单价
  const changeTonnageFeeValue = (row: any, value: any) => {
    handleUpdateRow(row, 'tonnageFeeValue', value);
  };
  // 编辑行
  const editRecord = (row: any, status: boolean = true) => {
    const item = sourceTableData.find((val: any) => val.id == row.id);
    handleUpdateRow(item, 'isEditing', status);
    // handleUpdateRow(row, 'isEditing', status);
  };

  // 保存行
  const saveRecord = (row: any) => {
    // 修改行的原始数据
    const initRow = initTableData.find((it) => it.id === row.id);
    const switchMap = {
      1: '开启',
      0: '关闭',
    };
    const contents = Object.keys(row).reduce((pre: any, cur: any) => {
      if (row[cur] !== initRow[cur]) {
        pre.push({
          before: cur === 'billingSwitch' ? switchMap[initRow[cur]] : initRow[cur],
          after: cur === 'billingSwitch' ? switchMap[row[cur]] : row[cur],
          name: editColumnsData.find((it) => it.value === cur)?.title,
        });
      }
      return pre;
    }, []);
    const new_auditContent = contents.filter((it) => it.name);

    const params = {
      title: `${row.deptName}-${row.orderTypeDesc}-${row.carTypeDesc}-中心对承运商结算规则`,
      oldParam: [{ ...initRow }],
      param: [
        {
          ...row,
          contents: new_auditContent,
        },
      ],
    };
    setSubmitData(params);
    setUpdateVisible(true);
    editRecord(row, false);
  };
  // 计费开关操作
  const switchChange = (row: any) => {
    updateFeeSwitch(feeSwitchparams)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const index = tableData.findIndex((val) => val.ruleCode == feeSwitchparams.ruleCode);
        const newTableData = cloneDeep(tableData);
        newTableData[index].billingSwitch = feeSwitchparams.billingSwitch;
        const newSourceTableData = cloneDeep(sourceTableData);
        newSourceTableData[index].billingSwitch = feeSwitchparams.billingSwitch;
        setTableData(newTableData);
        setSourceTableData(newSourceTableData);
      })
      .catch((err: any) => {
        message.error(err);
      });
  };
  // 查看公里补贴费详细规则
  const viewRules = (row: string, type: string) => {
    setCurrentRow(row);
    if (type === 'subsidyFee') {
      // 公里补贴费
      setKMSubsidyRulesModalVisible(true);
    } else if (type === 'rentalFee') {
      // 租赁费
      setCarModalVisible(true);
    } else if (type === 'mileageFee') {
      // 运费
      setFeedModalVisible(true);
    } else if (type === 'tonnageFee') {
      // 吨位单价
      setFeedModalVisible(true);
    } else if (type === 'carCodeRule') {
      setAllRuleVisible(true);
    }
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

  const columns = [
    {
      title: '业务类型',
      dataIndex: 'orderTypeDesc',
      key: 'orderTypeDesc',
      width: 100,
      align: 'center',
      // valueType: 'select',
      // valueEnum: formatDictData(orderTypeList)
    },
    {
      title: '车辆类型',
      dataIndex: 'carTypeCode',
      key: 'carTypeCodeListStr',
      width: 100,
      align: 'center',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
      valueEnum: { ...formatDictData(carTypeList), ...{ '-1': '所有车型' } },
      renderText: (text: string, record: any) => {
        return <span>{record.carTypeDesc}</span>;
      },
    },
    /* {
      title: '计费项',
      dataIndex: '',
      key: '',
      width: 100,
      align: 'center',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
      },
      valueEnum: formatDictData(chargingList),
      hideInTable: true,
    }, */
    {
      title: '车辆用途',
      dataIndex: 'carSubAttributeDesc',
      key: 'carSubAttributeCodeListStr',
      width: 100,
      align: 'center',
      valueType: 'select',
      valueEnum: formatDictData(carSubAttributeList),
      hideInTable: true, //不出现在表格列中
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 100,
      align: 'center',
      hideInTable: true,
    },
    {
      title: '计费项（【√】表示该计费项为手动输入，【--】代表该计费项无需结算）',
      align: 'center',
      search: false,
      children: [
        {
          title: '尿素费（元/KM）',
          align: 'center',
          dataIndex: 'ureaFeeValue',
          key: 'ureaFeeValue',
          width: 100,
          search: false,
          render: (text: string, record: any) => {
            return record.isEditing && record.ureaFeeDesc ? (
              <InputNumber
                defaultValue={text}
                onChange={(value) => changeUreaFeeValue(record, value)}
                controls={false}
                min={0}
                precision={2}
              />
            ) : (
              <Tooltip placement="top" title={record.ureaFeeDesc}>
                <span>{text}</span>
              </Tooltip>
            );
          },
        },
        {
          title: '公里补贴费',
          align: 'center',
          dataIndex: 'subsidyFeeValue',
          key: 'subsidyFeeValue',
          width: 100,
          search: false,
          render: (text: string, record: any) => {
            return record.subsidyFeeEnableFlag == 1 ? (
              <a
                onClick={() => {
                  viewRules(record, 'subsidyFee');
                }}
              >
                查看规则
              </a>
            ) : (
              '--'
            );
          },
        },
        {
          title: '固定费用计费项',
          align: 'center',
          dataIndex: 'fixedChargeFlag',
          key: 'fixedChargeFlag',
          width: 100,
          search: false,
          render: (text: string, record: any) => {
            return record.fixedChargeFlag ? <span>√</span> : <span>--</span>;
          },
        },
        {
          title: '租赁费（包月）',
          align: 'center',
          dataIndex: 'rentalFeeValue',
          key: 'rentalFeeValue',
          width: 100,
          search: false,
          render: (text: string, record: any) => {
            const { rentalFeeEnableFlag, rentalFeeRuleId, isEditing } = record;
            return rentalFeeEnableFlag == '1' ? (
              rentalFeeRuleId ? (
                !isEditing ? (
                  <Tooltip placement="top" title={record.rentalFeeDesc}>
                    <span>{text}</span>
                  </Tooltip>
                ) : (
                  <InputNumber
                    defaultValue={text}
                    onChange={(value) => changeRentalFeeValue(record, value)}
                    controls={false}
                    min={0}
                    precision={2}
                  />
                )
              ) : (
                <a
                  onClick={() => {
                    viewRules(record, 'rentalFee');
                  }}
                >
                  查看规则
                </a>
              )
            ) : record.carTypeDesc === '车牌号规则' ? (
              <a
                onClick={() => {
                  viewRules(record, 'carCodeRule');
                }}
              >
                查看规则
              </a>
            ) : (
              '--'
            );
          },
        },
      ],
    },
    {
      title: () => {
        return (
          <>
            <span>费率</span>
            <br />
            <span>（元/公里）、（元/吨）</span>
          </>
        );
      },
      align: 'center',
      search: false,
      children: [
        {
          title: '里程单价',
          align: 'center',
          dataIndex: 'mileageFeeValue',
          key: 'mileageFeeValue',
          width: 100,
          search: false,
          render: (text: string, record: any) => {
            const { orderType, mileageFeeEnableFlag, mileageFeeRuleId, isEditing } = record;
            return orderType != 1 ? (
              mileageFeeEnableFlag == '1' ? (
                mileageFeeRuleId ? (
                  !isEditing ? (
                    <span>{text}</span>
                  ) : (
                    <InputNumber
                      defaultValue={text}
                      onChange={(value) => changeMileageFeeValue(record, value)}
                      controls={false}
                      min={0}
                      precision={2}
                    />
                  )
                ) : (
                  <a
                    onClick={() => {
                      viewRules(record, 'mileageFee');
                    }}
                  >
                    查看规则
                  </a>
                )
              ) : (
                '--'
              )
            ) : (
              ''
            );
          },
        },
        {
          title: '吨位单价',
          align: 'center',
          dataIndex: 'tonnageFeeValue',
          key: 'tonnageFeeValue',
          width: 100,
          search: false,
          render: (text: string, record: any) => {
            const {
              orderTypeDesc,
              carTypeDesc,
              orderType,
              tonnageFeeEnableFlag,
              tonnageFeeRuleId,
              isEditing,
            } = record;
            if (orderTypeDesc === '外部客户' && carTypeDesc === '饲料车（通用）') {
              return (
                <a
                  onClick={() => {
                    viewRules(record, 'tonnageFee');
                  }}
                >
                  查看规则
                </a>
              );
            }
            return orderType == 1 ? (
              tonnageFeeEnableFlag == '1' ? (
                tonnageFeeRuleId ? (
                  !isEditing ? (
                    <span>{text}</span>
                  ) : (
                    <InputNumber
                      defaultValue={text}
                      onChange={(value) => changeTonnageFeeValue(record, value)}
                      controls={false}
                      min={0}
                      precision={2}
                    />
                  )
                ) : (
                  <a
                    onClick={() => {
                      viewRules(record, 'tonnageFee');
                    }}
                  >
                    查看规则
                  </a>
                )
              ) : (
                '--'
              )
            ) : (
              ''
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
      readonly: '计费开关',
      // renderFormItem: (text, record) => {
      //   if (record.carTypeDesc === '车牌号规则') return '-';
      //   return (
      //     <Switch
      //       checkedChildren="开启"
      //       unCheckedChildren="关闭"
      //       defaultChecked={record.billingSwitch == 1}
      //     />
      //   );
      // },
      render: (text: string, record: any) => {
        if (record.carTypeDesc === '车牌号规则') return '-';
        const { isEditing } = record;

        if (isEditing) {
          return (
            <Switch
              checkedChildren="开启"
              unCheckedChildren="关闭"
              checked={record.billingSwitch == 1}
              onClick={(checked) => {
                handleUpdateRow(record, 'billingSwitch', checked ? 1 : 0);
                // setFeeSwitchparams({
                //   billingSwitch: checked ? 1 : 0,
                //   ruleCode: record.ruleCode,
                // });
              }}
            />
          );
        } else {
          return (
            <Switch
              disabled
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
          );
        }
        // return (
        //   <Popconfirm
        //     title={`确定${record.billingSwitch == 1 ? '关闭' : '开启'}计费开关吗?`}
        //     onConfirm={() => {
        //       switchChange(record);
        //     }}
        //     okText="确定"
        //     cancelText="取消"
        //   >
        //     <Switch
        //       checkedChildren="开启"
        //       unCheckedChildren="关闭"
        //       checked={record.billingSwitch == 1}
        //       onClick={(checked) => {
        //         setFeeSwitchparams({
        //           billingSwitch: checked ? 1 : 0,
        //           ruleCode: record.ruleCode,
        //         });
        //       }}
        //     />
        //   </Popconfirm>
        // );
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
      width: 100,
      align: 'center',
      search: false,
      fixed: 'right',
      render: (text: string, record: any) => {
        if (record.carTypeDesc === '车牌号规则') return '-';

        return record.isEditing ? (
          <Space size={0}>
            <Button type="link" size="small" onClick={() => saveRecord(record)}>
              保存
            </Button>
            <Button type="link" size="small" onClick={() => editRecord(record, false)}>
              取消
            </Button>
          </Space>
        ) : (
          <Space size="middle" className={styles.action}>
            <SearchOutlined onClick={() => viewDetail(record)} />
            {record.approvalStatus === '审核中' ? (
              ''
            ) : (
              <EditOutlined onClick={() => editRecord(record)} />
            )}

            <MessageOutlined onClick={() => explainRecord(record)} />
            <InfoCircleOutlined onClick={() => remarkRecord(record)} />
          </Space>
        );
      },
    },
  ];
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { car_sub_attribute = [], car_type = [], order_type = [] } = allDicts;
    setCarSubAttributeList(car_sub_attribute);
    setCarTypeList(car_type);
    setOrderTypeList(order_type);
  };
  // 手动查询
  const handleSubmit = (pageProps: any) => {
    // 查询条件删除前后多余空格
    for (let key in pageProps) {
      pageProps[key] = typeof pageProps[key] === 'string' ? pageProps[key].trim() : pageProps[key];
    }
    pageProps.carTypeCodeListStr = pageProps.carTypeCodeListStr?.join(',');
    pageProps.carSubAttributeCodeListStr = pageProps.carSubAttributeCodeListStr?.join(',');
    setPageProps(pageProps);
    setPageParams({ ...pageParams, pageNum: 1 }, (data: any) => {
      queryCarrierRuleList(pageProps, data);
    });
  };
  // 查询方法
  const queryCarrierRuleList = (_pageProps?: any, pagination?: any) => {
    setLoading(true);
    const params = {
      ...(_pageProps || pageProps),
      ...(pagination || pageParams),
      category: 2,
    };
    getAllSettleRule(params)
      .then((res: any) => {
        if (res.code == 200) {
          setTableData(res.rows);
          setInitTableData(res.rows);
          setSourceTableData(res.rows);
          setTotalData(res.total);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 重置列表
  const handleReset = () => {
    // tableRef?.current?.reset();
    queryCarrierRuleList({}, { pageSize: 20, pageNum: 1 });
    setPageParams({ pageSize: 20, pageNum: 1 });
    setPageProps({});
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryCarrierRuleList(pageProps, obj);
    });
  };
  // 刷新列表
  const refreshData = () => {
    tableRef?.current?.reload(); // 刷新表格数据
  };
  // 拼接主参数
  const getQueryParams = (pageProps?: any) => {
    const { pageNum, pageSize } = pageParams;
    const queryParams = {
      ...pageProps,
      pageNum: pageProps?.pageNum || pageNum,
      pageSize: pageProps?.pageSize || pageSize,
      category: 2,
    };
    return queryParams;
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
        queryCarrierRuleList(pageParams);
        setUpdateVisible(false);
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  const KMSubsidyRulesModalProps = {
    currentRow,
    KMSubsidyRulesModalVisible,
    setKMSubsidyRulesModalVisible,
  };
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
  const FeedModalProps = {
    currentRow,
    allLevelLoadingFactory,
    feedModalVisible,
    setFeedModalVisible,
  };
  const CarModalProps = {
    currentRow,
    carModalVisible,
    setCarModalVisible,
  };
  const AllRulesModalProps = {
    currentRow,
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

      {KMSubsidyRulesModalVisible ? <KMSubsidyRulesModal {...KMSubsidyRulesModalProps} /> : ''}
      {fixedFeeModalVisible ? <FixedFeeModal {...FixedFeeModalProps} /> : ''}
      {feeDescriptionModalVisible ? <FeeDescriptionModal {...FeeDescriptionModalProps} /> : ''}
      {feedModalVisible ? <FeedModal {...FeedModalProps} /> : ''}
      {carModalVisible ? <CarModal {...CarModalProps} /> : ''}
      {allRuleVisible ? <AllRulesModal {...AllRulesModalProps} /> : ''}
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={tableRef}
        formRef={formRef}
        pagination={false}
        options={false}
        bordered
        dataSource={tableData}
        tableAlertRender={false}
        // scroll={{ x: 1200, y: yData }}
        scroll={{ x: 1200 }} //2.3版本去掉
        rowKey="id"
        search={{
          defaultCollapsed: false,
          span: 6,
          labelWidth: 110,
        }}
        onSubmit={handleSubmit}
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
      />
      <PaginationIndex
        total={totalData}
        pageSize={pageParams.pageSize}
        current={pageParams.pageNum}
        onChangePage={(page: number, pageSize: number) => {
          let obj = {
            pageNum: page,
            pageSize: pageSize,
          };
          handlePageParams(obj);
        }}
        needConfirm={false}
      />
    </GridContent>
  );
}
