import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react';
import ProTable from '@ant-design/pro-table';
import { GridContent } from '@ant-design/pro-layout';
import PaginationIndex from '@/pages/expense/components/PaginationIndex';
import type { ActionType, ProFormInstance } from '@ant-design/pro-table';
import { useCallbackState, formatDictData } from '@/utils/utils';
import { Space } from 'antd';
import {
  SearchOutlined,
  EditOutlined,
  InfoCircleOutlined,
  MessageOutlined,
} from '@ant-design/icons';
import styles from './ruleStyle.less';
import {getAllSettleRule} from '@/services/Rules'

export default function CarrierTab() {
  const tableRef = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [loading, setLoading] = useState(false); //表格Loading
  const [tableData, setTableData] = useState<[]>([]); //表格数据
  const [totalData, setTotalData] = useState(0); //表格总数
  const [orderTypeList, setOrderTypeList] = useState([]); // 业务类型下拉
  const [carTypeList, setCarTypeList] = useState([]); // 车辆类型下拉
  const [chargingList, setChargingList] = useState([]); // 计费项下拉
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); // 车辆性质下拉（子属性）
  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });
  useEffect(() => {
    queryCarrierRuleList();
    getListByDict();
  }, []);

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
      dataIndex: 'carTypeDesc',
      key: 'carTypeDesc',
      width: 100,
      align: 'center',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
      },
      valueEnum: formatDictData(carTypeList),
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
      title: '车辆性质',
      dataIndex: 'carSubAttributeDesc',
      key: 'carSubAttributeDesc',
      width: 100,
      align: 'center',
      valueType: 'select',
      valueEnum: formatDictData(carSubAttributeList),
      hideInTable: true, //不出现在表格列中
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
        },
        {
          title: '公里补贴费',
          align: 'center',
          dataIndex: 'subsidyFeeValue',
          key: 'subsidyFeeValue',
          width: 100,
          search: false,
          render: (text: string, record: any) => {
            return <span>查看规则</span>;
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
            return (
              <span>{record.rentalFeeValue}，</span>
            )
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
          dataIndex: '',
          key: '',
          width: 100,
          search: false,
        },
        {
          title: '吨位单价',
          align: 'center',
          dataIndex: '',
          key: '',
          width: 100,
          search: false,
        },
      ],
    },
    {
      title: '计费开关',
      dataIndex: '',
      key: '',
      width: 100,
      align: 'center',
      search: false,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      align: 'center',
      search: false,
      fixed: 'right',
      render: (text: string, record: any) => {
        return (
          <Space size="middle" className={styles.action}>
          <SearchOutlined />
          <EditOutlined />
          <MessageOutlined />
          <InfoCircleOutlined />
          </Space>
        )
      }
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
  // 查询列表
  const queryCarrierRuleList = (pageProps?: any) => {
    setLoading(true);
    // const params = getQueryParams(pageProps);
    const params = {category: 2}
    getAllSettleRule(params).then((res:any)=>{
      if(res.code==200){
        setTableData(res.rows)
        setTotalData(res.total)
      }
    }).finally(()=>{
      setLoading(false);
    })
  };
  // 重置列表
  const handleReset = () => {
    tableRef?.current?.reset();
    handlePageParams({
      pageNum: 1,
      pageSize: 20,
    });
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryCarrierRuleList(data);
    });
  };
  // 刷新列表
  const refreshData = () => {
    tableRef?.current?.reload(); // 刷新表格数据
  };
  const getQueryParams = (pageProps?: any) => {
    // const {} = formRef.current?.getFieldsValue();
    // const { pageNum, pageSize } = pageParams;
    // const newPageNum = pageProps?.pageNum;
    // const newPageSize = pageProps?.pageSize;
    const queryParams = {};
    return queryParams;
  };
  // 查询列

  return (
    <GridContent>
      <ProTable
        // className={styles.proTable}
        columns={columns}
        loading={loading}
        actionRef={tableRef}
        formRef={formRef}
        pagination={false}
        options={false}
        bordered
        dataSource={tableData}
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        rowKey="id"
        search={{
          defaultCollapsed: false,
          span: 6,
          labelWidth: 110,
        }}
        onSubmit={queryCarrierRuleList}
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
      />
    </GridContent>
  );
}
