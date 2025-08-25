/*
 * @fileTile: 运输单列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:59:08
 * @LastEditTime: 2024-10-17 10:50:07
 */

import React, { useState, useRef, useEffect } from 'react';
import { ActionType, GridContent, ProFormInstance, ProList } from '@ant-design/pro-components';
import {
  Button,
  Space,
  Modal,
  Select,
  message,
  Radio,
  Dropdown,
  Tooltip,
  Image,
  Divider,
  Popconfirm,
  Cascader,
} from 'antd';
import { FullscreenExitOutlined, FullscreenOutlined, SwapOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import styles from './transportOrderStyle.less';
import { getCompanyOrigin, getListByDeptIdAndUserRel } from '@/services/Basic';

import {
  DATE_RANGE,
  IMAGE_PATH,
  PAGE_PROPS,
  infoType,
  orderTypeList,
  transportStatusColor,
  orderTypeListSimp,
  orderTypeListColor,
  driverStatusList,
} from '@/utils/common';
import {
  getTransportOrderList,
  getCarrierList,
  updateTransportStatus,
  getAllFeedUnit,
  returnAddForTransportOrder,
  createTransportCarSharingApi,
} from '@/services/Logistics';
import {
  getOwnRoleRegionList,
  getAllLevelLoadingFactory,
  getRelFarmLevel,
} from '@/services/Common';
import CustomCascader from '@/components/CascaderCustom';

import { DefaultOptionType } from 'antd/lib/select';
import { history, useActivate } from 'umi';
import { exportData, getCurrentDate, getFormatDate, hasRole, replaceRouteUrl } from '@/utils/utils';
import moment from 'moment';
import TransportMergeModal from '../orderListManage/components/TransportMergeModal';
import WarnDetail from './components/WarnDetail';
const { confirm } = Modal;
const { Option } = Select;
const RadioGroup = Radio.Group;
const menuList = [
  {
    key: 'all',
    label: '全部',
  },
  {
    key: '1',
    label: '信息已上传',
  },
  {
    key: '3',
    label: '承运商已初审',
  },
  {
    key: '2',
    label: '调度已复核',
  },
  // {
  //   key: '2',
  //   label: '信息已确认',
  // },
];
function formatCompanyData(data: any) {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].companyId] = data[i].company;
  }
  return obj;
}
export default function Index(props: any) {
  const envHost = sessionStorage.getItem('host');
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const { dispatcher, from, status, operationStatus: operateStatus } = props.location.query; // url传递的参数
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  const [activeStatus, setActiveStatus] = useState<React.Key | undefined>('0');
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据
  const [selectRowItem, setSelectRowItem] = useState(null); //选中数据
  const [data, setData] = useState<any[]>([]);
  const [carrierValue, setCarrierValue] = useState<string>();
  const [useLoading, setLoading] = useState(false);
  const [total, setTotal] = useState({});
  const [exportVisible, setExportVisible] = useState(false);
  const [orderType, setOrderType] = useState('0');
  // const [queryParams, setQueryParams] = useState({}); //查询参数
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [deptNo, setDeptNo] = useState('');
  const [allUnloadingFarm, setAllUnloadingFarm] = useState([]); // 所有卸货场
  const [operationStatus, setOperationStatus] = useState('all'); //运输已完成--状态切换
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [realLevelLoadingFactory, setRealLevelLoadingFactory] = useState<any>([]);
  const [transportOperatoStatus, setTransportOperatoStatus] = useState<any>([
    {
      dictValue: 'all',
      dictLabel: '全部',
    },
  ]); //状态集合
  const [abnormalVisible, setAbnormalVisible] = useState(false);
  const [curRow, setCurRow] = useState({});
  const [errMsg, setErrMsg] = useState(''); // 关联猪场报错信息
  const [exportType, setExportType] = useState<any>(driverStatusList.map((val) => val.value));
  const [loadingFarm, setLoadingFarm] = useState({
    label: '',
    value: '',
  }); //装货场查询
  const [unloadingFarm, setUnloadingFarm] = useState({
    label: '',
    value: '',
  }); //装货场查询
  const [companyList, setCompanyList] = useState([]); // 所属公司下拉
  const [isModalOpen, setIsModalOpen] = useState(false);
  // 告警详情
  const [warnDetailVisible, setWarnDetailVisible] = useState(false);
  const [carrierFlagParams, setCarrierFlagParams] = useState({
    carrierFlag: 0,
    carrierId: [],
  });
  const [carrierList, setCarrierList] = useState([]); //承运商列表
  // 查询承运商列表
  const queryListByDeptIdAndUserRel = () => {
    getListByDeptIdAndUserRel({ deptId: deptNo }).then((res: any) => {
      if (res.code !== 200) {
        setCarrierList([]);
        return;
      }
      setCarrierList(res.rows);
    });
  };
  // 展示操作状态
  const showInfoType = (paymentStatus: any) => {
    if (paymentStatus === null || paymentStatus === undefined || paymentStatus == 0)
      return '信息待上传';
    const status = transportOperatoStatus.find((it) => it.dictValue == paymentStatus);
    return status.dictLabel;
  };
  // 是否指派承运商
  const handleChangeCarrier = (val: any, name: string) => {
    setCarrierFlagParams({
      ...carrierFlagParams,
      [name]: val,
    });
  };
  const handleAddCarpool = () => {
    console.log('handleAddCarpool......');
    // console.log(JSON.stringify(selectRowItem))
    console.log(selectRowItem)
    console.log('handleAddCarpool......');
    const carpoolItems = selectRowItem || []
    if(!carpoolItems || carpoolItems.length < 2){
      message.error(`拼车仅支持饲料运输单（至少选择两个），且运单是相同的装货场、相同的车牌号、状态是“司机待接单”或“司机待出发”或“运输进行中”！`);
      return
    }

    for (const carpoolObj of carpoolItems) {
      if (Number(carpoolObj.orderType) !== 1
        // || !['司机待接单', '司机待出发','司机待发车', '运输进行中'].includes(carpoolObj.statusDesc)
        || !['1','2','3'].includes(carpoolObj.status)
        || carpoolObj.carNo !== carpoolItems[0].carNo
        || carpoolObj.loadingFarm !== carpoolItems[0].loadingFarm
      ) {
        message.error(`拼车仅支持饲料运输单（至少选择两个），且运单是相同的装货场、相同的车牌号、状态是“司机待接单”或“司机待出发”或“运输进行中”！`);
        return;
      }
    }


    const carNo = carpoolItems[0].carNo
    const loadingFarm = carpoolItems[0].loadingFarm
    const transportOrderNoArr = carpoolItems.map((item: any) => {
      return item.transportOrderNo
    })
    Modal.confirm({
      title: '确认拼车',
      icon: null,
      content: (
        <>
          <div style={{textAlign: 'center'}}>
            是否确认拼车 <b>{carNo}</b>
          </div>
          <div style={{textAlign: 'center'}}>
            装货场是 <b>{loadingFarm}</b> ？
          </div>
        </>
      ),
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        // isOk = false;
        // return;
        createTransportCarSharingApi(transportOrderNoArr).then((res: any) => {
          if (res.code == 200) {
            setSelectRowKey([]);
            setSelectRowItem([]);
            message.success('新增拼车成功');
            refreshData();
          } else {
            message.error(res.msg);
          }
        });
      },
      // onCancel: () => {
      //   handleGoOn(type);
      // },
    });
  };
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  // 格式化数据成valueEnum格式
  const formatDept = (deptList: Array<[]>) => {
    const result = {};
    deptList.forEach((item: any) => {
      result[item.deptId] = item.deptName;
    });
    return result;
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data);
      }
    });
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  // 重置列表
  const reset = () => {
    setOperationStatus('all');
    setLoadingFarm({
      label: '',
      value: '',
    });
    setUnloadingFarm({
      label: '',
      value: '',
    });
    setCarrierValue();
    ref?.current?.reset();
  };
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
  let timeout: ReturnType<typeof setTimeout> | null;
  let currentValue: string;

  // eslint-disable-next-line @typescript-eslint/no-shadow
  const getTransportList = (value: string) => {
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

  // 运输已完成--切换状态
  const handleChangeStatus = (e: any, key: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveStatus('4');
    setExportType(['4']);
    setOperationStatus(key);
    refreshData();
  };
  const handleSearch = async (newValue: string) => {
    if (newValue) {
      getTransportList(newValue, setData);
    } else {
      setData([]);
    }
  };
  const handleChange = (newValue: string) => {
    setCarrierValue(newValue);
  };
  const toTransportDetail = (transportOrderNo: any) => {
    sessionStorage.setItem('alive', '1');
    window.open(
      `${location.origin}/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${transportOrderNo}&from=transportOrder`,
    );

    // history.push({
    //   pathname: '/logistics/transportOrder/transportOrderDetail',
    //   query: { transportOrderNo, from: 'transportOrder' },
    // });
  };
  // 更新运输单状态
  const updateStatus = async (
    val: any,
    options: DefaultOptionType | DefaultOptionType[],
    row: Record<string, any>,
  ) => {
    try {
      const res = await updateTransportStatus({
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
  const handleParams = (params: object) => {
    const { carrierFlag, carrierId } = carrierFlagParams;
    const carrierIds = carrierId ? carrierId.map((it) => it.value).join(',') : ''; //指派承运商

    const formParams = { ...formRef.current?.getFieldsValue() };
    if (formParams.createTime) {
      formParams.startTime = getFormatDate(formParams.createTime[0], 'YYYY-MM-DD') + ' 00:00:00';
      formParams.endTime = getFormatDate(formParams.createTime[1], 'YYYY-MM-DD') + ' 23:59:59';
    }
    if (formParams.unLoadingTime) {
      formParams.unLoadingStartTime =
        getFormatDate(formParams.unLoadingTime[0], 'YYYY-MM-DD') + ' 00:00:00';
      formParams.unLoadingEndTime =
        getFormatDate(formParams.unLoadingTime[1], 'YYYY-MM-DD') + ' 23:59:59';
    }
    if (formParams.loadingTime) {
      formParams.loadingStartTime =
        getFormatDate(formParams.loadingTime[0], 'YYYY-MM-DD') + ' 00:00:00';
      formParams.loadingEndTime =
        getFormatDate(formParams.loadingTime[1], 'YYYY-MM-DD') + ' 23:59:59';
    }
    if (formParams.orderType == '0') delete formParams.orderType;
    // if (formParams.unLoadingPlace) {
    //   formParams.unloadingFarm = formParams.unLoadingPlace.toString();
    // }
    if (formParams.manageCompanyCodeList) {
      formParams.manageCompanyCodeList = formParams.manageCompanyCodeList.join(',');
    }
    formParams.pageNum = params.current ? params.current : 0;
    formParams.pageSize = params.pageSize ? params.pageSize : 10;
    if (activeStatus != '0') formParams.status = activeStatus;
    if (carrierValue) formParams.carrierId = carrierValue;
    if (formParams.deptNo) formParams.deptNo = formParams.deptNo.toString();

    formParams.carrierFlag = carrierFlag;
    formParams.carrierIds = carrierFlag == '1' ? carrierIds : '';
    delete formParams.createTime;
    delete formParams.unLoadingTime;
    delete formParams.loadingTime;
    // delete formParams.unLoadingPlace;

    if (operationStatus !== 'all') {
      formParams.operationStatus = operationStatus;
    }
    formParams.loadingFarm = loadingFarm?.label || '';
    formParams.unloadingFarm = unloadingFarm?.label || '';

    for (const key in formParams) {
      if (
        Object.prototype.hasOwnProperty.call(formParams, key) &&
        typeof formParams[key] == 'string'
      ) {
        formParams[key] = formParams[key].trim();
      }
    }
    return formParams;
  };
  const downLoadData = (queryParams: any) => {
    if (errMsg) {
      message.error(errMsg);
      return;
    }
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    setExportLoading(true);
    let params = queryParams;
    if (selectRowKey && selectRowKey.length) {
      params = {
        ids: selectRowKey.join(','),
        orderType: queryParams.orderType,
      };
    }
    exportData(
      '/logistics/transportOrder/exportList',
      { ...params },
      setExportLoading,
      `运输单数据-${getCurrentDate('MMDD')}-${orderTypeList[queryParams.orderType]}.xlsx`,
    );
  };
  const chooseOrderType = (e: any) => {
    setOrderType(e.target.value);
  };
  // 获取所有卸货场
  const getAllUnloadingFarm = () => {
    getAllFeedUnit({
      feedUnitName: '', // 可选
    }).then((res: any) => {
      if (res.code == 200) {
        const newData = res.data.map((item: any) => {
          return {
            ...item,
            value: item.departmentCode,
            label: item.departmentName,
          };
        });
        setAllUnloadingFarm(newData);
      }
    });
  };
  // 获取所属公司
  const getCompanyList = async () => {
    const res: any = (await getCompanyOrigin()) || {};
    const data = res.data;
    setCompanyList(data);
  };
  useEffect(() => {
    if (from) {
      formRef.current?.setFieldsValue({ dispatcher: dispatcher });
      if (status) {
        setActiveStatus(String(status));
        setExportType([String(status)]);
      }
      if (operateStatus) setOperationStatus(String(operateStatus));
      refreshData();
      replaceRouteUrl();
    }
    return () => {};
  }, [dispatcher, from, operateStatus, status]);
  useEffect(() => {
    getAllUnloadingFarm();
    getUserRegionList();
    getAllFactory();
    getRelFarm();
    getCompanyList();
    getListByDict();
    queryListByDeptIdAndUserRel();
  }, []);
  // 获取已完成-状态字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { transport_operation_status = [] } = allDicts;
    setTransportOperatoStatus([...transportOperatoStatus, ...transport_operation_status]);
  };
  // 缓存组件激活时触发
  useActivate(() => {
    if (!sessionStorage.getItem('alive')) reset();
    // 刷新列表，更新运输单状态，并非重置
    refreshData();
    getUserRegionList();
  });
  const changeLoadingFarm = (option: any) => {
    const currentFarm: any = option?.slice(-1)?.[0];
    setLoadingFarm(currentFarm);
  };
  const changeUnloadingFarm = (option: any) => {
    const currentFarm: any = option?.slice(-1)?.[0];
    setUnloadingFarm(currentFarm);
  };
  const cancelMerge = (row: any) => {
    return new Promise((resolve) => {
      const params = {
        transportOrderNo: row.transportOrderNo,
      };
      returnAddForTransportOrder(params)
        .then((res: any) => {
          if (res.code != 200) {
            message.error(res.msg);
            return;
          }
          message.success('撤销加单成功');
          refreshData();
        })
        .catch((err) => {
          message.error(err);
        })
        .finally(() => {
          resolve(null);
        });
    });
  };
  const statusMenu = (
    <div className={styles.dropDownMenu}>
      {transportOperatoStatus.map((it) => {
        return (
          <Button
            type={operationStatus == it.dictValue ? 'link' : 'text'}
            key={it.dictValue}
            onClick={(e) => {
              handleChangeStatus(e, it.dictValue);
            }}
          >
            {it.dictLabel}
          </Button>
        );
      })}
    </div>
  );
  const exportContent = (
    <div>
      <p>请选择导出单据状态：</p>
      <Select
        value={exportType}
        mode="multiple"
        maxTagCount={2}
        style={{ width: 200 }}
        onChange={(value) => setExportType(value)}
        options={driverStatusList}
      />
    </div>
  );
  const options = data.map((d) => <Option key={d.id}>{d.carrierName}</Option>);
  const mergeModalProps = {
    isModalOpen,
    setIsModalOpen,
    curRow,
    refreshData,
  };
  return (
    <GridContent>
      {warnDetailVisible ? (
        <WarnDetail visible={warnDetailVisible} setVisible={setWarnDetailVisible} curRow={curRow} />
      ) : (
        ''
      )}
      <ProList
        actionRef={ref}
        formRef={formRef}
        className={styles.listWarp}
        loading={useLoading}
        tableAlertRender={false}
        options={{ fullScreen: true, reload: false, density: false, setting: false }}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        // renderItem={(item, index) => {
        //   return {
        //     actions: [
        //       <Button
        //         type="primary"
        //         key="primary"
        //         loading={exportLoading}
        //         onClick={() => downLoadData({ ...params, status: exportType?.toString() })}
        //       >
        //         导出111
        //       </Button>, // 在这里添加你的新按钮
        //       ...item.actions || [], // 假设 options 按钮已经存在于 item.actions 中
        //     ],
        //     title: item.title,
        //     description: item.description,
        //     // 其他属性...
        //   };
        // }}
        // toolBarRender={(action, { defaultDom }) => [
        //   // 自定义按钮放在 defaultDom 前面
        //   // <Button
        //   //   key="custom-button"
        //   //   type="primary"
        //   //   // icon={<SearchOutlined />}
        //   //   onClick={() => {
        //   //     console.log('自定义按钮被点击');
        //   //   }}
        //   // >
        //   //   自定义操作
        //   // </Button>,

        //   // 然后渲染默认的工具栏（包含 fullScreen, density, setting）
        //   // 注意：defaultDom 是一个 ReactNode，直接展开
        //   ...defaultDom, // 使用展开运算符将 defaultDom 中的元素依次放入数组
        // ]}
        toolBarRender={() => [
          <Button key="add" type="primary" onClick={() => handleAddCarpool()}>
            新增拼车
          </Button>,
          // <Button
          //   key="specil"
          //   style={{ background: '#87d068', color: '#fff' }}
          //   onClick={toSpecialOrder}
          // >
          //   特殊订单
          // </Button>,
          // <Button key="add" type="primary" disabled={hasRole('zcnq')} onClick={toCreateOrder}>
          //   新增猪只订单
          // </Button>,
          // <Button
          //   key="delete"
          //   type="primary"
          //   disabled={isDelDisabled || hasRole('zcnq')}
          //   loading={delLoading}
          //   onClick={() => setDelModal(true)}
          // >
          //   异常数据删除
          // </Button>,
          // <Button
          //   key="cancel"
          //   type="primary"
          //   disabled={isCancelDisabled}
          //   loading={cancelLoading}
          //   onClick={() => setCancelModal(true)}
          // >
          //   取消订单
          // </Button>,
          // <Button
          //   key="import"
          //   type="primary"
          //   disabled={hasRole('zcnq')}
          //   onClick={() => {
          //     setUploadModalVisible(true);
          //   }}
          // >
          //   导入
          // </Button>,
          // <Button
          //   key="export"
          //   type="primary"
          //   disabled={exportLoading}
          //   loading={exportLoading}
          //   onClick={() => {
          //     downLoadData();
          //   }}
          // >
          //   导出
          // </Button>,
          // <Button key="downLoad" loading={downLoading} onClick={downloadModelFile}>
          //   下载模板文件
          // </Button>,
          // <Tooltip title="自定义列" key="setting">
          //   <Popconfirm
          //     icon={<></>}
          //     placement="bottomRight"
          //     showCancel={false}
          //     title={
          //       <Transfer
          //         dataSource={orderDisplayColumns}
          //         listStyle={{ height: 350, width: 200 }}
          //         titles={['显示列', '隐藏列']}
          //         targetKeys={targetKeys}
          //         onChange={onTransferChange}
          //         render={(item) => item.title}
          //       />
          //     }
          //   >
          //     <Button type="link" size="large" icon={<SettingOutlined />} />
          //   </Popconfirm>
          // </Tooltip>,
        ]}
        request={async (params) => {
          setLoading(true);
          const formParams = handleParams(params);
          localStorage.setItem('transportOrderQuery', JSON.stringify(formParams));
          const result = await getTransportOrderList(formParams);
          setTotal(result.groupTotal);
          return result;
        }}
        onReset={reset}
        search={{
          defaultCollapsed: false,
          optionRender: (searchConfig, formProps, dom) => {
            const params = formProps.form?.getFieldsValue();
            const { carrierFlag, carrierId } = carrierFlagParams;
            const carrierIds = carrierId ? carrierId.map((it) => it.value).join(',') : ''; //指派承运商

            if (params.createTime) {
              params.startTime = getFormatDate(params.createTime[0], 'YYYY-MM-DD') + ' 00:00:00';
              params.endTime = getFormatDate(params.createTime[1], 'YYYY-MM-DD') + ' 23:59:59';
            }
            if (params.unLoadingTime) {
              params.unLoadingStartTime =
                getFormatDate(params.unLoadingTime[0], 'YYYY-MM-DD') + ' 00:00:00';
              params.unLoadingEndTime =
                getFormatDate(params.unLoadingTime[1], 'YYYY-MM-DD') + ' 23:59:59';
            }
            if (params.loadingTime) {
              params.loadingStartTime =
                getFormatDate(params.loadingTime[0], 'YYYY-MM-DD') + ' 00:00:00';
              params.loadingEndTime =
                getFormatDate(params.loadingTime[1], 'YYYY-MM-DD') + ' 23:59:59';
            }
            if (params.manageCompanyCodeList) {
              params.manageCompanyCodeList = params.manageCompanyCodeList.join(',');
            }
            if (operationStatus !== 'all') {
              params.operationStatus = operationStatus;
            }
            params.loadingFarm = loadingFarm?.label;
            params.unloadingFarm = unloadingFarm?.label;
            if (activeStatus != '0') params.status = activeStatus;
            if (carrierValue) params.carrierId = carrierValue;
            if (params.deptNo) params.deptNo = params.deptNo.toString();
            params.carrierFlag = carrierFlag;
            params.carrierIds = carrierIds;
            delete params.createTime;
            delete params.unLoadingTime;
            delete params.loadingTime;
            const orderTypeValue = formProps.form?.getFieldValue('orderType');
            return [
              ...dom,
              <span key="export" style={{ position: 'relative' }}>
                {/* 勾选数据导出 */}
                {selectRowKey.length ? (
                  <Button
                    type="primary"
                    key="primary"
                    disabled={!orderTypeValue || orderTypeValue == '0' || exportLoading}
                    loading={exportLoading}
                    onClick={() => downLoadData({ ...params, status: exportType?.toString() })}
                  >
                    导出
                  </Button>
                ) : (
                  <Popconfirm
                    placement="bottom"
                    title={exportContent}
                    disabled={!orderTypeValue || orderTypeValue == '0' || exportLoading}
                    icon={null}
                    onConfirm={() => downLoadData({ ...params, status: exportType?.toString() })}
                    okText="确认"
                    cancelText="取消"
                  >
                    <Button
                      type="primary"
                      key="primary"
                      disabled={!orderTypeValue || orderTypeValue == '0' || exportLoading}
                      loading={exportLoading}
                    >
                      导出
                    </Button>
                  </Popconfirm>
                )}
              </span>,
              <div
                key="tip"
                style={{ marginTop: 10, position: 'absolute', width: 200, right: 70, top: 22 }}
              >
                <span style={{ color: 'red' }}>*</span>
                <span style={{ color: 'rgba(153,153,153,1)' }}>请先选择业务类型筛选后导出</span>
              </div>,
            ];
          },
        }}
        pagination={{ ...PAGE_PROPS }}
        rowSelection={{
          ...rowSelection,
          type: 'checkbox',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
        metas={{
          avatar: {
            search: false,
            render: (_, row) => {
              return (
                <div className={styles.carNo}>{`${row.carNo?.slice(0, 2)}·${row.carNo?.slice(
                  2,
                  row.carNo.length,
                )}`}</div>
              );
            },
          },
          title: {
            title: '订单编号',
            dataIndex: 'transportOrderNo',
            search: false,
            render: (_, row) => {
              const {
                transportOrderNo,
                loadingTime,
                unLoadingTime,
                specialSwitch,
                emptyMileage,
                classes,
              } = row;
              return (
                <>
                  {/* 业务类型角标样式 */}
                  <div
                    className={styles.type}
                    style={{ borderTop: `52px solid ${orderTypeListColor[row.orderType]}` }}
                  />
                  <div className={styles.orderType}>{orderTypeListSimp[row.orderType]}</div>
                  <Space size={20} className={styles.title}>
                    <div>
                      {row.parentOrderNo ? (
                        <Tooltip
                          title={
                            <span
                              onClick={() => {
                                // 使用navigator.clipboard.writeText()方法复制文本
                                window.navigator.clipboard
                                  .writeText(row.parentOrderNo)
                                  .then(function () {
                                    message.success('文本已复制到剪贴板');
                                  })
                                  .catch(function (err) {
                                    message.error('复制失败: ', err);
                                  });
                              }}
                              style={{ cursor: 'pointer' }}
                            >
                              {row.parentOrderNo} 复制
                            </span>
                          }
                        >
                          <span
                            style={{
                              color: '#1890ff',
                              textDecoration: 'underline',
                            }}
                          >
                            运单号【
                            {transportOrderNo || '-'}】,
                          </span>
                        </Tooltip>
                      ) : (
                        <span
                          style={{
                            color: '#1890ff',
                          }}
                        >
                          运单号【
                          {transportOrderNo || '-'}】,
                        </span>
                      )}
                      期望卸货日期【
                      {loadingTime?.split(' ')?.[0] || '-'}】, 装货日期【
                      {unLoadingTime?.split(' ')?.[0] || '-'}】
                    </div>
                    {specialSwitch == 1 ? (
                      <SwapOutlined style={{ fontSize: '20px', color: 'rgb(48, 148, 252)' }} />
                    ) : (
                      <></>
                    )}
                    {emptyMileage ? (
                      <img style={{ width: '16px' }} src={`${IMAGE_PATH}/balloon.png`}></img>
                    ) : (
                      ''
                    )}
                    {classes ? (
                      <div style={{ color: 'rgb(183, 0, 59)' }}>
                        -{classes == '1' ? '早班可装货' : '晚班可装货'}
                      </div>
                    ) : null}
                  </Space>
                </>
              );
            },
          },
          description: {
            search: false,
            render: (_, row) => {
              const {
                carrierName,
                driverName,
                telephone,
                loadingTime,
                unLoadingTime,
                loadingFarmDesc,
                loadingFarm,
                unloadingFarmDesc,
                unloadingFarm,
                transportGoodsList,
                orderType,
                manageCompanyDesc,
                weighingGoods,
                signingGoods,
              } = row;
              const goodsInfo =
                transportGoodsList?.reduce((a: any, b: any) => {
                  if (orderType != 1) {
                    return a + `${b.goodsType}-${b.goodsNumber}头-均重${b.goodsAvgWeight}千克、`;
                  }
                  return a + `${b.goodsType}-${(Number(b.goodsAvgWeight) / 1000).toFixed(2)}吨、`;
                }, '') || '';
              // 饲料进场
              const weighingGoodsInfo =
                weighingGoods?.reduce((a: any, b: any) => {
                  return a + `${b.goodsType}-${(Number(b.goodsAvgWeight) / 1000).toFixed(2)}吨、`;
                }, '') || '';
              // 饲料签收
              const signingGoodsInfo =
                signingGoods?.reduce((a: any, b: any) => {
                  return a + `${b.goodsType}-${(Number(b.goodsAvgWeight) / 1000).toFixed(2)}吨、`;
                }, '') || '';
              // 进场货物
              const goodsTextIn =
                orderType == 1
                  ? weighingGoodsInfo?.slice(0, weighingGoodsInfo.length - 1)
                  : goodsInfo?.slice(0, goodsInfo.length - 1);

              // 签收货物
              const goodsTextOut =
                orderType == 1
                  ? signingGoodsInfo?.slice(0, signingGoodsInfo.length - 1)
                  : goodsInfo?.slice(0, goodsInfo.length - 1);
              return (
                <div>
                  <div className={styles.label}>
                    <div>
                      驾驶员【
                      <span style={{ color: 'rgb(44, 101, 247)' }}>
                        {driverName || '-'}-{telephone || '-'}
                      </span>
                      】，管理公司【
                      {manageCompanyDesc || '-'}】
                    </div>
                    <div>
                      装货场【
                      <span style={{ color: 'rgb(44, 101, 247)' }}>{loadingFarm || '-'}</span>
                      】，进场时间【{loadingTime || '-'}】，货物【
                      {goodsTextIn || '-'}】
                    </div>
                    <div>
                      卸货场【
                      <span style={{ color: 'rgb(44, 101, 247)' }}>
                        {unloadingFarmDesc || unloadingFarm || '-'}
                      </span>
                      】，签收时间【{unLoadingTime || '-'}
                      】，货物【{goodsTextOut || '-'}】
                    </div>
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
                          (row.paymentStatus === null || row.paymentStatus === undefined) &&
                          row.status == '5'
                            ? 'none'
                            : 'flex',
                      }}
                    >
                      <div
                        className={styles.statusCircle}
                        style={{
                          backgroundColor:
                            row.paymentStatus == '2' ? 'rgb(191, 191, 191)' : 'rgb(25, 144, 255)',
                        }}
                      >
                        &nbsp;
                      </div>
                      <span>{showInfoType(row.paymentStatus || '0')}</span>
                    </div>
                    <div
                      className={styles.statusBox}
                      style={{ display: ['4', '5'].includes(row.status) ? 'flex' : 'none' }}
                    >
                      <div
                        className={styles.statusCircle}
                        style={{ backgroundColor: transportStatusColor[row.status] }}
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
                      style={{ backgroundColor: transportStatusColor[row.status], margin: 0 }}
                    >
                      &nbsp;
                    </div>
                    <Select
                      value={row.status}
                      className={styles.select}
                      bordered={false}
                      disabled={hasRole('zcnq')}
                      onChange={(val, option) => {
                        updateStatus(val, option, row);
                      }}
                    >
                      <Option value={row.status}>{row.statusDesc}</Option>
                      <Option value={row.nextOrderType}>{row.nextOrderTypeDesc}</Option>
                    </Select>
                  </div>
                </div>
                {row.paymentStatus == '91' ? (
                  <div className={styles.pinzheng}>
                    <img src={`${IMAGE_PATH}/scpz.png`} />
                  </div>
                ) : (
                  ''
                )}

                <Space>
                  {row.errorFiles ? (
                    <Button
                      key="abnormal"
                      type="primary"
                      onClick={() => {
                        setAbnormalVisible(true);
                        setCurRow(row);
                      }}
                    >
                      查看异常
                    </Button>
                  ) : null}
                  {['1', '2', '3'].includes(row.status) && row.mergeFlag == '1' ? (
                    <Popconfirm
                      title="确认将会撤回加单数据，原数据恢复，是否确认撤回临时加单?"
                      okText="确认"
                      onConfirm={() => cancelMerge(row)}
                    >
                      <Button key="cancel" type="default">
                        撤销加单
                      </Button>
                    </Popconfirm>
                  ) : null}

                  {['1'].includes(row.warnFlag) ? (
                    <Button
                      key="warnDetail"
                      type="default"
                      onClick={() => {
                        setCurRow(row);

                        setWarnDetailVisible(true);
                      }}
                    >
                      告警记录
                    </Button>
                  ) : null}
                  {/* 只有饲料预订单有临时加单 */}
                  {['1', '2', '3'].includes(row.status) &&
                  row.orderType == '1' &&
                  row.preOrderFlag == '1' &&
                  row.mergeFlag != '1' ? (
                    <Button
                      key="add"
                      type="default"
                      onClick={() => {
                        setIsModalOpen(true);
                        setCurRow(row);
                      }}
                    >
                      临时加单
                    </Button>
                  ) : null}
                  <Button
                    key="view"
                    type="primary"
                    onClick={() => {
                      toTransportDetail(row.transportOrderNo);
                    }}
                  >
                    查看运输单
                  </Button>
                </Space>
                <div
                  style={{
                    position: 'absolute',
                    bottom: 10,
                    width: 260,
                    right: 10,
                    fontWeight: 600,
                    textAlign: 'right',
                    paddingRight: 10,
                  }}
                >
                  <span style={{ color: '#D9001B', display: 'inline-block', marginRight: '10px' }}>{row.isAutoCancel == 1 ? '系统已取消': ''}</span>{row.createTime}
                </div>
              </div>,
            ],
            search: false,
            cardActionProps: 'extra',
          },
          zhc: {
            title: '装货场',
            width: 150,
            ellipsis: true,
            align: 'center',
            hideInTable: true,
            dataIndex: 'zhc',
            renderFormItem: () => {
              return (
                <CustomCascader
                  style={{ minWidth: 120, width: '100%' }}
                  options={allLevelLoadingFactory}
                  placeholder="请选择或模糊搜索"
                  addplaceholder="手动录入选项"
                  changeOnSelect
                  newValue={{ label: loadingFarm?.label, value: loadingFarm?.value }}
                  onChange={(value, option) => changeLoadingFarm(option)}
                  isHiddenInput={true}
                />
              );
            },
          },
          unloadingFarm: {
            title: '卸货场',
            width: 150,
            ellipsis: true,
            // valueType: 'select',
            // valueEnum: orderTypeList,
            // fieldProps: {
            //   options: allUnloadingFarm,
            //   showSearch: true,
            //   mode: 'multiple',
            //   maxTagCount: 'responsive',
            // },
            renderFormItem: () => {
              return (
                <Cascader
                  options={hasRole('zcnq') ? realLevelLoadingFactory : allLevelLoadingFactory}
                  onChange={(value, option) => changeUnloadingFarm(option)}
                  placeholder="选择或模糊搜索"
                  showSearch
                  changeOnSelect
                  multiple={false}
                  maxTagCount={1}
                  showCheckedStrategy="SHOW_CHILD"
                />
              );
            },
          },

          carNo: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '车牌号码',
            width: 150,
            ellipsis: true,
          },
          orderType: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '业务类型',
            valueType: 'select',
            valueEnum: orderTypeList,
            initialValue: hasRole('zcnq') ? '1' : '0',
            width: 150,
            ellipsis: true,
            fieldProps: {
              disabled: hasRole('zcnq'),
            },
          },
          loadingTime: {
            title: '装货时间',
            ellipsis: true,
            width: 150,
            valueType: 'dateRange',
            ranges: { ...DATE_RANGE },
          },

          unLoadingTime: {
            title: '卸货时间',
            ellipsis: true,
            width: 150,
            valueType: 'dateRange',
            ranges: { ...DATE_RANGE },
            // initialValue: [moment().format('YYYY-MM') + '-01', moment().format('YYYY-MM-DD')],
          },
          transportOrderNo: {
            title: '订单编号',
            ellipsis: true,
            hideInTable: true,
          },
          dispatcher: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '调度员',
            width: 150,
            ellipsis: true,
          },
          // telephone: {
          //   // 自己扩展的字段，主要用于筛选，不在列表中显示
          //   title: '手机号',
          //   width: 150,
          //   ellipsis: true,
          // },
          createTime: {
            title: '创建时间',
            ellipsis: true,
            width: 150,
            valueType: 'dateRange',
            fieldProps: {
              ranges: { ...DATE_RANGE },
            },
            initialValue: [moment().format('YYYY-MM') + '-01', moment().format('YYYY-MM-DD')],
          },
          carrierName: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '承运商',
            width: 150,
            ellipsis: true,
            search: false,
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
          manageCompanyCodeList: {
            title: '管理公司',
            valueType: 'select',
            fieldProps: {
              mode: 'multiple',
              maxTagCount: 1,
            },
            valueEnum: formatCompanyData(companyList),
          },
          deptNo: {
            title: '订单发起部门',
            width: 150,
            ellipsis: true,
            align: 'center',
            hideInTable: true,
            dataIndex: 'deptNo',
            formItemProps: { label: '大区' },
            valueType: 'select',
            valueEnum: formatDept(deptList),
            fieldProps: {
              mode: 'multiple',
              maxTagCount: 2,
            },
            /* renderFormItem: () => {
              return (
                <div style={{ width: '100%' }}>
                  <OrganizationTreeSelect
                    showSearch={true}
                    onChange={(val: []) => {
                      setDeptNo(val?.[0]?.id);
                    }}
                  />
                </div>
              );
            }, */
          },
          carrierFlag: {
            title: '指派承运商',
            width: 150,
            ellipsis: true,
            align: 'center',
            hideInTable: true,
            key: 'carrierFlag',
            renderFormItem: (item, options, form) => {
              return (
                <>
                  <Radio.Group
                    style={{ width: '31%' }}
                    onChange={(e) => {
                      handleChangeCarrier(e.target.value, 'carrierFlag');
                    }}
                    value={carrierFlagParams.carrierFlag}
                  >
                    <Radio value={0}>否</Radio>
                    <Radio value={1}>是</Radio>
                  </Radio.Group>
                  {carrierFlagParams.carrierFlag ? (
                    <Select
                      labelInValue
                      showSearch
                      style={{ width: '69%' }}
                      onChange={(value) => {
                        handleChangeCarrier(value, 'carrierId');
                      }}
                      filterOption={(input, option) =>
                        (option?.carrierName ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      mode="multiple"
                      fieldNames={{
                        label: 'carrierName',
                        value: 'id',
                      }}
                      placeholder="支持多选"
                      options={carrierList}
                      value={carrierFlagParams.carrierId}
                    />
                  ) : (
                    ''
                  )}
                </>
              );
            },
          },
          signStatus: {
            ellipsis: true,
            align: 'center',
            hideInTable: true,
            dataIndex: 'signStatus',
            formItemProps: { label: '是否签收' },
            valueType: 'select',
            valueEnum: {
              1: { text: '已签收' },
              0: { text: '未签收' },
            },
          },
        }}
        toolbar={{
          className: 'toolbar',
          menu: {
            activeKey: activeStatus,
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
                label: (
                  <Dropdown overlay={statusMenu} placement="bottom" arrow>
                    <span>运输已完成({total['4']})</span>
                  </Dropdown>
                ),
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
              setExportType(key == '0' ? driverStatusList.map((val) => val.value) : [key]);
              setOperationStatus('all');
              refreshData();
            },
          },
        }}
      />
      {/* 合单弹窗 */}
      <TransportMergeModal {...mergeModalProps} />
      {/* 查看异常弹窗 */}
      <Modal
        title="异常情况"
        closable={true}
        width="60%"
        // className={styles.btn}
        destroyOnClose={true}
        centered={true}
        visible={abnormalVisible}
        footer={null}
        onCancel={() => setAbnormalVisible(false)}
      >
        <div>
          <Image.PreviewGroup>
            <Space wrap>
              {curRow?.errorFiles?.split(';')?.map((val: any) => {
                return (
                  <Image
                    key={val}
                    width={300}
                    height={300}
                    src={`${envHost}logistics/fileUploadBase/download?id=${val}`}
                  />
                );
              })}
            </Space>
          </Image.PreviewGroup>
          <Divider />
          <div>{curRow.transportInfo || ''}</div>
        </div>
      </Modal>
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
        onOk={downLoadData}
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
    </GridContent>
  );
}
