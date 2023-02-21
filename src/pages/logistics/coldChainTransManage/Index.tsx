//运输单管理---冷链
import React, { useState, useRef, useEffect } from 'react';
import { ProFormInstance, ProList } from '@ant-design/pro-components';
import type { ActionType } from '@ant-design/pro-components';
import { Button, Space, Modal, Select, message, Radio } from 'antd';
import styles from './coldChainOrderStyle.less';
import { IMAGE_PATH, infoType, coldTransportStatusColor } from '@/utils/common';
import {
  getCarrierList,
  getColdTransportOrderList,
  updateColdTransportStatus,
} from '@/services/Logistics';
import { history, useActivate } from 'umi';
import type { DefaultOptionType } from 'antd/lib/select';
import { randomString, exportData, getCurrentDate, getFormatDate, exportFile } from '@/utils/utils';
import { getDictDataList } from '@/services/Common';
import moment from 'moment';

const { confirm } = Modal;
const { Option } = Select;
const RadioGroup = Radio.Group;

export default function Index() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  // 状态默认值
  const [activeStatus, setActiveStatus] = useState<React.Key | undefined>('0');
  // data是承运商列表
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState({});
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据
  const [selectRowItem, setSelectRowItem] = useState(null); //选中数据

  //carrierValue是承运商
  const [carrierValue, setCarrierValue] = useState<string>();
  const [useLoading, setLoading] = useState(false);
  const [dictData, setDictData] = useState({}); //订单类型
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  // 重置列表
  const reset = () => {
    ref?.current?.reset();
  };
  // 缓存组件激活时触发
  useActivate(() => {
    console.log('active');
    if (!sessionStorage.getItem('alive')) reset();
    // 刷新列表，更新运输单状态，并非重置
    refreshData();
  });
  // 获取冷链订单类型
  const queryDictData = () => {
    getDictDataList({ dictType: 'sales_order_type' }).then((res: any) => {
      if (res.code === 200) {
        let newUser = {};
        const defaultUser = {
          '0': '全部',
        };
        res.rows.map((item: any) => {
          newUser[item.dictValue] = {
            text: `${item.dictLabel}`,
          };
        });
        setDictData({ ...defaultUser, ...newUser });
      } else {
        setDictData({});
      }
    });
  };
  useEffect(() => {
    queryDictData();
  }, []);

  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  let timeout: ReturnType<typeof setTimeout> | null;
  let currentValue: string;

  const getTransportList = (
    value: string,
    callback: (data: { value: string; text: string }[]) => void,
  ) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    currentValue = value;
    const fake = () => {
      getCarrierList({ carrierName: currentValue, pageSize: 20, pageNum: 1 })
        .then((res) => {
          if (res.code != 200) {
            message.error(res.msg);
            setData([]);
            return;
          }
          setData(res.rows);
        })
        .catch((err) => {
          message.error(err.msg);
          setData([]);
        });
    };
    timeout = setTimeout(fake, 300);
  };
  const handleSearch = async (newValue: string) => {
    if (newValue) {
      getTransportList(newValue, setData);
    } else {
      setData([]);
    }
  };
  const toOrderDetail = (transportOrderNo: any) => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/coldChainOrder/transportOrderDetail',
      query: { transportOrderNo, from: 'coldOrderList' },
    });
  };

  // 更新运输单状态
  const updateStatus = async (
    val: any,
    options: DefaultOptionType | DefaultOptionType[],
    row: Record<string, any>,
  ) => {
    try {
      const res = await updateColdTransportStatus({
        transportOrderNo: row.transportOrderNo,
        currentStatus: row.status,
        changeStatus: val,
      });
      if (res.code != 200) {
        message.error(res.msg);
        setData([]);
        return;
      }
      refreshData();
    } catch (error) {
      message.error(res.msg);
    }
  };

  const handleChange = (newValue: string) => {
    setCarrierValue(newValue);
  };
  const options = data.map((d) => <Option key={d.id}>{d.carrierName}</Option>);

  const downLoadData = (queryParams: any) => {
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    if (activeStatus != '0') queryParams.status = activeStatus;
    setExportLoading(true);
    exportFile(
      '/logistics/transportOrderCold/exportList',
      { ...queryParams },
      `冷链运输单数据-${getCurrentDate('MMDD')}-${queryParams.salesOrderType ?? '全部'}`,
      setExportLoading,
    );
  };

  return (
    <>
      <ProList
        actionRef={ref}
        formRef={formRef}
        className={styles.listWarp}
        tableAlertRender={false}
        loading={useLoading}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        rowSelection={{
          ...rowSelection,
          type: 'radio',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
        request={async (params = {}) => {
          setLoading(true);
          const newParams = { ...formRef.current?.getFieldsValue() };
          console.log(newParams);
          if (newParams.createTime) {
            newParams.startTime =
              getFormatDate(newParams.createTime[0], 'YYYY-MM-DD') + ' 00:00:00';
            newParams.endTime = getFormatDate(newParams.createTime[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          if (newParams.salesOrderType == '0') delete newParams.salesOrderType;

          newParams.pageNum = params.current;
          newParams.pageSize = params.pageSize;
          if (activeStatus != '0') newParams.status = activeStatus;
          if (carrierValue) newParams.carrierId = carrierValue;
          // delete params.current;
          delete newParams.createTime;
          newParams.orderType = 4;
          newParams.transportOrderNo &&
            (newParams.transportOrderNo = newParams.transportOrderNo.trim());
          newParams.dispatcher && (newParams.dispatcher = newParams.dispatcher.trim());
          newParams.telephone && (newParams.telephone = newParams.telephone.trim());
          newParams.carNo && (newParams.carNo = newParams.carNo.trim());
          const result = await getColdTransportOrderList(newParams);
          setTotal(result.groupTotal);
          return result;
        }}
        search={{
          defaultCollapsed: false,
          optionRender: (searchConfig, formProps, dom) => {
            const params = formProps.form?.getFieldsValue();
            if (params.createTime) {
              params.startTime = getFormatDate(params.createTime[0], 'YYYY-MM-DD') + ' 00:00:00';
              params.endTime = getFormatDate(params.createTime[1], 'YYYY-MM-DD') + ' 23:59:59';
            }
            delete params.createTime;
            if (params.salesOrderType == '0') delete params.salesOrderType;
            return [
              ...dom,
              <span key="export" style={{ position: 'relative' }}>
                <Button
                  type="primary"
                  key="primary"
                  loading={exportLoading}
                  disabled={exportLoading}
                  onClick={() => {
                    downLoadData(params);
                  }}
                >
                  导出
                </Button>
              </span>,
            ];
          },
        }}
        pagination={{ defaultPageSize: 20, size: 'small' }}
        metas={{
          avatar: {
            search: false,
            render: (_, row) => {
              return (
                <img
                  src={row.avatar ? row.avatar : `${IMAGE_PATH}/car.webp`}
                  style={{ width: 150, height: 100 }}
                />
              );
            },
          },
          title: {
            title: '订单编号',
            dataIndex: 'transportOrderNo',
            render: (_, row) => {
              const { transportOrderNo, orderTypeDesc, salesOrderType } = row;
              return (
                <Space size={20} className={styles.title}>
                  <span>
                    运输单编号：
                    <span style={{ color: 'rgb(44, 101, 247)' }}>{transportOrderNo || '--'}</span>
                  </span>
                  <span>
                    业务类型：
                    <span style={{ color: 'rgb(44, 101, 247)' }}>{orderTypeDesc || '--'}</span>
                  </span>
                  <span>
                    订单类型：
                    <span style={{ color: 'rgb(44, 101, 247)' }}>{salesOrderType || '--'}</span>
                  </span>
                </Space>
              );
            },
          },
          description: {
            search: false,
            render: (_, row) => {
              const { carrierName, carNo, driverName, telephone, abutmentTime, abutmentAddress } =
                row;
              return (
                <div>
                  <div className={styles.lineInfo}>
                    <Space size={20}>
                      <div>
                        承运商：
                        <span style={{ color: 'rgb(44, 101, 247)' }}>{carrierName || '--'}</span>
                      </div>
                      <div>
                        车牌号：<span style={{ color: 'rgb(44, 101, 247)' }}>{carNo || '--'}</span>
                      </div>
                      <div>
                        驾驶员：
                        <span style={{ color: 'rgb(44, 101, 247)' }}>{driverName || '--'}</span>
                      </div>
                      <div>
                        联系方式：
                        <span style={{ color: 'rgb(44, 101, 247)' }}>{telephone || '--'}</span>
                      </div>
                    </Space>
                  </div>
                  <div>
                    <Space size={30} className={styles.title}>
                      <div>
                        靠台时间：
                        <span style={{ color: 'rgb(44, 101, 247)' }}>{abutmentTime || '--'}</span>
                      </div>
                      <div style={{ color: 'rgb(0, 0, 0)' }}>
                        靠台地址：
                        <span style={{ color: 'rgb(44, 101, 247)' }}>
                          {abutmentAddress || '--'}
                        </span>
                      </div>
                    </Space>
                  </div>
                </div>
              );
            },
          },

          actions: {
            render: (text, row) => [
              <div key="btnGroup">
                <div className={styles.statusInfo}>
                  <Space
                    size={10}
                    className={styles.status}
                    style={{
                      display: !['3', '4', '5'].includes(row.status) ? 'none' : 'flex',
                    }}
                  >
                    <div
                      className={styles.statusBox}
                      style={{
                        display:
                          (row.operationStatus === null || row.operationStatus === undefined) &&
                          row.status == '5'
                            ? 'none'
                            : 'flex',
                      }}
                    >
                      <div
                        className={styles.statusCircle}
                        style={{
                          backgroundColor:
                            row.operationStatus == '2' ? 'rgb(191, 191, 191)' : 'rgb(25, 144, 255)',
                        }}
                      >
                        &nbsp;
                      </div>
                      <span>{infoType[row.operationStatus || '0']}</span>
                    </div>
                    <div
                      className={styles.statusBox}
                      style={{ display: ['4', '5'].includes(row.status) ? 'flex' : 'none' }}
                    >
                      <div
                        className={styles.statusCircle}
                        style={{ backgroundColor: coldTransportStatusColor[row.status] }}
                      >
                        &nbsp;
                      </div>
                      <span>{row.statusDesc}</span>
                    </div>
                  </Space>
                  <div
                    className={styles.statusBox}
                    style={{
                      display: ['4', '5'].includes(row.status) ? 'none' : 'flex',
                    }}
                  >
                    <div
                      className={styles.statusCircle}
                      style={{ backgroundColor: coldTransportStatusColor[row.status], margin: 0 }}
                    >
                      &nbsp;
                    </div>
                    <Select
                      defaultValue={row.status}
                      className={styles.select}
                      bordered={false}
                      onChange={(val, option) => {
                        updateStatus(val, option, row);
                      }}
                    >
                      <Option value={row.status}>{row.statusDesc}</Option>
                      <Option value={row.nextOrderType}>{row.nextOrderTypeDesc}</Option>
                    </Select>
                  </div>
                </div>
                <Button
                  key={row.id}
                  type="primary"
                  onClick={() => {
                    toOrderDetail(row.transportOrderNo);
                  }}
                >
                  查看运输单
                </Button>
              </div>,
            ],
            search: false,
            cardActionProps: 'extra',
          },
          salesOrderType: {
            title: '订单类型',
            valueType: 'select',
            valueEnum: dictData,
            initialValue: '0',
            width: 150,
            ellipsis: true,
          },
          createTime: {
            title: '创建时间',
            ellipsis: true,
            width: 150,
            valueType: 'dateRange',
            initialValue: [moment().format('YYYY-MM') + '-01', moment().format('YYYY-MM-DD')],
          },
          dispatcher: {
            title: '调度员',
            width: 150,
            ellipsis: true,
          },
          // carrierName: {
          //   title: '承运商',
          //   width: 150,
          //   ellipsis: true,
          //   renderFormItem: () => {
          //     return (
          //       <Select
          //         showSearch
          //         value={carrierValue}
          //         placeholder="输入关键词搜索选择"
          //         defaultActiveFirstOption={false}
          //         showArrow={true}
          //         allowClear={true}
          //         filterOption={false}
          //         onSearch={handleSearch}
          //         onChange={handleChange}
          //         notFoundContent={null}
          //       >
          //         {options}
          //       </Select>
          //     );
          //   },
          // },
          carNo: {
            title: '车牌号码',
            width: 150,
            ellipsis: true,
          },
          telephone: {
            title: '手机号',
            width: 150,
            ellipsis: true,
          },
        }}
        toolbar={{
          menu: {
            activeStatus,
            type: 'tab',
            items: [
              {
                key: '0',
                label: <span>所有运输单({total.all})</span>,
              },
              {
                key: '1',
                label: <span>司机待接单({total['1']})</span>,
              },
              {
                key: '2',
                label: <span>司机待发车({total['2']})</span>,
              },
              {
                key: '3',
                label: <span>运输进行中({total['3']})</span>,
              },
              {
                key: '4',
                label: <span>运输已完成({total['4']})</span>,
              },
              {
                key: '6',
                label: <span>订单已失效({total['6']})</span>,
              },
              {
                key: '5',
                label: <span>订单已取消({total['5']})</span>,
              },
            ],
            onChange(key) {
              setActiveStatus(key);
              refreshData();
            },
          },
        }}
      />
    </>
  );
}
