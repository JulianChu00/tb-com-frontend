//运输单管理---冷链
import React, { useState, useRef } from 'react';
import { ProList } from '@ant-design/pro-components';
import type { ActionType} from '@ant-design/pro-components';
import { Button, Space, Modal, Select, message,Radio } from 'antd';
import styles from './coldChainOrderStyle.less';
import { IMAGE_PATH, coldOrderTypeList, coldTransportStatusColor } from '@/utils/common';
import { getColdTransportOrderList, //运输单列表
  getColdCarrierList, //承运商列表
  updateColdTransportStatus//更新运单状态
 } from '@/services/Logistics';
 import { history } from 'umi';
import type { DefaultOptionType } from 'antd/lib/select';
import { exportData } from '@/utils/utils';

//承运商列表
const new_data=
//{
  // groupTotal:{1:26,2:2,3:0,4:2,5:9,6:0,all:39},
  // total:39,
  // rows:
  [{
  transportPermitFileId: "4beaa8ed6d03411abcffce765b29e208",//运输单编号
  ywType: "食品冷链订单",//业务类型
  orderType: '24小时',//订单类型
  carrierName: "南京邦尼物流有限公司",//承运商
  carId:'苏A889991',//车配号
  legalPerson: "张志祥",//驾驶员
  phone: "15905150891",//联系方式
  ktTime: "2022-07-21",//靠台时间
  status: '0',
  address: "江苏自贸区南京片区浦滨路320号科创一号大厦B812",//装货地址
  id:'1'
},
{
  transportPermitFileId: "707f3b6452db47ffb08775a2b5eb7c1c",//运输单编号
  ywType: "食品冷链订单",//业务类型
  orderType: '48小时',//订单类型
  carrierName: "马鞍山开物物流有限公司",//承运商
  carId:'苏A889981',//车配号
  legalPerson: "王振坤",//驾驶员
  phone: "15905150891",//联系方式
  ktTime: "2022-01-01",//靠台时间
  status: '1',
  address: "安徽省马鞍山市和县乌江工业园通江大道18号",//装货地址
  id:'2'
}]
//}

const { confirm } = Modal;
const { Option } = Select;
const RadioGroup = Radio.Group;

export default function Index() {
  const ref = useRef<ActionType>();
// 状态默认值
  const [activeStatus, setActiveStatus] = useState<React.Key | undefined>('0');
  // data是承运商列表
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState({});
  //carrierValue是承运商
  const [carrierValue, setCarrierValue] = useState<string>();
  const [useLoading, setLoading] = useState(false);
  const [exportVisible, setExportVisible] = useState(false);
  const [queryParams, setQueryParams] = useState({}); //查询参数
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [orderType, setOrderType] = useState('pigs');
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
      getColdCarrierList({ carrierName: currentValue, pageSize: 20, pageNum: 1 })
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
  // 更新运输单状态
  const updateStatus = async (
    val: any,
    options: DefaultOptionType | DefaultOptionType[],
    row: Record<string, any>,
  ) => {
    console.log(val, options);
    try {
      const res = await updateColdTransportStatus({
        transportPermitFileId: row.transportPermitFileId,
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
  
  
  const toOrderDetail=({transportPermitFileId})=>{
    history.push({
      pathname: '/logistics/coldtransport',
      query: { transportPermitFileId, from: 'coldOrderList' },
  });
}
// const downLoadData = () => {
//   setExportLoading(true);
//   queryParams.pageSize = 99999999;
//   exportData(
//     '/logistics/order/exportList',
//     { ...queryParams, exportOrderType: orderType },//orderType业务类型
//     setExportLoading,
//     '冷链运输单数据.xlsx',
//   );
// };
const chooseOrderType = (e: any) => {
  setOrderType(e.target.value);
};
 
  return (
    <>
      <ProList
        actionRef={ref}
        className={styles.listWarp}
        tableAlertRender={false}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        // request={async (params = {}) => {
        //   setLoading(true);
        //   console.log(params);
        //   console.log(carrierValue);
        //   if (params.createTime) {
        //     params.startTime = params.createTime[0];
        //     params.endTime = params.createTime[1];
        //   }
        //   if (params.orderType == '0') delete params.orderType;

        //   params.pageNum = params.current ? params.current : 0;
        //   if (activeStatus != '0') params.status = activeStatus;
        //   if (carrierValue) params.carrierId = carrierValue;
        //   delete params.current;
        //   delete params.createTime;
        //   setQueryParams(params);
        //   const result = await getColdTransportOrderList(params);
        //   setTotal(result.groupTotal);
        //   return result;
        // }}

        dataSource={new_data}

        search={{ defaultCollapsed: false }}
        pagination={{pageSize: 10,}}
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
            dataIndex: 'transportPermitFileId',
            render: (_, row) => {
              const { transportPermitFileId, ywType,orderType } = row;
              return (
                <Space size={120} className={styles.title}>
                  <span>运输单编号：<span style={{ color: 'rgb(44, 101, 247)' }}>{transportPermitFileId}</span></span>
                  <span>业务类型：<span style={{ color: 'rgb(44, 101, 247)' }}>{ywType}</span></span>
                  <span>订单类型：<span style={{ color: 'rgb(44, 101, 247)' }}>{orderType}</span></span>
                </Space>
              );
            },
          },
          description: {
            search: false,
            render: (_, row) => {
              const {
                carrierName,
                carId,
                legalPerson,
                phone,
                ktTime,
                address,
              } = row;
              return (
                <div>
                  <div className={styles.lineInfo}>
                    <Space size={60}>
                      <div>
                        承运商：<span style={{ color: 'rgb(44, 101, 247)' }}>{carrierName}</span>
                      </div>
                      <div>
                        车牌号：<span style={{ color: 'rgb(44, 101, 247)' }}>{carId}</span>
                      </div>
                      <div>
                        驾驶员：<span style={{ color: 'rgb(44, 101, 247)' }}>{legalPerson}</span>
                      </div>
                      <div>
                        联系方式：<span style={{ color: 'rgb(44, 101, 247)' }}>{phone}</span>
                      </div>
                    </Space>
                  </div>
                  <div>
                    <Space size={200}>
                      <div>靠台时间：<span style={{ color: 'rgb(44, 101, 247)' }}>{ktTime}</span></div>
                      <div>装货地址：<span style={{ color: 'rgb(44, 101, 247)' }}>{address}</span></div>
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
                  <Space size={10} className={styles.status}>
                    <div className={styles.statusBox}>
                      <div
                        className={styles.statusCircle}
                        style={{ backgroundColor: 'rgb(191, 191, 191)' }}
                      >
                        &nbsp;
                      </div>
                      <span>信息已确认</span>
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
                </div>
                <Button key={row.id} type="primary" onClick={() => {toOrderDetail(row)}}>
                  查看运输单
                </Button>
              </div>,
            ],
            search: false,
            cardActionProps: 'extra',
          },
          orderType: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '订单类型',
            valueType: 'select',
            valueEnum: coldOrderTypeList,
            initialValue: '0',
            width: 150,
            ellipsis: true,
          },
          createTime: {
            title: '时间',
            ellipsis: true,
            width: 150,
            valueType: 'dateTimeRange',
          },
          dispatcher: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '调度员',
            width: 150,
            ellipsis: true,
          },
          carrierName: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '承运商',
            width: 150,
            ellipsis: true,
            renderFormItem: () => {
              return (
                <Select
                  showSearch
                  value={carrierValue}
                  placeholder="输入关键词搜索选择"
                  defaultActiveFirstOption={false}
                  showArrow={true}
                  allowClear={true}
                  filterOption={false}
                  onSearch={handleSearch}
                  onChange={handleChange}
                  notFoundContent={null}
                >
                  {options}
                </Select>
              );
            },
          },
          carNo: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '车牌号码',
            width: 150,
            ellipsis: true,
          },
          telephone: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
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
                label: <span>伺机待发车({total['2']})</span>,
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
          actions: [
            <Button
              type="primary"
              key="primary"
              onClick={() => {
                setExportVisible(true);
              }}
            >
              导出
            </Button>,
          ],
        }}
      />
      {/* 导出弹窗 */}
      <Modal
        title="文件导出"
        closable={true}
        className={styles.btn}
        destroyOnClose={true}
        centered={true}
        visible={exportVisible}
        cancelButtonProps={{
          size: 'large',
          style: {
            backgroundColor: 'rgb(153,153,153)',
            color: '#fff',
            minWidth: 100,
          },
        }}
        okButtonProps={{
          size: 'large',
          type: 'primary',
          style: { marginLeft: 42, minWidth: 100 },
        }}
        // onOk={downLoadData}
        onCancel={() => {
          setExportVisible(false);
        }}
      >
        <div>
          <span>请选择业务类型：</span>
          <RadioGroup onChange={chooseOrderType} value={orderType}>
            <Radio key="a" value="pigs">
              猪只运输
            </Radio>
            <Radio key="b" value="feed">
              饲料运输
            </Radio>
          </RadioGroup>
        </div>
      </Modal>
    </>
  );
}