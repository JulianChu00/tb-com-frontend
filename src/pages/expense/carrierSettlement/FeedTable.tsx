/*
 * @fileTile:生猪结算列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-15 09:48:32
 * @LastEditTime: 2022-11-23 09:47:32
 */
import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react';

import { Popconfirm, Modal, Select, Tooltip, message, InputNumber, Input } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType, ProFormInstance } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import styles from './indexStyle.less';
import styles1 from '@/pages/commonStyle.less';

import moment from 'moment';
import { useCallbackState, exportData, getCurrentDate } from '@/utils/utils';

import UploadFile from '../../basicManage/driverManage/UploadFile';
import NodeMsgModal from './components/NodeMsgModal';
import { LeftStatusAction, RightNormalAction } from './components/TableAction';
import PaginationIndex from './components/PaginationIndex';
import { getDictDataList } from '@/services/Common';
import { getCarrierList } from '@/services/Basic';
import {
  carrierFeedList,
  carrierFeedCompositeSubmit,
  carrierFeedFinanceSubmit,
  carrierFeedSapSubmit,
  carrierFeedSapSave,
  carrierFeedSapShare,
  feedRollback,
} from '@/services/Expense';
import { getCarList } from '@/services/Basic';

const { Option } = Select;
const align = 'center';

interface DataType {
  id: React.Key;
  bizTypeCode: number;
  bizTypeDesc: string;
  carChildPropertyCode: number;
  carChildPropertyDesc: string;
  carParentPropertyCode: number;
  carParentPropertyDesc: string;
  carTypeCode: number;
  carTypeDesc: string;
  carWashingFee: number;
  carrierId: number;
  carrierName: string;
  cateringFee: number;
  createBy: string;
  createTime: string;
  debitCreditInvoiceCode: string;
  delFlag: number;
  deptId: number;
  deptName: string;
  emptyFee: number;
  feeCalcFactorId: number;
  feeCalcResultId: number;
  feeCalcType: string;
  freightAttributionId: number;
  freightAttributionName: string;
  freightUnitPrice: number;
  fuelInAdvance: number;
  goodsName: string;
  goodsQuantity: number;
  heavyHighToll: number;
  heavyVehicleMileage: number;
  heavyVehicleToll: number;
  hotelExpense: number;
  idleExpenses: number;
  lossPenalty: number;
  maintenanceCost: number;
  mileageFee: number;
  navigationMileage: number;
  numberOfPigs: number;
  orderNo: string;
  otherExpenses: number;
  plateNumber: string;
  remark: string;
  rentalFee: number;
  settleNo: string;
  settleTime: string;
  settleTypeCode: number;
  settleTypeDesc: number;
  settlementMileage: number;
  shuntingFee: number;
  stateCode: number;
  stateDesc: string;
  stateOperateTime: string;
  status: number;
  subsidyFee: number;
  tollInAdvance: number;
  tonnageFreight: number;
  total: number;
  totalMileage: number;
  transportOrderNo: string;
  updateBy: string;
  updateTime: string;
  ureaFee: number;
  ventingFee: number;
}
// 格式化字典接口数据成valueEnum格式（对象格式）
function formatDictData(data: any) {
  let obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].dictValue] = data[i].dictLabel;
  }
  return obj;
}
function FeedTable(props: any, ref: any) {
  useImperativeHandle(ref, () => ({
    handleSapSave,
  }));

  const { currentUser } = props;
  const currentUserRole = currentUser.roles || [];
  const [carrierList, setCarrierList] = useState({}); //承运商下拉
  const [stateDescList, setStateDescList] = useState([]); //节点下拉
  const [carTypeList, setCarTypeList] = useState([]); //车辆类型下拉
  const [orderTypeList, setOrderTypeList] = useState([]); //业务类型下拉
  const [carAttributeList, setCarAttributeList] = useState([]); //车辆属性类型下拉
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); //车辆副属性类型下拉
  const [companyList, setCompanyList] = useState([]); // 所属公司下拉

  const [carCodeList, setCarCodeList] = useState({}); //车牌号下拉

  const [loading, setLoading] = useState(false); //表格Loading
  const [tableData, setTableData] = useState<DataType[]>([]); //表格数据
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [editRowkey, setEditRowkey] = useState<null | Number>(null); //移入行标记
  const [totalData, setTotalData] = useState(0); //表格总数

  const tableRef = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单

  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });

  const [nodeModalVisible, setNodeModalVisible] = useState(false); //节点信息弹窗
  const [selectRowKey, setSlectRowKey] = useState<string | number>(''); //当前点击数据Id

  // 获取承运商下拉
  const queryCarrierList = () => {
    getCarrierList({ pageNum: 1, pageSize: 999999 }).then((res: any) => {
      if (res.success) {
        let newObj = {};
        res.data.map((item: any) => {
          newObj[item.id] = {
            text: `${item.carrierName}`,
          };
        });
        setCarrierList(newObj);
      }
    });
  };

  const getQueryParams = (pageProps?: any) => {
    const {
      carrierName,
      settleTime,
      stateOperateTime,
      bizTypeCodeList,
      carChildPropertyCodeList,
      carParentPropertyCodeList,
      carTypeCodeList,
      ...restParams
    } = formRef.current?.getFieldsValue();
    const { pageNum, pageSize } = pageParams;
    const newPageNum = pageProps?.pageNum;
    const newPageSize = pageProps?.pageSize;
    const queryParams = {
      ...restParams,
      pageNum: newPageNum || pageNum,
      pageSize: newPageSize || pageSize,
      carrierIdList: carrierName && carrierName.length && carrierName.toString(),
      bizTypeCodeList: bizTypeCodeList && bizTypeCodeList.length && bizTypeCodeList.toString(),
      carChildPropertyCodeList:
        carChildPropertyCodeList &&
        carChildPropertyCodeList.length &&
        carChildPropertyCodeList.toString(),
      carParentPropertyCodeList:
        carParentPropertyCodeList &&
        carParentPropertyCodeList.length &&
        carParentPropertyCodeList.toString(),
      carTypeCodeList: carTypeCodeList && carTypeCodeList.length && carTypeCodeList.toString(),
      settleTimeEnd: settleTime && settleTime[0],
      settleTimeStart: settleTime && settleTime[1],
      stateOperateTimeEnd: stateOperateTime && stateOperateTime[1],
      stateOperateTimeStart: stateOperateTime && stateOperateTime[1],
    };
    return queryParams;
  };
  // 查询列表
  const queryCarrierFeedList = (pageProps?: any) => {
    setLoading(true);
    const queryParams = getQueryParams(pageProps);
    carrierFeedList({ ...queryParams }).then((res: any) => {
      if (res.success) {
        setTableData(res.data || []);
        setTotalData(res.total);

        setLoading(false);
      }
    });
  };
  // 获取车牌号下拉
  const queryCarCodeList = () => {
    getCarList({ pageNum: 1, pageSize: 999999 }).then((res: any) => {
      if (res.success) {
        let newObj = {};
        res.data.map((item: any) => {
          newObj[item.id] = {
            text: `${item.plateNumber}`,
          };
        });
        setCarCodeList(newObj);
      }
    });
  };
  // 重置列表
  const handleReset = () => {
    tableRef?.current?.reset();
    handlePageParams({
      pageNum: 1,
      pageSize: 1,
    });
  };
  // 刷新列表
  const refreshData = () => {
    tableRef?.current?.reload(); // 刷新表格数据
  };
  useEffect(() => {
    queryCarrierFeedList();
    queryCarrierList();
    queryCarCodeList();

    getListByDict('state_enum'); // 节点下拉数据
    getListByDict('car_type'); // 车辆类型
    getListByDict('order_type'); // 业务类型
    getListByDict('car_attribute'); // 车辆类型
    getListByDict('car_sub_attribute'); // 车辆类型
    getListByDict('mange_company'); // 车辆类型
  }, []);
  // 获取字典
  const getListByDict = (type: any) => {
    getDictDataList({ dictType: type }).then((res: any) => {
      if (res.code == 200) {
        const data = res.rows;
        if (type === 'state_enum') {
          setStateDescList(data);
        } else if (type === 'car_attribute') {
          setCarAttributeList(data);
        } else if (type === 'car_sub_attribute') {
          setCarSubAttributeList(data);
        } else if (type === 'car_type') {
          setCarTypeList(data);
        } else if (type === 'order_type') {
          setOrderTypeList(data);
        } else if (type === 'mange_company') {
          setCompanyList(data);
        }
      }
    });
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryCarrierFeedList(data);
    });
  };
  // 确认导入文件
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  // 导出
  const handleDownLoadData = () => {
    const queryParams = getQueryParams();
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    setExportLoading(true);
    exportData(
      '/logistics/settle/carrier/feed/batchExport',
      { ...queryParams },
      setExportLoading,
      `承运商-饲料结算单-${getCurrentDate('MMDD')}.xlsx`,
    );
  };
  // 综合部核对完成
  const handleCompositeSubmit = (record: any) => {
    let data: any[] = tableData;
    if (record && record.id) {
      data = [record];
    }
    carrierFeedCompositeSubmit(data).then((res: any) => {
      if (res.code === 200) {
        message.success('综合部核对成功');
      } else {
        message.error(res.mag || '综合部核对失败');
      }
    });
  };
  // 财务核对完成
  const handleFinanceSubmit = (record: any) => {
    let data: any[] = tableData;
    if (record && record.id) {
      data = [record];
    }
    carrierFeedFinanceSubmit(data).then((res: any) => {
      if (res.code === 200) {
        message.success('财务核对成功');
      } else {
        message.error(res.mag || '财务核对失败');
      }
    });
  };
  // 上传sap核对完成
  const handleSapSubmit = (record: any) => {
    let data: any[] = tableData;
    if (record && record.id) {
      data = [record];
    }
    carrierFeedSapSubmit(data).then((res: any) => {
      if (res.code === 200) {
        message.success('上传sap核对成功');
      } else {
        message.error(res.mag || '上传sap核对失败');
      }
    });
  };
  // 保存数据完成
  const handleSapSave = (record: any) => {
    let data: any[] = tableData;
    if (record && record.id) {
      data = [record];
    }
    carrierFeedSapSave({ settleModifyInfoList: data }).then((res: any) => {
      if (res.code === 200) {
        message.success('保存数据成功');
      } else {
        message.error(res.mag || '保存数据失败');
      }
    });
  };
  // 分摊包月费用
  const handlecSapShare = () => {
    let data = getQueryParams();

    carrierFeedSapShare(data).then((res: any) => {
      if (res.code === 200) {
        let data = res.data || [];
        Modal.confirm({
          title: '包月车分摊提醒',
          content: (
            <div>
              <div>租赁费（包车）分摊</div>
              {data.map((item: any) => {
                return (
                  <div>
                    {item.plateNumber}:当前查询结算单总数【{item.totalSettleCount || 0}
                    】笔，当前参与分摊【{item.shareSettleCount || 0}】笔
                  </div>
                );
              })}
            </div>
          ),
          okText: '确认',
          cancelText: '取消',
        });
      } else {
        message.error(res.mag || '分摊包月费用失败');
      }
    });
  };
  // 再次修订
  const handlePigRollback = (record: DataType) => {
    feedRollback({ ...record }).then((res: any) => {
      if (res.code === 200) {
        message.success('再次修订成功');
      } else {
        message.error(res.mag || '再次修订失败');
      }
    });
  };
  // 输入表格数据
  const handleInputChange = (val: number | string, name: string, id: React.Key) => {
    let new_tableData = tableData.map((item: DataType) => {
      if (item.id === id) {
        return {
          ...item,
          [name]: val,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    setTableData(new_tableData);
  };
  // 查看当前节点信息
  const handlePreviewNode = (record: DataType) => {
    setSlectRowKey(record.id);
    setNodeModalVisible(true);
  };
  const columns = [
    {
      title: '承运商名称',
      dataIndex: 'carrierName',
      key: 'carrierName',
      width: 200,
      fixed: 'left',
      align: align,
      valueType: 'select',
      valueEnum: carrierList,
      fieldProps: {
        mode: 'multiple',
        showSearch: true,
        optionFilterProp: 'children',
        filterOption: (input: any, option: any) => (option?.label ?? '').includes(input),
      },
    },
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '结算单号',
      dataIndex: 'settleNo',
      key: 'settleNo',
      width: 200,
      fixed: 'left',

      align: align,
      // render: () => {
      //   //包月车是蓝色字体
      //   return <span style={{ color: '#1890ff' }}>ssssss</span>;
      // },
    },
    {
      title: '借贷项发票编码',
      dataIndex: 'debitCreditInvoiceCode',
      key: 'debitCreditInvoiceCode',
      align: align,
      width: 200,
    },
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        showSearch: true,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      valueEnum: carCodeList,
    },
    {
      title: '运输单号',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      align: align,
      width: 200,
      search: false,
      render: (text: string, record: any) => {
        const { createTime } = record;
        return (
          <Tooltip
            placement="top"
            title={
              <div>
                <div>
                  订单时间：{createTime ? moment(createTime).format('YYYY-MM-DD HH:mm:ss') : ''}
                </div>
                <div>司机：</div>
                <div>装猪场：</div>
                <div>到达地：</div>
              </div>
            }
          >
            <span>{text}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '货物数据',
      align: align,
      search: false,

      children: [
        {
          title: '货物',
          dataIndex: 'goodsName',
          key: 'goodsName',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '吨位',
          dataIndex: 'goodsQuantity',
          key: 'goodsQuantity',
          width: 200,
          align: align,
          search: false,
        },
      ],
    },
    {
      title: '运费归属',
      dataIndex: 'freightAttributionName',
      key: 'freightAttributionName',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '运费单价',
      dataIndex: 'freightUnitPrice',
      key: 'freightUnitPrice',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '里程数据',
      align: align,
      search: false,

      children: [
        {
          title: '全程里程',
          dataIndex: 'totalMileage',
          key: 'totalMileage',
          width: 100,
          align: align,
          search: false,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'totalMileage', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '导航里程',
          dataIndex: 'navigationMileage',
          key: 'navigationMileage',
          width: 100,
          align: align,
          search: false,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'navigationMileage', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '结算里程',
          dataIndex: 'settlementMileage',
          key: 'settlementMileage',
          width: 100,
          align: align,
          search: false,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'settlementMileage', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '油费',
          dataIndex: 'fuelInAdvance',
          key: 'fuelInAdvance',
          width: 100,
          align: align,
          search: false,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  style={{ width: '100%' }}
                  value={text}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'fuelInAdvance', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '过路费',
          dataIndex: 'tollInAdvance',
          key: 'tollInAdvance',
          width: 100,
          align: align,
          search: false,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  style={{ width: '100%' }}
                  value={text}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'tollInAdvance', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '罚款',
          dataIndex: 'lossPenalty',
          key: 'lossPenalty',
          width: 150,
          align: align,
          search: false,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'lossPenalty', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '吨位运费',
          dataIndex: 'tonnageFreight',
          key: 'tonnageFreight',
          width: 100,
          align: align,
          search: false,
        },
      ],
    },
    {
      title: '合计',
      dataIndex: 'total	',
      key: 'total	',
      width: 100,
      align: align,
      search: false,
    },
    {
      title: '结算时间',
      dataIndex: 'settleTime',
      key: 'settleTime',
      width: 200,
      align: align,
      valueType: 'dateTimeRange',
      render: (text: string, record: any) => {
        return <span>{record ? moment(record.settleTime).format('YYYY-MM-DD HH:mm:ss') : ''}</span>;
      },
    },
    {
      title: '当前节点',
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
      },
      formItemProps: { label: '选择节点' },
      valueEnum: formatDictData(stateDescList),

      renderText: (text: string, record: DataType) => {
        return (
          <span
            className={styles1.operateText}
            onClick={() => {
              handlePreviewNode(record);
            }}
          >
            {text}
          </span>
        );
      },
    },
    {
      title: '节点操作时间',
      dataIndex: 'stateOperateTime',
      key: 'stateOperateTime',
      width: 100,
      align: align,
      valueType: 'dateTimeRange',
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆类型',
      dataIndex: 'carTypeCodeList',
      key: 'carTypeCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      valueEnum: formatDictData(carTypeList),
      fieldProps: {
        mode: 'multiple',
      },
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆属性',
      dataIndex: 'carParentPropertyCodeList',
      key: 'carParentPropertyCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
      },
      valueEnum: formatDictData(carAttributeList),
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆性质',
      dataIndex: 'carChildPropertyCodeList',
      key: 'carChildPropertyCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
      },
      valueEnum: formatDictData(carSubAttributeList),
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '业务类型',
      dataIndex: 'bizTypeCodeList',
      key: 'bizTypeCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      valueEnum: formatDictData(orderTypeList),
      fieldProps: {
        mode: 'multiple',
      },
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '管理公司',
      dataIndex: 'carTypeCodeList',
      key: 'carTypeCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
      },
      valueEnum: formatDictData(companyList),
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      align: align,
      search: false,
      render: (text: string, record: any) => {
        const { stateDesc } = record;
        return (
          <div>
            {stateDesc == 1 && currentUserRole.includes('zhbwlzy') && (
              <Popconfirm
                title="确定核对吗?"
                onConfirm={() => {
                  handleCompositeSubmit(record);
                }}
                okText="确定"
                cancelText="取消"
              >
                <span style={{ color: '#1890ff', cursor: 'pointer' }}>物流核对</span>
              </Popconfirm>
            )}
            {stateDesc == 3 && currentUserRole.includes('cwbkj') && (
              <Popconfirm
                title="确定核对吗?"
                onConfirm={() => {
                  handleFinanceSubmit(record);
                }}
                okText="确定"
                cancelText="取消"
              >
                <span style={{ color: '#1890ff', cursor: 'pointer' }}>财务复核</span>
              </Popconfirm>
            )}
            {stateDesc == 5 && currentUserRole.includes('cwbkj') && (
              <Popconfirm
                title="确定上传SAP吗?"
                onConfirm={() => {
                  handleSapSubmit(record);
                }}
                okText="确定"
                cancelText="取消"
              >
                <span style={{ color: '#1890ff', cursor: 'pointer' }}>上传SAP</span>
              </Popconfirm>
            )}
            {stateDesc == 7 && currentUserRole.includes('cwbkj') && (
              <Popconfirm
                title="确定再次修订吗?"
                onConfirm={() => {
                  handlePigRollback(record);
                }}
                okText="确定"
                cancelText="取消"
              >
                <span style={{ color: '#ccc', cursor: 'pointer' }}>再次修订</span>
              </Popconfirm>
            )}
          </div>
        );
      },
    },
  ];
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    fromType: 'feedCarrier',
  };
  const nodeMsgModalProps = {
    nodeModalVisible,
    setNodeModalVisible,
    selectRowKey,
  };
  return (
    <GridContent>
      {uploadModalVisible ? <UploadFile {...uploadProps} /> : ''}
      {nodeModalVisible ? <NodeMsgModal {...nodeMsgModalProps} /> : ''}

      <ProTable
        className={styles.proTable}
        columns={columns}
        loading={loading}
        actionRef={tableRef}
        formRef={formRef}
        pagination={false}
        // pagination={{
        //   total: totalData,
        //   showSizeChanger: true,
        //   pageSize: pageParams.pageSize,
        //   current: pageParams.pageNum,
        //   onChange: (page: number, pageSize: number) => {
        //     let obj = {
        //       pageNum: page,
        //       pageSize: pageSize,
        //     };
        //     handlePageParams(obj);
        //   },
        //   onShowSizeChange: () => {},
        // }}
        options={false}
        bordered
        dataSource={tableData}
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        headerTitle={
          <LeftStatusAction
            onCompositeSubmit={handleCompositeSubmit}
            onFinanceSubmit={handleFinanceSubmit}
            onSapSave={handleSapSave}
            onSapSubmit={handleSapSubmit}
            currentUser={currentUser}
            isCompositeSubmit="ysywbddzy-sl" //承运商饲料-综合核对
          />
        }
        toolBarRender={() => [
          <RightNormalAction
            oncSapShare={handlecSapShare}
            onDownLoadData={handleDownLoadData}
            setUploadModalVisible={setUploadModalVisible}
            exportLoading={exportLoading}
          />,
        ]}
        rowKey="id"
        search={{
          defaultCollapsed: false,
          span: 6,
          labelWidth: 110,
        }}
        onSubmit={queryCarrierFeedList}
        onReset={handleReset}
        onRow={(record) => {
          return {
            // 鼠标移入行
            onMouseEnter: (event) => {
              setEditRowkey(record.id);
            },
            // 鼠标移出行
            onMouseLeave: (event) => {
              setEditRowkey(null);
              let new_tableData = tableData.map((item: DataType) => {
                if (item.id === record.id) {
                  return {
                    ...item,
                    carWashingFee: Number(item.carWashingFee.toFixed(2)) || 0,
                  };
                } else {
                  return {
                    ...item,
                  };
                }
              });
              setTableData(new_tableData);
            },
          };
        }}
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
      />
    </GridContent>
  );
}
export default forwardRef(FeedTable);
