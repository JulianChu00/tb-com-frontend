import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Space, Tooltip, Transfer, Popconfirm, Input, Radio } from 'antd';
import { traverseModifyRoutes, useActivate } from 'umi';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import _ from 'lodash';
import {
  coldTransportDisplayColumnsKH,
  coldTransportDisplayColumnsZC,
  COLD_ORDER_STATUS,
  driverStatusList,
  SETTLE_EXPORT_COLDKH,
  SETTLE_EXPORT_COLDZC,
} from '@/utils/common';
import { getOwnRoleRegionList } from '@/services/Common';
import { dynamicTableSave, getModelFile, listByTableName } from '@/services/Logistics';
import {
  batchEditRemark,
  mesTransportDeliveryList,
  mesTransportDeliveryCustomerList,
  getAbnormalFiles,
  batchDeliverRemark,
} from '@/services/ColdLogistics';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import {
  downloadUrl,
  exportData,
  getCurrentDate,
  getFormatDate,
  replaceRouteUrl,
} from '@/utils/utils';
import { DATE_RANGE } from '@/utils/common';
import moment from 'moment';
import type { ProFormInstance } from '@ant-design/pro-components';
import { EditOutlined, SettingOutlined } from '@ant-design/icons';
import SignModal from './components/SignModal';
import { differenceBy, differenceWith, throttle } from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';
import AbnormalModal from './components/AbnormalModal';
import styles from './transportOrderStyle.less';
import { getCarList, getCompanyOrigin } from '@/services/Basic';
import GoodsPanel from './components/GoodsPanel';
import UpdateDataModal from './components/UpdateDataModal';
const statusObj = {
  全部: { text: '全部' },
  司机未提交: { text: '司机未提交' },
  司机已提交: { text: '司机已提交' },
  调度已确认: { text: '调度已确认' },
};
// 按状态显示颜色
const getStatusColor = (status: number) => {
  const colorMap = {
    0: '#000',
    1: '#00BA46',
    2: '#2586FF',
  };
  return colorMap[status];
};
const formatData = (data: string | any[]) => {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].deptId] = data[i].deptName;
  }
  return obj;
};
// 全屏状态下的收起状态高度
const fullScreenCollapsed = 80 + 72 + 47 + 41;
// 全屏状态下的展开状态高度
const fullScreenExpanded = 192 + 72 + 47 + 41;
// 非全屏状态下的收起高度
const normalCollapsed = 48 + 80 + 72 + 47 + 73;
// 非全屏状态下的展开状态高度
const normalExpanded = 48 + 192 + 72 + 47 + 73;

export default function OrderListManage(props: any) {
  const blankRef = useRef(null);
  const tableRef = useRef(null);
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const { dispatcher, from, salesOrderNo } = props.location.query; // url传递的参数
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [downLoading, setDownLoading] = useState(false); //下载模板loading
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [targetKeys, setTargetKeys] = useState([]);
  const [uploadFile, setUploadFile] = useState(null);
  const [showType, setShowType] = useState('2'); //显示方式
  const [showDisplayColumns, setShowDisplayColumns] = useState(coldTransportDisplayColumnsZC);
  const [abnormalVisible, setAbnormalVisible] = useState(false); //查看异常处理弹窗
  // 表格loading
  const [useLoading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [editRowkey, setEditRowkey] = useState(''); //移入行标记
  const [tableData, setTableData] = useState([]); //表格数据
  const [initTableData, setInitTableData] = useState([]); //初始化获取的表格数据

  const [showGoodsIndex, setShowGoodsIndex] = useState(-1); //显示完整货物信息
  const [carCodeList, setCarCodeList] = useState([]); //车牌号下拉
  const [companyList, setCompanyList] = useState([]); // 所属公司==管理公司下拉
  const [signVisible, setSignVisible] = useState(false); // 显示签收信息弹窗
  const [abnormalFileList, setAbnormalFileList] = useState({}); // 异常数据
  const [updateVisible, setUpdateVisible] = useState(false); // 更新数据弹窗
  const [signData, setSignData] = useState(null); // 签收数据
  const [deliveryNoLength, setDeliveryNoLength] = useState(0); // 装货单数量
  const [saleNoLength, setSaleNoLength] = useState(0); // 销售单单数量
  const [yHeight, setYheight] = useState(window.innerHeight - normalExpanded);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [scrollTopHeight, setScrollTopHeight] = useState(0);
  // 获取车牌号下拉
  const queryCarCodeList = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setCarCodeList(res.data || []);
      }
    });
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
  // 重置列表
  const reset = () => {
    ref?.current?.reset();
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const getDisplayCol = (value: string) => {
    const columnsData =
      value === '1' ? coldTransportDisplayColumnsKH : coldTransportDisplayColumnsZC;
    listByTableName({
      tableName: value === '1' ? 'cold_transport_kh' : 'cold_transport_zc',
    }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(columnsData);
        return;
      }
      const disCol = res.rows?.length ? res.rows : columnsData;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(columnsData, disCol, 'key')?.map((val) => val.key);
      setTargetKeys(hideCol);
    });
  };
  const handleSelectRadio = (e: any) => {
    const value = e.target.value;
    setShowType(value);
    setShowDisplayColumns(
      value === '1' ? coldTransportDisplayColumnsKH : coldTransportDisplayColumnsZC,
    );
    getDisplayCol(value);
    if (value == '1') {
      querDataList();
    } else {
      queryDataCustomerList();
    }
  };

  const getQueryParams = () => {
    const formParams = { ...formRef?.current?.getFieldsValue() };
    localStorage.setItem('coldOrderQuery', JSON.stringify(formParams));

    if (salesOrderNo) {
      formRef?.current?.setFieldsValue({
        salesOrderNo: salesOrderNo,
        deliveryOrderTime: [],
      });
    }
    const {
      carrierName,
      customerName,
      deliveryDate,
      plateNumber,
      deliveryOrderTime,
      salesman,
      deliveryStatus,
      loadingDate,
      ...rest
    } = formParams;
    const params = {
      ...rest,
      carrierIdList: carrierName,
      customerStr: customerName,
      plateNumberList: plateNumber,
      loadingDateStart: loadingDate ? moment(loadingDate[0]).format('YYYY-MM-DD') : '',
      loadingDateEnd: loadingDate ? moment(loadingDate[1]).format('YYYY-MM-DD') : '',
      orderTimeStart: salesOrderNo
        ? ''
        : deliveryOrderTime
        ? moment(deliveryOrderTime[0]).format('YYYY-MM-DD')
        : '',
      orderTimeEnd: salesOrderNo
        ? ''
        : deliveryOrderTime
        ? moment(deliveryOrderTime[1]).format('YYYY-MM-DD')
        : '',
      salesmanStr: salesman,
      deliveryStatus,
      salesOrderNo,
    };

    return params;
  };
  const getRowSpanData = (dataSource, field1) => {
    // 先按照字段排序 以免合并行数据时发生错乱
    // let data = dataSource.sort((a, b) => {
    //   return compareFunc(a[field1], b[field1]);
    // });

    const new_list = dataSource.map((item, index) => {
      return {
        ...item,
        index,
      };
    });
    let zones = new_list.map((item) => item[field1]);
    let obj = {};
    zones.forEach((item) => {
      obj[item] = obj[item] + 1 || 1;
    });

    // 按照字段名称合并行
    let dataList = new_list.map((item, index) => {
      let weizhi = zones.findIndex((cur) => {
        return cur == item[field1];
      });

      if (weizhi == index) {
        if (obj[item[field1]] > 1) {
          item.rowSpan = obj[item[field1]];
        }
      } else {
        item.rowSpan = 0;
      }
      return item;
    });
    return dataList;
  };
  const handleReset = () => {
    formRef.current?.resetFields();
    onSubmit();
  };
  const onSubmit = () => {
    if (showType == '1') {
      querDataList();
    } else {
      queryDataCustomerList();
    }
  };
  const resetData = () => {
    setInitTableData([]);
    setTableData([]);
    setPage(1);
    setMaxPage(1);
    setDeliveryNoLength(0);
    setSaleNoLength(0);
  };
  // 查询列表
  const querDataList = () => {
    setLoading(true);
    resetData();
    const queryParams = getQueryParams();
    mesTransportDeliveryList({ ...queryParams }).then((res: any) => {
      if (res.code === 200) {
        const sourceData = res.rows || [];
        const newData = sourceData.map((it: any) => {
          return {
            ...it,
            oldTransportInfo: it.remark,
            newTransportInfo: '',
          };
        });
        // const dataArr = getRowSpanData(newData, 'deliveryNo');
        const dataArr = newData;

        // 假设数组对象是arr
        let groupedObj = sourceData.reduce((acc, obj) => {
          let key = obj.deliveryNo;
          if (!acc[key]) {
            acc[key] = [];
          }
          acc[key].push(obj);
          return acc;
        }, {});

        let groupedArr = Object.values(groupedObj);
        setDeliveryNoLength(groupedArr.length);

        // setTableData(dataArr);
        setInitTableData(dataArr);
        setSaleNoLength(sourceData.length);
        setLoading(false);
      } else {
        message.error(res.msg || '查询失败');
        setTableData([]);
        setLoading(false);
      }
    });
  };
  // mesTransportDeliveryCustomerList
  const queryDataCustomerList = () => {
    setLoading(true);
    resetData();
    const queryParams = getQueryParams();
    mesTransportDeliveryCustomerList({ ...queryParams }).then((res: any) => {
      if (res.code === 200) {
        const sourceData = res.rows || [];
        const newData = sourceData.map((it: any) => {
          return {
            ...it,
            oldTransportInfo: it.remark,
            newTransportInfo: '',
          };
        });
        setInitTableData(newData);
        setDeliveryNoLength(newData.length);

        setLoading(false);
      } else {
        message.error(res.msg || '查询失败');
        setTableData([]);
        setLoading(false);
      }
    });
    mesTransportDeliveryList({ ...queryParams }).then((res: any) => {
      if (res.code === 200) {
        setSaleNoLength(res.rows.length);
      } else {
        setSaleNoLength(0);
      }
    });
  };
  // 显示签收信息
  const showSignModal = (record: any) => {
    setSignData(record);
    setSignVisible(true);
  };
  const getCompanyList = async () => {
    const res: any = (await getCompanyOrigin()) || {};
    const data = res.data;
    setCompanyList(data);
  };
  // 缓存组件激活时触发
  useActivate(() => {
    if (!sessionStorage.getItem('alive')) reset();
    getDisplayCol(showType);
    getUserRegionList();
    refreshData();
    getCompanyList();
  });
  const [page, setPage] = useState(1); // 当前页数
  const [maxPage, setMaxPage] = useState(1); // 最大页数
  const limit = 20; // 一页展示
  useEffect(() => {
    const data = initTableData.slice(0, page * limit);
    const dataArr = getRowSpanData(data, 'deliveryNo');
    // setTableData(initTableData.slice(0, page * limit));
    setTableData(dataArr);
  }, [initTableData, page]);

  useEffect(() => {
    setMaxPage(Math.ceil(initTableData.length / limit));
  }, [initTableData]);
  const handleScroll = throttle(() => {
    // 当前页数与最大页数的比较
    if (!blankRef) return;
    if (page > maxPage) return;
    // const clientHeight = containerRef.current?.clientHeight;
    const clientHeight = window.innerHeight;
    const blankTop = blankRef.current?.getBoundingClientRect().top;
    // 获取滚动距离
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    setScrollTopHeight(scrollTop);
    if (clientHeight > blankTop || clientHeight === blankTop) {
      // blank出现在视图，则当前页数加1
      setPage(page + 1);
    }
  }, 200);
  window.onscroll = handleScroll;

  useEffect(() => {
    getDisplayCol(showType);
    getUserRegionList();
    if (showType === '1') {
      querDataList();
    } else {
      queryDataCustomerList();
    }
    queryCarCodeList();
    getCompanyList();
  }, []);
  // useEffect(() => {
  //   const checkFullscreen = () => {
  //     // 检查document.fullscreenElement是否为表格的容器元素
  //     if (!!document.fullscreenElement) {
  //       // 全屏状态
  //       // 判断是否收起搜索栏
  //       if (isCollapsed) {
  //         setYheight(window.innerHeight - fullScreenCollapsed);
  //       } else {
  //         setYheight(window.innerHeight - fullScreenExpanded);
  //       }
  //     } else {
  //       if (isCollapsed) {
  //         setYheight(window.innerHeight - normalCollapsed);
  //       } else {
  //         setYheight(window.innerHeight - normalExpanded);
  //       }
  //     }
  //     setIsFullscreen(!!document.fullscreenElement);
  //   };
  //   // 监听全屏模式的变化
  //   window.addEventListener('resize', checkFullscreen);
  //   return () => {
  //     // 组件卸载时移除监听
  //     window.removeEventListener('resize', checkFullscreen);
  //   };
  // }, [isCollapsed]);
  // 搜索栏展开收起状态
  const handleSearchCollapse = (collapsed: boolean) => {
    setIsCollapsed(collapsed);
    // if (collapsed) {
    //   if (isFullscreen) {
    //     setYheight(window.innerHeight - fullScreenCollapsed);
    //   } else {
    //     setYheight(window.innerHeight - normalCollapsed);
    //   }
    // } else {
    //   if (isFullscreen) {
    //     setYheight(window.innerHeight - fullScreenExpanded);
    //   } else {
    //     setYheight(window.innerHeight - normalExpanded);
    //   }
    // }
  };

  useEffect(() => {
    if (from) {
      formRef.current?.setFieldsValue({ dispatcher: dispatcher });
      refreshData();
      replaceRouteUrl();
    }
    return () => {};
  }, [dispatcher, from]);

  // 查看异常数据
  const abnormalPreview = (deliveryNo: string) => {
    getAbnormalFiles({ deliveryNo }).then((res: any) => {
      if (res.code === 200) {
        setAbnormalFileList(res.data);
        setAbnormalVisible(true);
      } else {
        message.error('获取异常数据失败');
      }
    });
  };

  const hideColumns = (key: any) => {
    return !displayColumns.some((val) => val.key === key);
  };
  const handleInputChange = (val: any, name: string, id: React.Key) => {
    const new_tableData = tableData.map((item: any) => {
      if (item.id === id) {
        return {
          ...item,
          [name]: val,
        };
      }
      return { ...item };
    });
    setTableData(new_tableData);
    // setShowList(new_tableData);
  };
  // 更新数据
  const handleUpdateData = () => {
    setUpdateVisible(true);
  };
  // 保存数据
  const handleSave = () => {
    // 是否编辑过数据
    const isEdit = JSON.stringify(tableData) !== JSON.stringify(initTableData);
    if (isEdit) {
      // 执行保存接口
      const new_tableData = tableData.map((it: any) => {
        const { oldTransportInfo, newTransportInfo } = it;
        return {
          salesOrderNo: it.salesOrderNo,
          remark: `${oldTransportInfo || ''}${newTransportInfo && oldTransportInfo ? '|' : ''}${
            newTransportInfo || ''
          }`,
        };
      });
      const new_tableDataZC = tableData.map((it: any) => {
        const { oldTransportInfo, newTransportInfo } = it;
        return {
          id: it.id,
          remark: `${oldTransportInfo || ''}${newTransportInfo && oldTransportInfo ? '|' : ''}${
            newTransportInfo || ''
          }`,
        };
      });
      if (showType === '1') {
        batchEditRemark(new_tableData).then((res: any) => {
          if (res.code === 200) {
            message.success('保存成功');
            onSubmit();
          } else {
            message.error(res.msg || '保存失败');
          }
        });
      } else {
        batchDeliverRemark(new_tableDataZC).then((res: any) => {
          if (res.code === 200) {
            message.success('保存成功');
            onSubmit();
          } else {
            message.error(res.msg || '保存失败');
          }
        });
      }
    } else {
      message.info('暂未有数据需要保存');
    }
  };
  // 跳转车辆详情
  const toCarDetail = (cardId: string | number) => {
    window.open(`${location.origin}/#/basic/car/add?id=${cardId}`);
  };
  // 跳转运输单详情
  const transportOrderDetail = (record: any) => {
    window.open(
      `${location.origin}/#/logistics/coldTransportOrder/detail?deliveryNo=${record.deliveryNo}&transportOrderNo=${record.transportOrderNo}`,
    );
  };
  const showTransportStatus = (status: string) => {
    const current = driverStatusList.find((it: any) => it.value === status) || {};
    return current?.label;
  };
  const columnsKH = [
    // 筛选
    {
      title: '工厂',
      key: 'deptNoList',
      dataIndex: 'deptNoList',
      valueType: 'select',
      order: 11,
      hideInTable: true,
      valueEnum: formatData(deptList),
      fieldProps: {
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.deptName ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '序号',
      key: 'index',
      dataIndex: 'index',
      search: false,
      width: 50,
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },

      //   valueEnum: orderTypeList,
    },
    {
      title: '区域',
      key: 'logisticsArea',
      dataIndex: 'logisticsArea',
      hideInTable: hideColumns('logisticsArea'),
      order: 10,
      width: 100,
      ellipsis: true,
      onCell: (record: any) => {
        if (record.rowSpan || record.rowSpan == 0) {
          return { rowSpan: record.rowSpan };
        }
        return { rowSpan: 1 };
      },
    },
    {
      title: '运输单号',
      key: 'transportOrderNo',
      dataIndex: 'transportOrderNo',
      hideInTable: hideColumns('transportOrderNo'),
      width: 210,
      search: false,
    },
    {
      title: '装运单号',
      key: 'deliveryNo',
      dataIndex: 'deliveryNo',
      hideInTable: hideColumns('deliveryNo'),
      width: 160,
      search: false,
      onCell: (record: any) => {
        if (record.rowSpan || record.rowSpan == 0) {
          return { rowSpan: record.rowSpan };
        }
        return { rowSpan: 1 };
      },
    },

    {
      title: '销售代表+电话',
      key: 'salesman',
      dataIndex: 'salesman',
      formItemProps: { label: '销售' },
      order: 8,
      width: 150,
      ellipsis: true,
      search: false,
      fieldProps: {
        placeholder: '支持英文逗号拼接多个销售',
      },
      // hideInTable: hideColumns('salesman'),
      hideInTable: true,
      render: (text: any, record: any) => {
        return (
          <span>
            {record.salesman} {record.salesmanPhone}
          </span>
        );
      },
    },
    {
      title: 'SAP销售单号',
      key: 'salesOrderNo',
      dataIndex: 'salesOrderNo',
      formItemProps: { label: '销售单号' },
      hideInTable: hideColumns('salesOrderNo'),
      width: 120,
      ellipsis: true,
      order: 8,
    },
    {
      title: '客户姓名(卸货顺序由下至上)',
      key: 'customerName',
      dataIndex: 'customerName',
      width: 200,
      ellipsis: true,
      formItemProps: { label: '客户' },
      fieldProps: {
        placeholder: '支持英文逗号拼接多个客户',
      },
      order: 9,
      hideInTable: hideColumns('customerName'),
    },
    {
      title: '送货地址',
      key: 'sapAddress',
      dataIndex: 'sapAddress',
      width: 200,
      ellipsis: true,
      hideInTable: hideColumns('sapAddress'),
    },
    {
      title: '货物信息',
      key: 'goodsList',
      dataIndex: 'goodsList',
      order: 9,
      width: 300,
      hideInTable: hideColumns('goodsList'),
      search: false,
      render: (text: any, record: any, index: number) => {
        const { goodsList } = record;
        // 获取货物信息
        return <GoodsPanel goodsList={goodsList} index={index} />;
      },
    },
    {
      title: '发货日期',
      key: 'loadingDate',
      dataIndex: 'loadingDate',
      hideInTable: hideColumns('loadingDate'),
      width: 120,
      order: 6,
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      formItemProps: { label: '发车日期' },
      valueType: 'dateRange',
      // initialValue: [moment().startOf('month').format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')],
      initialValue: salesOrderNo
        ? []
        : [moment().format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')],
      render: (text: any, record: any) => {
        return (
          <span style={{ fontSize: 12 }}>
            {record.loadingDate ? moment(record.loadingDate).format('YYYY-MM-DD') : ''}
          </span>
        );
      },
    },
    {
      title: '单据日期',
      key: 'deliveryOrderTime',
      dataIndex: 'deliveryOrderTime',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      order: 5,
      width: 150,
      ellipsis: true,
      hideInTable: hideColumns('deliveryOrderTime'),
      valueType: 'dateRange',
      // initialValue: [
      //   moment().subtract(2, 'days').format('YYYY-MM-DD 00:00:00'),
      //   // moment().format('YYYY-MM-DD 00:00:00'),
      //   moment().format('YYYY-MM-DD 23:59:59'),
      // ],
      render: (text: any, record: any) => {
        return (
          <span style={{ fontSize: 12 }}>
            {record.deliveryOrderTime ? moment(record.deliveryOrderTime).format('YYYY-MM-DD') : ''}
          </span>
        );
      },
    },
    {
      title: '物流线路',
      key: 'logisticsRoute',
      dataIndex: 'logisticsRoute',
      hideInTable: hideColumns('logisticsRoute'),
      search: false,
      width: 100,
      ellipsis: true,
    },
    {
      title: '订单重量',
      key: 'salesWeight',
      dataIndex: 'salesWeight',
      hideInTable: hideColumns('salesWeight'),
      search: false,
      width: 100,
      ellipsis: true,
    },
    {
      title: '装载重量(KG)/装载率',
      key: 'loadingRate',
      dataIndex: 'loadingRate',
      hideInTable: hideColumns('loadingRate'),
      search: false,
      width: 150,
      ellipsis: true,
      onCell: (record: any) => {
        if (record.rowSpan || record.rowSpan == 0) {
          return { rowSpan: record.rowSpan };
        }
        return { rowSpan: 1 };
      },
      render: (text: string, record: any) => {
        return (
          <>
            <div style={{ cursor: 'pointer', color: '#2586FF' }}>
              {record.deliveryWeight || 0}/{record.loadingRate ? `${record.loadingRate}%` : 0}
            </div>
            <div
              style={{ cursor: 'pointer', color: '#2586FF' }}
              onClick={() => {
                toCarDetail(record.carId);
              }}
            >
              {!record.grossWeight ? '点击维护吨位' : ''}
            </div>
          </>
        );
      },
    },
    {
      title: '承运商',
      key: 'carrierName',
      dataIndex: 'carrierName',
      valueType: 'select',
      hideInTable: hideColumns('carrierName'),
      order: 7,
      width: 200,
      ellipsis: true,
      fieldProps: {
        options: companyList,
        fieldNames: {
          label: 'company',
          value: 'companyId',
        },
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.company ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '车牌号',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      valueType: 'select',
      order: 4,
      width: 100,
      ellipsis: true,
      fieldProps: {
        options: carCodeList,
        fieldNames: {
          label: 'plateNumber',
          value: 'plateNumber',
        },
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.plateNumber ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      hideInTable: hideColumns('plateNumber'),
    },
    {
      title: '签收时间',
      key: 'signingTime',
      dataIndex: 'signingTime',
      hideInTable: hideColumns('signingTime'),
      search: false,
      width: 150,
      ellipsis: true,
    },
    {
      title: '结算里程',
      key: 'settlementMileage',
      dataIndex: 'settlementMileage',
      search: false,
      width: 100,
      ellipsis: true,
      hideInTable: hideColumns('settlementMileage'),
      onCell: (record: any) => {
        if (record.rowSpan || record.rowSpan == 0) {
          return { rowSpan: record.rowSpan };
        }
        return { rowSpan: 1 };
      },
      render: (text: string, record: any) => {
        const { settlementMileage, transportStatus, operationStatus } = record;
        return (
          <span>
            {transportStatus == '4' && operationStatus == '2' ? '调度已确认' : ''}
            <br />
            {transportStatus == '4' && operationStatus == '2' ? settlementMileage : ''}
          </span>
        );
      },
    },
    {
      title: '操作员',
      key: 'dispatcher',
      dataIndex: 'dispatcher',
      search: false,
      width: 90,
      ellipsis: true,
      hideInTable: hideColumns('dispatcher'),
    },

    {
      title: '司机',
      key: 'driverStr',
      dataIndex: 'driverStr',
      hideInTable: true,
      order: 3,
      fieldProps: {
        placeholder: '司机姓名或手机号',
      },
    },

    {
      title: '收货地址',
      key: 'deliveryAddress',
      dataIndex: 'deliveryAddress',
      hideInTable: true,
      order: 1,
    },
    {
      title: '路线',
      key: 'logisticsRoute',
      dataIndex: 'logisticsRoute',
      hideInTable: true,
      search: false,
    },
    {
      title: '状态',
      key: 'deliveryStatus',
      dataIndex: 'deliveryStatus',
      hideInTable: true,
      order: 2,
      valueType: 'select',
      initialValue: '全部',
      valueEnum: statusObj,
    },
    {
      title: '备注',
      key: 'remark',
      dataIndex: 'remark',
      width: 150,
      ellipsis: true,
      hideInTable: hideColumns('remark'),
      search: false,
      render: (text: string, record: any) => {
        if (record.salesOrderNo === editRowkey) {
          return (
            <Tooltip placement="top" title={record.oldTransportInfo}>
              <Input
                value={record.newTransportInfo}
                style={{ width: '100%', padding: 0 }}
                onChange={(e) => {
                  handleInputChange(e.target.value, 'newTransportInfo', record.id);
                }}
              />
            </Tooltip>
          );
        }
        return (
          <Tooltip placement="top" title={record.oldTransportInfo}>
            <EditOutlined
              style={{ color: '#1890ff', marginRight: 5 }}
              onClick={() => {
                setEditRowkey(record.salesOrderNo);
              }}
            />
            <span>
              {record.oldTransportInfo}
              {record.newTransportInfo && record.oldTransportInfo ? '|' : ''}
              {record.newTransportInfo}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: '状态',
      key: 'state',
      dataIndex: 'state',
      hideInTable: hideColumns('state'),
      search: false,
      width: 80,
      ellipsis: true,

      render: (text: string, record: any) => {
        return (
          <span
            onClick={() => {
              if (record.state == 2) {
                showSignModal(record);
              }
            }}
            style={{
              color: getStatusColor(record.state),
              textDecoration: record.state == 2 ? 'underline' : '',
              cursor: 'pointer',
            }}
          >
            {COLD_ORDER_STATUS[record.state]}
          </span>
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      align: 'center',
      width: 100,
      hideInTable: hideColumns('action'),
      search: false,
      onCell: (record: any) => {
        if (record.rowSpan || record.rowSpan == 0) {
          return { rowSpan: record.rowSpan };
        }
        return { rowSpan: 1 };
      },
      render: (text: string, record: any) => {
        const deliveryNoData = tableData.filter((it: any) => it.deliveryNo == record.deliveryNo);
        const isAbnormalReason =
          deliveryNoData.filter((it: any) => it.deliveryAbnormalFlag).length > 0;
        return (
          <Space>
            <div
              onClick={() => {
                transportOrderDetail(record);
              }}
              className={styles.actionBtn}
            >
              查看
            </div>
            {isAbnormalReason ? (
              <div
                onClick={() => {
                  abnormalPreview(record.deliveryNo);
                }}
                className={styles.actionBtn}
              >
                异常
              </div>
            ) : (
              ''
            )}
            {/* {state == 1 ? <div className={styles.actionBtn}>完成配送</div> : ''} */}
          </Space>
        );
      },
    },
  ];
  const columnsZC = [
    // 筛选
    {
      title: '工厂',
      key: 'deptNoList',
      dataIndex: 'deptNoList',
      valueType: 'select',
      order: 12,
      hideInTable: true,
      fieldProps: {
        options: deptList,
        fieldNames: {
          label: 'deptName',
          value: 'deptId',
        },
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.deptName ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '序号',
      key: 'index',
      dataIndex: 'index',
      search: false,
      width: 50,
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '区域',
      key: 'logisticsArea',
      dataIndex: 'logisticsArea',
      hideInTable: hideColumns('logisticsArea'),
      order: 11,
      width: 100,
      ellipsis: true,
    },
    {
      title: '客户姓名(卸货顺序由下至上)',
      key: 'customerName',
      dataIndex: 'customerName',
      ellipsis: true,
      formItemProps: { label: '客户' },
      fieldProps: {
        placeholder: '支持英文逗号拼接多个客户',
      },
      order: 9,
      hideInTable: true,
    },
    {
      title: 'SAP销售单号',
      key: 'salesOrderNo',
      dataIndex: 'salesOrderNo',
      formItemProps: { label: '销售单号' },
      hideInTable: true,
      width: 120,
      ellipsis: true,
      order: 8,
    },
    {
      title: '装运单号',
      key: 'deliveryNo',
      dataIndex: 'deliveryNo',
      hideInTable: hideColumns('deliveryNo'),
      width: 150,
      ellipsis: true,
      search: false,
    },
    {
      title: '发车日期',
      key: 'loadingDate',
      dataIndex: 'loadingDate',
      hideInTable: hideColumns('loadingDate'),
      order: 6,
      width: 120,
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      valueType: 'dateRange',
      initialValue: salesOrderNo
        ? []
        : [moment().format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')],
      render: (text: any, record: any) => {
        return (
          <span style={{ fontSize: 12 }}>
            {record.loadingDate ? moment(record.loadingDate).format('YYYY-MM-DD') : ''}
          </span>
        );
      },
    },

    {
      title: '承运商',
      key: 'carrierName',
      dataIndex: 'carrierName',
      valueType: 'select',
      hideInTable: hideColumns('carrierName'),
      order: 7,
      width: 200,
      ellipsis: true,
      fieldProps: {
        options: companyList,
        fieldNames: {
          label: 'company',
          value: 'companyId',
        },
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.company ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '路线',
      key: 'logisticsRoute',
      dataIndex: 'logisticsRoute',
      width: 100,
      search: false,
      hideInTable: hideColumns('logisticsRoute'),
    },
    {
      title: '状态',
      key: 'deliveryStatus',
      dataIndex: 'deliveryStatus',
      hideInTable: true,
      order: 2,
      valueType: 'select',
      initialValue: '全部',
      valueEnum: statusObj,
    },

    {
      title: '收货地址',
      key: 'deliveryAddress',
      dataIndex: 'deliveryAddress',
      hideInTable: true,
      order: 1,
    },
    {
      title: '车牌号',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      valueType: 'select',
      order: 4,
      width: 100,
      hideInTable: hideColumns('plateNumber'),
      fieldProps: {
        options: carCodeList,
        fieldNames: {
          label: 'plateNumber',
          value: 'plateNumber',
        },
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.plateNumber ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '车型',
      key: 'carTypeDesc',
      dataIndex: 'carTypeDesc',
      search: false,
      width: 120,
      hideInTable: hideColumns('carTypeDesc'),
    },
    {
      title: '司机+电话',
      key: 'driverStr',
      dataIndex: 'driverStr',
      hideInTable: hideColumns('driverStr'),
      order: 3,
      width: 150,
      fieldProps: {
        placeholder: '司机姓名或手机号',
      },
      formItemProps: { label: '司机' },
      render: (text: any, record: any) => {
        return (
          <span>
            {record.driverName}/{record.telephone}
          </span>
        );
      },
    },
    {
      title: '销售单信息',
      key: 'goodsList',
      dataIndex: 'goodsList',
      search: false,
      width: 300,
      hideInTable: hideColumns('goodsList'),
      render: (text: any, record: any, index: number) => {
        const { mesReceiptVOList } = record;
        // 获取货物信息
        return <GoodsPanel goodsList={mesReceiptVOList} index={index} />;
      },
    },
    {
      title: '单据日期',
      key: 'deliveryOrderTime',
      dataIndex: 'deliveryOrderTime',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      order: 5,
      width: 100,
      ellipsis: true,
      hideInTable: true,
      valueType: 'dateRange',
    },
    {
      title: '装载重量(KG)/装载率',
      key: 'grossRateAndWeight',
      dataIndex: 'grossRateAndWeight',
      hideInTable: hideColumns('grossRateAndWeight'),
      search: false,
      width: 150,
      ellipsis: true,
      render: (text: string, record: any) => {
        return (
          <>
            <div style={{ cursor: 'pointer', color: '#2586FF' }}>{record.grossRateAndWeight}</div>
            <div
              style={{ cursor: 'pointer', color: '#2586FF' }}
              onClick={() => {
                toCarDetail(record.carId);
              }}
            >
              {!record.grossWeight ? '点击维护吨位' : ''}
            </div>
          </>
        );
      },
    },
    {
      title: '结算里程',
      key: 'settlementMileage',
      dataIndex: 'settlementMileage',
      search: false,
      width: 100,
      ellipsis: true,
      hideInTable: hideColumns('settlementMileage'),
      render: (text: string, record: any) => {
        const { settlementMileage, transportStatus, operationStatus } = record;
        return (
          <span>
            {transportStatus == '4' && operationStatus == '2' ? '调度已确认' : ''}
            <br />
            {transportStatus == '4' && operationStatus == '2' ? settlementMileage : ''}
          </span>
        );
      },
    },
    {
      title: '完成时间',
      key: 'finishDate',
      dataIndex: 'finishDate',
      hideInTable: hideColumns('finishDate'),
      search: false,
      width: 150,
      ellipsis: true,
    },
    {
      title: '备注',
      key: 'remark',
      dataIndex: 'remark',
      width: 150,
      hideInTable: hideColumns('remark'),
      search: false,
      render: (text: string, record: any) => {
        if (record.id === editRowkey) {
          return (
            <Tooltip placement="top" title={record.oldTransportInfo}>
              <Input
                value={record.newTransportInfo}
                style={{ width: '100%', padding: 0 }}
                onChange={(e) => {
                  handleInputChange(e.target.value, 'newTransportInfo', record.id);
                }}
              />
            </Tooltip>
          );
        }
        return (
          <Tooltip placement="top" title={record.oldTransportInfo}>
            <EditOutlined
              style={{ color: '#1890ff', marginRight: 5 }}
              onClick={() => {
                setEditRowkey(showType === '1' ? record.salesOrderNo : record.id);
              }}
            />
            <span>
              {record.oldTransportInfo}
              {record.newTransportInfo && record.oldTransportInfo ? '|' : ''}
              {record.newTransportInfo}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: '状态',
      key: 'state',
      dataIndex: 'state',
      hideInTable: hideColumns('state'),
      search: false,
      width: 80,
      ellipsis: true,
      render: (text: string, record: any) => {
        return (
          <span
            onClick={() => {
              if (record.state == 2) {
                showSignModal({
                  signingTime: record.finishDate,
                  signingAddress: record.signingAddress,
                  submitAttachmentIds: record.lastSubmitAttachmentIds,
                });
              }
            }}
            style={{
              color: getStatusColor(record.state),
              textDecoration: record.state == 2 ? 'underline' : '',
              cursor: 'pointer',
            }}
          >
            {COLD_ORDER_STATUS[record.state]}
          </span>
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      width: 100,
      hideInTable: hideColumns('action'),
      search: false,
      render: (text: string, record: any) => {
        const { deliveryAbnormalFlag } = record;
        return (
          <Space>
            <div
              onClick={() => {
                transportOrderDetail(record);
              }}
              className={styles.actionBtn}
            >
              查看
            </div>
            {deliveryAbnormalFlag ? (
              <div
                onClick={() => {
                  abnormalPreview(record.deliveryNo);
                }}
                className={styles.actionBtn}
              >
                异常
              </div>
            ) : (
              ''
            )}
          </Space>
        );
      },
    },
  ];
  const downLoadData = () => {
    // 5.2版本 导出用一个模板 不自定义列
    // const columns =
    //   showType === '1' ? coldTransportDisplayColumnsKH : coldTransportDisplayColumnsZC;
    const columns = coldTransportDisplayColumnsKH;
    const targetItem = columns.filter((val: any) => targetKeys.includes(val.key));
    // const dara = showType === '1' ? SETTLE_EXPORT_COLDKH : SETTLE_EXPORT_COLDZC;
    const dara = SETTLE_EXPORT_COLDKH;
    const new_list = differenceWith(dara, targetItem, (arrVal: any, othVal: any) =>
      othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );

    setExportLoading(true);
    const queryParams = getQueryParams();
    queryParams.columnList = new_list;
    const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
    const exportUrl =
      showType === '1'
        ? '/logistics/mesTransportDelivery/exportList'
        : '/logistics/mesTransportDelivery/customer/export';
    exportData(
      exportUrl,
      { ...queryParams },
      setExportLoading,
      `冷链运输单-${moment().format('YYYYMMDDHHmm')}-${userInfo?.nickName}`,
      'post',
    );
  };
  const downloadModelFile = () => {
    setDownLoading(true);
    getModelFile({ configKey: 'sys.schedule.excel' })
      .then((res: any) => {
        setDownLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        downloadUrl(res.msg, '');
      })
      .catch((err) => {
        setDownLoading(false);
        message.error(err);
      });
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = showDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: showType === '1' ? 'cold_transport_kh' : 'cold_transport_zc',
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
  const onChange = (file: any) => {
    setUploadFile(file);
  };
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onChange,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    value: uploadFile,
    showFooter: false,
    isOrder: true, //
    downloadModelFile,
  };
  // 异常处理信息弹窗
  const abnormalModalProps = {
    abnormalVisible,
    setAbnormalVisible,
    abnormalFileList,
  };
  const signModalProps = {
    signVisible,
    signData,
    setSignVisible,
  };
  const updateDataProps = {
    updateVisible,
    carCodeList,
    setUpdateVisible,
    querDataList: onSubmit,
  };
  // 动态设置antd protable表格高度
  return (
    <div ref={tableRef}>
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      {abnormalVisible ? <AbnormalModal {...abnormalModalProps} /> : ''}
      {signVisible ? <SignModal {...signModalProps} /> : ''}
      {updateVisible ? <UpdateDataModal {...updateDataProps} /> : ''}
      <ProTable
        columns={showType == '1' ? columnsKH : columnsZC}
        loading={useLoading}
        actionRef={ref}
        formRef={formRef}
        bordered={true}
        options={{
          fullScreen: true,
          setting: false,
          density: false,
          search: false,
          reload: false,
        }}
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        postData={(data) => {
          setLoading(false);
          return data;
        }}
        rowKey="salesOrderNo"
        dataSource={tableData}
        search={
          // scrollTopHeight > 200
          //   ? false
          //   :
          {
            onCollapse: handleSearchCollapse,
            defaultCollapsed: isCollapsed,
            labelWidth: 100,
            span: {
              xs: 24,
              sm: 24,
              md: 12,
              lg: 8,
              xl: 6,
              xxl: 6,
            },
          }
        }
        onSubmit={onSubmit}
        onReset={handleReset}
        onRow={(record) => {
          return {
            // 鼠标移入行
            // onMouseEnter: (event) => {
            //   setEditRowkey(record.salesOrderNo);
            // },
            // 鼠标移出行
            onMouseLeave: (event) => {
              setEditRowkey('');
            },
          };
        }}
        pagination={false}
        headerTitle={
          <Space>
            <Radio.Group
              value={showType}
              buttonStyle="solid"
              onChange={handleSelectRadio}
              className={styles.radioWarp}
            >
              <Radio.Button value="1">按客户显示</Radio.Button>
              <Radio.Button value="2">按装车显示</Radio.Button>
            </Radio.Group>
            <Button onClick={handleUpdateData} style={{ marginLeft: 20 }}>
              更新数据
            </Button>
            <Button type="primary" onClick={handleSave}>
              保存数据
            </Button>
          </Space>
        }
        toolBarRender={() => [
          // <Button
          //   key="import"
          //   type="primary"
          //   onClick={() => {
          //     setUploadModalVisible(true);
          //   }}
          // >
          //   导入
          // </Button>,
          <div style={{ fontSize: 16, fontWeight: 'bolder' }}>
            当前查询条件下，【装运单：{deliveryNoLength}，销售单：{saleNoLength}】
          </div>,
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
          // <Button key="downLoad" loading={downLoading} onClick={downloadModelFile}>
          //   下载模板文件
          // </Button>,
          <Tooltip title="自定义列" key="setting">
            <Popconfirm
              icon={<></>}
              placement="bottomRight"
              showCancel={false}
              title={
                <Transfer
                  dataSource={showDisplayColumns}
                  listStyle={{ height: 350, width: 200 }}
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
      />
      <div ref={blankRef}></div>
    </div>
  );
}
