/*
 * @fileTile:生猪结算列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-15 09:48:32
 * @LastEditTime: 2022-11-17 10:36:30
 */
import React, { useEffect, useState, useRef } from 'react';
import { Space, Button, Select, Tooltip, message } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType, ProFormInstance } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import styles from '../indexStyle.less';
import moment from 'moment';
import { exportData, getCurrentDate } from '@/utils/utils';

import UploadFile from '../../../basicManage/driverManage/UploadFile';
import { getDictDataList } from '@/services/Common';
import { getCarrierList } from '@/services/Basic';
import {
  carrierPigList,
  carrierPigCompositeSubmit,
  carrierPigFinanceSubmit,
  carrierPigSapSubmit,
  carrierPigSapSave,
  carrierPigSapShare,
} from '@/services/Expense';
const { Option } = Select;
const align = 'center';
export default function PigList(props: any) {
  const [carrierList, setCarrierList] = useState({}); //承运商下拉
  const [stateDescList, setStateDescList] = useState({}); //节点下拉
  const [carTypeList, setCarTypeList] = useState({}); //车辆类型下拉
  const [orderTypeList, setOrderTypeList] = useState({}); //业务类型下拉
  const [carAttributeList, setCarAttributeList] = useState([]); //车辆属性类型下拉
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); //车辆副属性类型下拉
  const [loading, setLoading] = useState(false); //表格Loading
  const [tableData, setTableData] = useState([]); //表格数据
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [exportLoading, setExportLoading] = useState(false); //导出loading

  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单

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
  // 节点下拉数据
  const queryStateData = () => {
    getDictDataList({ dictType: 'state_enum' }).then((res: any) => {
      if (res.code === 200) {
        let newObj = {};
        res.rows.map((item: any) => {
          newObj[item.dictValue] = {
            text: `${item.dictLabel}`,
          };
        });
        setStateDescList({ ...newObj });
      } else {
        setStateDescList({});
      }
    });
  };
  // 车辆类型数据
  const queryCarTypeData = () => {
    getDictDataList({ dictType: 'car_type' }).then((res: any) => {
      if (res.code === 200) {
        let newObj = {};
        res.rows.map((item: any) => {
          newObj[item.dictValue] = {
            text: `${item.dictLabel}`,
          };
        });
        setCarTypeList({ ...newObj });
      } else {
        setCarTypeList({});
      }
    });
  };
  // 业务类型数据
  const queryOrderTypeData = () => {
    getDictDataList({ dictType: 'order_type' }).then((res: any) => {
      if (res.code === 200) {
        let newObj = {};
        res.rows.map((item: any) => {
          newObj[item.dictValue] = {
            text: `${item.dictLabel}`,
          };
        });
        setOrderTypeList({ ...newObj });
      } else {
        setOrderTypeList({});
      }
    });
  };
  // 车辆属性数据
  const queryCarAttributeData = () => {
    getDictDataList({ dictType: 'car_attribute' }).then((res: any) => {
      if (res.code === 200) {
        setCarAttributeList(res.rows);
      } else {
        setCarAttributeList([]);
      }
    });
  };
  // 车辆副属性数据
  const queryCarSubAttributeData = () => {
    getDictDataList({ dictType: 'car_sub_attribute' }).then((res: any) => {
      if (res.code === 200) {
        setCarSubAttributeList(res.rows);
      } else {
        setCarSubAttributeList([]);
      }
    });
  };
  const getQueryParams = () => {
    const { current, pageSize } = ref.current?.pageInfo;
    const { carrierName, settleTime, stateOperateTime, ...restParams } =
      formRef.current?.getFieldsValue();
    const queryParams = {
      ...restParams,
      pageNum: current,
      pageSize,
      carrierIdList: carrierName && carrierName.length && carrierName.toString(),
      settleTimeEnd: settleTime && settleTime[0],
      settleTimeStart: settleTime && settleTime[1],
      stateOperateTimeEnd: stateOperateTime && stateOperateTime[1],
      stateOperateTimeStart: stateOperateTime && stateOperateTime[1],
    };
    return queryParams;
  };
  // 查询列表
  const queryCarrierPigList = () => {
    setLoading(true);
    const queryParams = getQueryParams();
    carrierPigList({ ...queryParams }).then((res: any) => {
      if (res.success) {
        setTableData(res.data || []);
        setLoading(false);
      }
    });
  };
  // 重置列表
  const handleReset = () => {
    ref?.current?.reset();
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  useEffect(() => {
    queryCarrierPigList();
    queryCarrierList();
    queryStateData();
    queryCarTypeData();
    queryOrderTypeData();
    queryCarAttributeData();
    queryCarSubAttributeData();
  }, []);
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
      '/logistics/settle/carrier/pig/batchExport',
      { ...queryParams },
      setExportLoading,
      `承运商结算单-${getCurrentDate('MMDD')}.xlsx`,
    );
  };
  // 综合部核对完成
  const handleCompositeSubmit = (record: any) => {
    let data: any[] = tableData;
    if (record && record.id) {
      data = [record];
    }
    carrierPigCompositeSubmit(data).then((res: any) => {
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
    carrierPigFinanceSubmit(data).then((res: any) => {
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
    carrierPigSapSubmit(data).then((res: any) => {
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
    carrierPigSapSave({ settleModifyInfoList: data }).then((res: any) => {
      if (res.code === 200) {
        message.success('保存数据成功');
      } else {
        message.error(res.mag || '保存数据失败');
      }
    });
  };
  // 分摊包月费用
  const handlecPigSapShare = () => {
    let data: any[] = tableData;
    carrierPigSapShare(data).then((res: any) => {
      if (res.code === 200) {
        message.success('分摊包月费用成功');
      } else {
        message.error(res.mag || '分摊包月费用失败');
      }
    });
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
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 100,
      align: align,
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
      title: '货物数据',
      align: align,
      search: false,

      children: [
        {
          title: '货物名称/类型',
          dataIndex: 'goodsName',
          key: 'goodsName',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '货物重量(吨)/数量',
          dataIndex: 'goodsName',
          key: 'goodsName',
          width: 200,
          align: align,
          search: false,
        },
      ],
    },
    {
      title: '结算里程（KM）',
      dataIndex: 'settlementMileage',
      key: 'settlementMileage',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '结算数据',
      align: align,
      search: false,

      children: [
        {
          title: '洗车费',
          dataIndex: 'carWashingFee',
          key: 'carWashingFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '餐饮费',
          dataIndex: 'cateringFee',
          key: 'cateringFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '住宿费',
          dataIndex: 'hotelExpense',
          key: 'hotelExpense',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '尿素费',
          dataIndex: 'ureaFee',
          key: 'ureaFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '其他费用',
          dataIndex: 'otherExpenses',
          key: 'otherExpenses',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '垫付过路费',
          dataIndex: 'tollInAdvance',
          key: 'tollInAdvance',
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '垫付油费',
          dataIndex: 'fuelInAdvance',
          key: 'fuelInAdvance',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '扣款',
          dataIndex: 'lossPenalty',
          key: 'lossPenalty',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '公里数补贴',
          dataIndex: 'subsidyFee',
          key: 'subsidyFee',
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '包车费',
          dataIndex: 'rentalFee',
          key: 'rentalFee',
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
      render: (text: any, record: any) => {
        return <span>2022-02-02</span>;
      },
    },
    {
      title: '当前节点',
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 100,
      align: align,
      valueType: 'select',
      formItemProps: { label: '选择节点' },
      valueEnum: stateDescList,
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
      dataIndex: 'carTypeDesc',
      key: 'carTypeDesc',
      width: 100,
      align: align,
      valueType: 'select',
      valueEnum: carTypeList,
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆属性',
      dataIndex: 'carChildPropertyDesc',
      key: 'carChildPropertyDesc',
      width: 100,
      align: align,
      hideInTable: true, //不出现在表格列中
      renderFormItem: (item, options, form) => {
        //自定义查询表单
        return (
          <Space size="small">
            <Select placeholder="请选择" allowClear>
              {carAttributeList.map((item: any) => {
                return (
                  <Option value={item.dictValue} key={item.dictValue}>
                    {item.dictLabel}
                  </Option>
                );
              })}
            </Select>
            <Select placeholder="请选择" allowClear>
              {carSubAttributeList.map((item: any) => {
                return (
                  <Option value={item.dictValue} key={item.dictValue}>
                    {item.dictLabel}
                  </Option>
                );
              })}
            </Select>
          </Space>
        );
      },
    },
    {
      title: '业务类型',
      dataIndex: 'bizTypeDesc',
      key: 'bizTypeDesc',
      width: 100,
      align: align,
      valueType: 'select',
      valueEnum: orderTypeList,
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
        return (
          <Button
            type="link"
            onClick={() => {
              handleCompositeSubmit(record);
            }}
          >
            综合部核对
          </Button>
          //    <Button
          //    type="link"
          //    onClick={() => {
          //      handleFinanceSubmit(record);
          //    }}
          //  >
          //    财务核对
          //  </Button>
          //   <Button
          //   type="link"
          //   onClick={() => {
          //     handleSapSubmit(record);
          //   }}
          // >
          //   上传sap
          // </Button>
        );
      },
    },
  ];
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    fromType: 'pigCarrier',
  };
  return (
    <GridContent>
      {uploadModalVisible ? <UploadFile {...uploadProps} /> : ''}

      <ProTable
        className={styles.proTable}
        columns={columns}
        loading={loading}
        actionRef={ref}
        formRef={formRef}
        options={false}
        bordered
        dataSource={tableData}
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        toolBarRender={() => [
          <div>
            <Button className={styles.tableActionBtn} onClick={handleCompositeSubmit}>
              综合部核对完成
            </Button>
            <Button className={styles.tableActionBtn} onClick={handleFinanceSubmit}>
              财务核对完成
            </Button>
            <Button className={styles.tableActionBtn} onClick={handleSapSubmit}>
              上传SAP
            </Button>
            <Button className={styles.tableActionBtn} type="primary" onClick={handleSapSave}>
              保存数据
            </Button>
            <span className={styles.remark}>
              *注意：核对完成后信息即流转到下一个环节，不可回退，请注意！
            </span>
          </div>,
          <div>
            <Button className={styles.tableActionBtn}>初始化当前结算单费用</Button>
            <Button className={styles.tableActionBtn} onClick={handlecPigSapShare}>
              包月车费用分摊
            </Button>
            <Button className={styles.tableActionBtn}>结算规则表查看</Button>
          </div>,
          <div>
            <Button
              className={styles.tableActionBtn}
              loading={exportLoading}
              key="button"
              type="primary"
              onClick={handleDownLoadData}
            >
              导出
            </Button>
            <Button
              className={styles.tableActionBtn}
              key="button"
              type="primary"
              onClick={() => {
                setUploadModalVisible(true);
              }}
            >
              导入
            </Button>
          </div>,
        ]}
        rowKey="id"
        search={{
          defaultCollapsed: false,
          span: 6,
          labelWidth: 110,
        }}
        onSubmit={queryCarrierPigList}
        onReset={handleReset}
      />
    </GridContent>
  );
}
