import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Space, Tooltip, Collapse, Transfer, Popconfirm, Radio } from 'antd';
import { useActivate } from 'umi';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import {
  orderTypeList,
  PAGE_PROPS,
  coldTransportDisplayColumnsKH,
  coldTransportDisplayColumnsZC,
} from '@/utils/common';
import {
  getAllLevelLoadingFactory,
  getOwnRoleRegionList,
  getRelFarmLevel,
} from '@/services/Common';
import {
  dynamicTableSave,
  getModelFile,
  getOrderDetailInfo,
  listByTableName,
} from '@/services/Logistics';

import UploadFileModal from '@/components/Upload/UploadFileModal';
import {
  downloadUrl,
  exportData,
  getFormatDate,
  getCurrentDate,
  replaceRouteUrl,
  hasRole,
} from '@/utils/utils';
import { DATE_RANGE } from '@/utils/common';
import moment from 'moment';
import type { ProFormInstance } from '@ant-design/pro-components';
import { SettingOutlined } from '@ant-design/icons';

import { differenceBy, merge } from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';
import AbnormalModal from './components/AbnormalModal';

export default function OrderListManage(props: any) {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const { dispatcher, from } = props.location.query; // url传递的参数
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [downLoading, setDownLoading] = useState(false); //下载模板loading
  const [fillOpen, setFillOpen] = useState(false);
  const [orderDetail, setOrderDetail] = useState<any>({});
  const [changeCarOpen, setChangeCarOpen] = useState(false);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState<any>([]);
  const [realLevelLoadingFactory, setRealLevelLoadingFactory] = useState<any>([]);
  const [errMsg, setErrMsg] = useState(''); // 关联猪场报错信息
  const [logisticsOrderStatusList, setLogisticsOrderStatusList] = useState([]);
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [targetKeys, setTargetKeys] = useState([]);
  const [uploadFile, setUploadFile] = useState(null);
  const [showType, setShowType] = useState('1'); //显示方式
  const [showDisplayColumns, setShowDisplayColumns] = useState(coldTransportDisplayColumnsKH);
  const [abnormalVisible, setAbnormalVisible] = useState(false); //查看异常处理弹窗
  // 表格loading
  const [useLoading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗

  const handleSelectRadio = (e: any) => {
    const value = e.target.value;
    setShowType(value);
    setShowDisplayColumns(
      value === '1' ? coldTransportDisplayColumnsKH : coldTransportDisplayColumnsZC,
    );
    getDisplayCol(value);
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { order_status = [] } = allDicts;
    const new_order_status = order_status?.reduce((a, b) => {
      return merge(a, { [b.dictValue]: b.dictLabel });
    }, {});
    setLogisticsOrderStatusList(new_order_status);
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
    listByTableName({
      tableName: value === '1' ? 'cold_transport_kh' : 'cold_transport_zc',
    }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(showDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : showDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(showDisplayColumns, disCol, 'key')?.map((val) => val.key);
      setTargetKeys(hideCol);
    });
  };
  // 缓存组件激活时触发
  useActivate(() => {
    if (!sessionStorage.getItem('alive')) reset();
    getDisplayCol(showType);
    getUserRegionList();
    getAllFactory();
    getRelFarm();
    getListByDict();
    refreshData();
  });
  useEffect(() => {
    getDisplayCol(showType);
    getListByDict();
    getUserRegionList();
    getAllFactory();
    getRelFarm();
  }, []);
  useEffect(() => {
    if (from) {
      formRef.current?.setFieldsValue({ dispatcher: dispatcher });
      refreshData();
      replaceRouteUrl();
    }
    return () => {};
  }, [dispatcher, from]);
  const viewChange = (orderNo: string) => {};
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      if (res.code === 200) {
        setAllLevelLoadingFactory(res.data);
      } else {
        setAllLevelLoadingFactory([]);
      }
    });
  };
  // 获取关联猪场的卸货场
  const getRelFarm = () => {
    getRelFarmLevel().then((res: any) => {
      if (res.code === 200) {
        setRealLevelLoadingFactory(res.data);
        setErrMsg('');
      } else {
        setRealLevelLoadingFactory([]);
        setErrMsg('');
        if (hasRole('zcnq') && res.msg.includes('关联猪场')) {
          setErrMsg(res.msg);
          message.error({ content: res.msg, duration: 0, onClick: () => message.destroy() });
        }
      }
    });
  };

  const hideColumns = (key: any) => {
    return !displayColumns.some((val) => val.key === key);
  };
  const columnsKH = [
    // 筛选
    {
      title: '工厂',
      key: 'gongchang',
      dataIndex: 'gongchang',
      valueType: 'select',
      order: 12,
      hideInTable: true,

      //   valueEnum: orderTypeList,
    },
    {
      title: '区域',
      key: 'quyu',
      dataIndex: 'quyu',
      valueType: 'select',
      hideInTable: hideColumns('quyu'),
      order: 11,
    },

    {
      title: '销售代表+电话',
      key: 'xsdbdh',
      dataIndex: 'xsdbdh',
      formItemProps: { label: '销售' },
      order: 8,
      fieldProps: {
        placeholder: '支持逗号拼接多个销售',
      },
      hideInTable: hideColumns('xsdbdh'),
    },
    {
      title: '关联MES销售单号',
      key: 'glxsdh',
      dataIndex: 'glxsdh',
      search: false,
      hideInTable: hideColumns('glxsdh'),
    },
    {
      title: '客户姓名(卸货顺序由下至上)',
      key: 'khxm',
      dataIndex: 'khxm',
      formItemProps: { label: '客户' },
      order: 9,
      fieldProps: {
        placeholder: '支持逗号拼接多个客户',
      },
      hideInTable: hideColumns('khxm'),
    },
    {
      title: '到货时间',
      key: 'dhsj',
      dataIndex: 'dhsj',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      order: 5,
      hideInTable: hideColumns('dhsj'),

      valueType: 'dateRange',
      initialValue: [
        moment().startOf('month').subtract(3, 'days').format('YYYY-MM-DD'),
        moment().format('YYYY-MM-DD'),
      ],
      render: (text: any, record: any) => {
        return <span style={{ fontSize: 12 }}>{getFormatDate(record.orderDate)}</span>;
      },
    },
    {
      title: '城市',
      key: 'chengshi',
      dataIndex: 'chengshi',
      valueType: 'select',
      order: 10,
      hideInTable: hideColumns('chengshi'),
    },
    {
      title: '订单重量',
      key: 'ddzl',
      dataIndex: 'ddzl',
      hideInTable: hideColumns('ddzl'),
      search: false,
    },
    {
      title: '装载重量(KG)/装载率',
      key: 'aaa',
      dataIndex: 'aaa',
      hideInTable: hideColumns('aaa'),
      search: false,
    },
    {
      title: '承运商',
      key: 'cys',
      dataIndex: 'cys',
      valueType: 'select',
      hideInTable: hideColumns('cys'),
      order: 7,
    },
    {
      title: '签收时间',
      key: 'qssj',
      dataIndex: 'qssj',
      hideInTable: hideColumns('qssj'),
      search: false,
    },
    {
      title: '运单日期',
      key: 'ydrq',
      dataIndex: 'ydrq',
      hideInTable: true,
      order: 6,
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      valueType: 'dateRange',
      initialValue: [
        moment().startOf('month').subtract(3, 'days').format('YYYY-MM-DD'),
        moment().format('YYYY-MM-DD'),
      ],
      render: (text: any, record: any) => {
        return <span style={{ fontSize: 12 }}>{getFormatDate(record.orderDate)}</span>;
      },
    },
    {
      title: '车牌号',
      key: 'carCode',
      dataIndex: 'carCode',
      hideInTable: true,
      valueType: 'select',
      order: 4,
    },
    {
      title: '司机',
      key: 'sj',
      dataIndex: 'sj',
      hideInTable: true,
      order: 3,
      fieldProps: {
        placeholder: '司机姓名或手机号',
      },
    },
    {
      title: '路线',
      key: 'a',
      dataIndex: 'a',
      hideInTable: true,
      order: 2,
    },
    {
      title: '收货地址',
      key: 'b',
      dataIndex: 'b',
      hideInTable: true,
      order: 1,
    },
    {
      title: '备注',
      key: 'beizhu',
      dataIndex: 'beizhu',
      hideInTable: hideColumns('beizhu'),
      search: false,
    },
    {
      title: '状态',
      key: 'zhuangtai',
      dataIndex: 'zhuangtai',
      hideInTable: hideColumns('zhuangtai'),
      search: false,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      hideInTable: hideColumns('action'),
      search: false,
      render: (text: string, record: any) => {
        return (
          <Space size="middle">
            <Button type="link">完成配送</Button>
            <Button type="link">查看异常</Button>
          </Space>
        );
      },
    },
  ];
  const columnsZC = [
    // 筛选
    {
      title: '工厂',
      key: 'gongchang',
      dataIndex: 'gongchang',
      valueType: 'select',
      order: 12,
      hideInTable: true,
    },
    {
      title: '区域',
      key: 'quyu',
      dataIndex: 'quyu',
      valueType: 'select',
      hideInTable: hideColumns('quyu'),
      order: 11,
    },
    {
      title: '承运商',
      key: 'cys',
      dataIndex: 'cys',
      valueType: 'select',
      hideInTable: hideColumns('cys'),
      order: 7,
    },
    {
      title: '路线',
      key: 'a',
      dataIndex: 'a',
      order: 2,
      hideInTable: hideColumns('a'),
    },
    {
      title: '车牌号',
      key: 'carCode',
      dataIndex: 'carCode',
      valueType: 'select',
      order: 4,
      hideInTable: hideColumns('carCode'),
    },
    {
      title: '车型',
      key: 'chexing',
      dataIndex: 'chexing',
      search: false,
      hideInTable: hideColumns('chexing'),
    },
    {
      title: '司机+电话',
      key: 'sj',
      dataIndex: 'sj',
      hideInTable: hideColumns('sj'),
      order: 3,
      fieldProps: {
        placeholder: '司机姓名或手机号',
      },
      formItemProps: { label: '司机' },
    },
    {
      title: '销售单信息',
      key: 'xsdxx',
      dataIndex: 'xsdxx',
      search: false,
      hideInTable: hideColumns('xsdxx'),
    },
    {
      title: '到货时间',
      key: 'dhsj',
      dataIndex: 'dhsj',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      order: 5,
      hideInTable: hideColumns('dhsj'),

      valueType: 'dateRange',
      initialValue: [
        moment().startOf('month').subtract(3, 'days').format('YYYY-MM-DD'),
        moment().format('YYYY-MM-DD'),
      ],
      render: (text: any, record: any) => {
        return <span style={{ fontSize: 12 }}>{getFormatDate(record.orderDate)}</span>;
      },
    },
    {
      title: '城市',
      key: 'chengshi',
      dataIndex: 'chengshi',
      valueType: 'select',
      order: 10,
      hideInTable: hideColumns('chengshi'),
    },

    {
      title: '装载重量(KG)/装载率',
      key: 'aaa',
      dataIndex: 'aaa',
      hideInTable: hideColumns('aaa'),
      search: false,
    },
    {
      title: '销售代表+电话',
      key: 'xsdbdh',
      dataIndex: 'xsdbdh',
      formItemProps: { label: '销售' },
      order: 8,
      fieldProps: {
        placeholder: '支持逗号拼接多个销售',
      },
      hideInTable: true,
    },
    {
      title: '客户姓名(卸货顺序由下至上)',
      key: 'khxm',
      dataIndex: 'khxm',
      formItemProps: { label: '客户' },
      order: 9,
      fieldProps: {
        placeholder: '支持逗号拼接多个客户',
      },
      hideInTable: true,
    },
    {
      title: '签收时间',
      key: 'qssj',
      dataIndex: 'qssj',
      hideInTable: true,
      search: false,
    },
    {
      title: '运单日期',
      key: 'ydrq',
      dataIndex: 'ydrq',
      hideInTable: true,
      order: 6,
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      valueType: 'dateRange',
      initialValue: [
        moment().startOf('month').subtract(3, 'days').format('YYYY-MM-DD'),
        moment().format('YYYY-MM-DD'),
      ],
      render: (text: any, record: any) => {
        return <span style={{ fontSize: 12 }}>{getFormatDate(record.orderDate)}</span>;
      },
    },

    {
      title: '收货地址',
      key: 'b',
      dataIndex: 'b',
      hideInTable: true,
      order: 1,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      hideInTable: hideColumns('action'),
      search: false,
      render: (text: string, record: any) => {
        return (
          <Space size="middle">
            <Button type="link">完成配送</Button>
            <Button
              type="link"
              onClick={() => {
                handlePreview(record);
              }}
            >
              查看异常
            </Button>
          </Space>
        );
      },
    },
  ];
  const handlePreview = () => {
    setAbnormalVisible(true);
  };
  const downLoadData = () => {
    if (errMsg) {
      message.error(errMsg);
      return;
    }
    setExportLoading(true);
    const formParams = { ...formRef?.current?.getFieldsValue() };

    // exportData(
    //   '/logistics/order/exportList',
    //   { ...params },
    //   setExportLoading,
    //   `订单数据-${getCurrentDate('MMDD')}-${orderTypeList[queryParams.orderType ?? '0']}.xlsx`,
    // );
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

  const getOrderDetail = async (orderNo: any, type: any) => {
    setLoading(true);
    const result: any = await getOrderDetailInfo({ orderNo: orderNo });
    setLoading(false);
    if (result.code !== 200) {
      message.error(result.msg);
      return;
    }
    setOrderDetail(result.data);
    const map = {
      fill: setFillOpen,
      changeCar: setChangeCarOpen,
    };
    map[type](true);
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
  };
  return (
    <GridContent>
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      {abnormalVisible ? <AbnormalModal {...abnormalModalProps} /> : ''}
      <ProTable
        columns={showType == '1' ? columnsKH : columnsZC}
        loading={useLoading}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        scroll={{ x: 1200 }}
        postData={(data) => {
          setLoading(false);
          return data;
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 100,
          span: {
            xs: 24,
            sm: 24,
            md: 12,
            lg: 8,
            xl: 6,
            xxl: 6,
          },
        }}
        pagination={{ ...PAGE_PROPS }}
        // headerTitle={
        //   <Radio.Group value={showType} buttonStyle="solid" onChange={handleSelectRadio}>
        //     <Radio.Button value="1">按客户显示</Radio.Button>
        //     <Radio.Button value="2">按装车显示</Radio.Button>
        //   </Radio.Group>
        // }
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
          <Button
            key="export"
            type="primary"
            disabled={exportLoading}
            loading={exportLoading}
            onClick={() => {
              // downLoadData();
              setAbnormalVisible(true);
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
        /* request={async (params) => {
          const { current } = params;
          delete params.current;
          const new_params = {
            ...params,
            depId: companyId,
            pageNum: current,
          };
          const result: any = await getChildList(new_params);
          // 按客户显示---需要按客户分组
          return {
            data: result.rows,
            success: true,
            total: result.total,
          };
        }} */
      />
    </GridContent>
  );
}
