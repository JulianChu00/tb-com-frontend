/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-12-28 17:46:27
 * @LastEditTime: 2024-08-12 17:06:42
 */
/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-12-28 17:46:27
 * @LastEditTime: 2023-09-06 17:07:01
 */
import { useState, useEffect } from 'react';
import { Button, message, Table, Select, Input, Popconfirm, Switch, Space, Checkbox } from 'antd';
import { getCarList, getDriverBindInfo, getListByDeptIdAndUserRel } from '@/services/Basic';
import { getConfigKey } from '@/services/Common';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { history } from 'umi';
import { cloneDeep, uniq } from 'lodash';
import OtherDriverModal from './OtherDriverModal';
import { getNewOneToMultiUnloadObj } from '../../utils';
import { hasRole } from '@/utils/utils';
import _ from 'lodash';
interface FeeSwitchparams {
  id?: number;
  specialSwitch?: number | string;
}
export default function CarTable(props: any) {
  const pathName = _.get(history, 'location.pathname', '');
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  const deptId = userInfo.deptId;
  const { detailInfo, updateData, editable, orderStatusObj, focus, updateOrderDetail, specialOrderFlag } = props;
  const { orderVehicle = [], orderInfo } = detailInfo || {};
  const { orderType, carrierFlag, deptNo } = orderInfo;
  const isFeedOrder = orderType == '1'; // 饲料订单

  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const [tableData, setTableData] = useState([]);
  const [driverOptions, setDriverOptions] = useState([]); // 所有司机，下拉
  const [feeSwitchparams, setFeeSwitchparams] = useState<FeeSwitchparams>({});
  const [specialswitchCarrierId, setSpecialswitchCarrierId] = useState(''); // 特殊开关承运商编码
  const [kaiwuCarrierId, setKaiwuCarrierId] = useState(''); // 开物物流有限公司编码
  const [otherDriverVisible, setOtherDriverModal] = useState(false); // 选择其他司机弹窗
  const [currentRow, setCurrentRow] = useState({}); //选择驾驶员时当前行数据
  const [carAttributeOptions, setCarAttributeOptions] = useState([]); // 所有车辆属性，下拉
  const [carTypeOptions, setCarTypeOptions] = useState([]); // 所有车辆类型，下拉
  const [carrierList, setCarrierList] = useState([]); //承运商列表
  // 获取所需字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { car_attribute = [], car_type = [] } = allDicts;
    const new_car_attribute = car_attribute.map((it) => {
      return {
        ...it,
        dictValue: Number(it.dictValue),
      };
    });
    const new_car_type = car_type.map((it) => {
      return {
        ...it,
        dictValue: Number(it.dictValue),
      };
    });
    setCarAttributeOptions(new_car_attribute);
    setCarTypeOptions(new_car_type);
  };

  const actionAble =
    specialOrderFlag == 1 || (editable && (!orderStatusObj.orderStatus || ['1', '4'].includes(orderStatusObj.orderStatus)));

  const getConfigKeys = () => {
    getConfigKey({ configKey: 'special_switch.carrier_id' }).then((res: any) => {
      if (res.code == 200) {
        setSpecialswitchCarrierId(res.msg);
      }
    });
    getConfigKey({ configKey: 'kaiwu.carrier_id' }).then((res: any) => {
      if (res.code == 200) {
        setKaiwuCarrierId(res.msg);
      }
    });
  };

  const getAllCar = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setAllPlateNumber(res.data);
      }
    });
  };
  // 获取司机列表
  const getAllDriver = () => {
    getDriverBindInfo('').then((res: any) => {
      if (res.code == 200) {
        const { data } = res;
        data &&
          data.forEach((item: any) => {
            item['name&phone'] = item.driverName + '-' + item.phone;
          });
        setDriverOptions(data);
        getDriverList(data);
      }
    });
  };
  const getDriverList = (data: any) => {
    orderVehicle.forEach((item: any) => {
      // 获取司机
      const option: any = allPlateNumber?.find((val: any) => val.plateNumber === item.carNo) || {};
      const driverInfo: any =
        data?.filter((val: any) =>
          [option?.driverId, option?.secondDriverId].includes(val.driverId),
        ) || [];
      let arr: any = [],
        telephone: any;
      // if(specialOrderFlag == 1){
      //   item.isEditing = true
      // }
      // 临时写死处理 新乡市恒远物流有限公司的车 司机统一都是郭林鑫
      if (item.carrierId == 336) {
        telephone = '17525961222';
        arr.push({
          cars: [
            {
              carId: item.id,
              orderNum: 1,
              plateNumber: item.carNo,
            },
          ],
          driverId: 2163,
          driverName: '郭林鑫',
          idCard: '410782199601100913',
          'name&phone': `郭林鑫-17525961222`,
          phone: '17525961222',
          isOther: false,
        });
        item.currentCarDriverOptions = [...arr];
      } else if (item.carrierId == 361 && !isFeedOrder) {
        // 临邑鑫昌物流运输有限公司 猪只类型运输 司机统一都是李慧
        telephone = '13625346330';
        arr.push({
          cars: [
            {
              carId: item.id,
              orderNum: 1,
              plateNumber: item.carNo,
            },
          ],
          driverId: 2504,
          driverName: '李慧',
          idCard: '371424199101046349',
          'name&phone': `李慧-13625346330`,
          phone: '13625346330',
          isOther: false,
        });
        item.currentCarDriverOptions = [...arr];
        // 南京得远供应链有限公司浦口分公司
        // 绑定   陶玉18852845592
      } else if (item.carrierId == 384) {
        telephone = '18852845592';
        arr.push({
          cars: [
            {
              carId: item.id,
              orderNum: 1,
              plateNumber: item.carNo,
            },
          ],
          driverId: '2859',
          driverName: '陶玉',
          idCard: '321183199712255320',
          'name&phone': `陶玉-18852845592`,
          phone: '18852845592',
          isOther: false,
        });
        item.currentCarDriverOptions = [...arr];
      } else {
        arr = [...driverInfo];
        telephone = arr.find((val: any) => val.driverId == option.driverId)?.phone;
        item.currentCarDriverOptions = [
          ...arr,
          {
            driverId: 'other',
            'name&phone': '其他司机',
          },
        ];
      }
    });
  };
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
  useEffect(() => {
    getAllCar();
    getAllDriver();
    getConfigKeys();
    getListByDict();
    queryListByDeptIdAndUserRel();
  }, []);
  useEffect(() => {
    if (allPlateNumber?.length && driverOptions?.length) {
      driverOptions?.forEach((item: any) => {
        item['name&phone'] = item.driverName + '-' + item.phone;
      });
      getDriverList(driverOptions);
    }
    if (['1', '2', '3'].includes(String(orderInfo?.dispatchType))) {
      const data: any = [];
      for (let i = 0; i < orderVehicle.length; i++) {
        const ele = orderVehicle[i];
        const sameArr = orderVehicle.filter((val: any) => val.carNo === ele.carNo);
        if (data.findIndex((val: any) => val.carNo === ele.carNo) > -1) {
          continue;
        } else {
          data.push({
            ...ele,
            transportOrderNo: uniq(sameArr.map((val: any) => val.transportOrderNo))?.toString(),
          });
        }
      }
      setTableData(data);
    } else {
      setTableData(orderVehicle);
    }
  }, [orderVehicle, orderInfo, driverOptions, allPlateNumber]);
  useEffect(() => {
    if (focus == 'driverAndCarNo') addRow();
  }, [focus]);
  // 标记开关切换
  const billingSwitch = () => {
    const index = tableData.findIndex((val: any) => val.id == feeSwitchparams.id);
    const newTableData = cloneDeep(tableData);
    newTableData[index].specialSwitch = feeSwitchparams.specialSwitch;
    setTableData(newTableData);
    updateData(newTableData, 'orderVehicle');
  };
  // 是否开启一车多卸
  const handleCheck = (checked: boolean) => {
    const isOneToMultiUnload = checked;
    const { orderNode, orderInfo } = detailInfo;
    // 找出卸货点有几个
    const unloadingFarmLength = orderNode.filter((it) => it.nodeType == '2').length;
    const basicMsg = getNewOneToMultiUnloadObj(orderInfo);
    const basicMsgArr = new Array(unloadingFarmLength).fill(basicMsg);
    const new_basicMsgArr = basicMsgArr.map((it, index) => {
      return {
        ...it,
        id: `${it.id}${index}`,
      };
    });
    updateOrderDetail({
      isOneToMultiUnload,
      oneToMultiUnloadList: checked ? new_basicMsgArr : [],
      orderInfo: {
        ...orderInfo,
        dispatchType: checked ? 3 : orderInfo.dispatchType, //开启一车多卸 dispatchType是3
      },
    });
  };
  // 更新行-通用方法
  const handleUpdateRow = (row: any, key: any, value: any) => {
    const newData = { ...row };
    const copyTable = [...tableData];
    newData[key] = value;
    let index: number = 0;
    for (let i = 0; i < tableData.length; i++) {
      if (row.id === tableData[i].id) {
        index = i;
        break;
      }
    }
    copyTable.splice(index, 1, newData);
    setTableData(copyTable);
    updateData(copyTable, 'orderVehicle');
  };
  // 单行数据批量修改
  const batchUpdateRow = (row: any, keyVals: any) => {
    const newData = { ...row };
    const copyTable = [...tableData];
    for (let keyVal of keyVals) {
      for (let key in keyVal) {
        newData[key] = keyVal[key];
      }
    }
    let index: number = 0;
    for (let i = 0; i < tableData.length; i++) {
      if (row.id === tableData[i].id) {
        index = i;
        break;
      }
    }
    copyTable.splice(index, 1, newData);
    setTableData(copyTable);
    updateData(copyTable, 'orderVehicle');
  };
  // 修改车辆属性
  const changeCarAttributeCode = (row: any, option: any) => {
    // 同步数据
    const keyVals = [
      { carAttributeCode: option.dictValue },
      { carAttributeDesc: option.dictLabel },
    ];
    batchUpdateRow(row, keyVals);
  };
  // 选择车牌
  const changePlateNumber = (row: any, value: any, option: any) => {
    if (tableData.some((val) => val.carNo == value)) {
      message.error('该车已被选择，请确认！');
      return;
    }
    // 获取司机
    const driverInfo: any =
      driverOptions?.filter((val: any) =>
        [option?.driverId, option?.secondDriverId].includes(val.driverId),
      ) || [];
    let arr: any = [],
      telephone: any;
    // 临时写死处理 新乡市恒远物流有限公司的车 司机统一都是郭林鑫
    if (option.carrierId == 336) {
      telephone = '17525961222';
      arr.push({
        cars: [
          {
            carId: option.id,
            orderNum: 1,
            plateNumber: option.plateNumber,
          },
        ],
        driverId: 2163,
        driverName: '郭林鑫',
        idCard: '410782199601100913',
        'name&phone': `郭林鑫-17525961222`,
        phone: '17525961222',
        isOther: false,
      });
    } else if (option.carrierId == 361 && !isFeedOrder) {
      // 临邑鑫昌物流运输有限公司 猪只类型运输 司机统一都是李慧
      telephone = '13625346330';
      arr.push({
        cars: [
          {
            carId: option.id,
            orderNum: 1,
            plateNumber: option.carNo,
          },
        ],
        driverId: 2504,
        driverName: '李慧',
        idCard: '371424199101046349',
        'name&phone': `李慧-13625346330`,
        phone: '13625346330',
        isOther: false,
      });
    } else if (option.carrierId == 384) {
      // 南京得远供应链有限公司浦口分公司
      // 绑定   陶玉18852845592
      telephone = '18852845592';
      arr.push({
        cars: [
          {
            carId: option.id,
            orderNum: 1,
            plateNumber: option.carNo,
          },
        ],
        driverId: 2859,
        driverName: '陶玉',
        idCard: '321183199712255320',
        'name&phone': `陶玉-18852845592`,
        phone: '18852845592',
        isOther: false,
      });
    } else {
      arr = [...driverInfo];
      telephone = arr.find((val: any) => val.driverId == option.driverId)?.phone;
      arr.push({
        driverId: 'other',
        'name&phone': '其他司机',
      });
    }
    // 同步数据
    const keyVals = [
      { carNo: option.plateNumber },
      { carrierId: option.carrierId },
      { carTypeCode: option.carTypeCode },
      { carTypeDesc: option.carTypeDesc },
      { carrierName: option.carrierName },
      { manageCompanyCode: option.manageCompanyCode },
      { manageCompanyDesc: option.manageCompanyDesc },
      {
        driverId:
          option.carrierId == 336
            ? 2163
            : option.carrierId == 361
            ? 2504
            : option.carrierId == 384
            ? 2859
            : option.driverId,
      },
      {
        driverName:
          option.carrierId == 336
            ? '郭林鑫'
            : option.carrierId == 361
            ? '李慧'
            : option.carrierId == 384
            ? '陶玉'
            : option.driverName,
      },
      { telephone },
      { carAttributeCode: option.carAttributeCode },
      { carAttributeDesc: option.carAttributeDesc },
      { carSubAttributeCode: option.carSubAttributeCode },
      { carSubAttributeDesc: option.carSubAttributeDesc },
      { currentCarDriverOptions: arr },
    ];
    // 判断是否打开开关
    let specialSwitch = 0;
    if (option.carrierId == kaiwuCarrierId && option.manageCompanyCode == specialswitchCarrierId) {
      specialSwitch = 1;
    }
    keyVals.push({
      specialSwitch,
    });
    batchUpdateRow(row, keyVals);
  };
  // 新增一行
  const addRow = () => {
    const newLine = {
      id: Date.now(),
      type: 'add',
      isEditing: true,
      carNo: null,
      carrierId: null,
      carrierName: null,
      driverId: null,
      driverName: null,
      remark: null,
      telephone: null,
      transportOrderNo: null,
      specialSwitch: null,
    };
    const copy = [...tableData];
    copy.push(newLine);
    setTableData(copy);
    updateData(copy, 'orderVehicle');
  };
  // 编辑行
  const editRow = (row: any, status: boolean = true) => {
    handleUpdateRow(row, 'isEditing', status);
  };
  // 保存行
  const saveRow = (row: any) => {
    if (!row.carNo) {
      message.warning('车牌号不能为空！');
      return;
    }
    delete row.type;
    handleUpdateRow(row, 'isEditing', false);
  };
  // 删除行
  const deleteRow = (id: any) => {
    const copy = [...tableData];
    const index = copy.findIndex((item) => {
      return item.id === id;
    });
    copy.splice(index, 1);
    setTableData(copy);
    updateData(copy, 'orderVehicle');

    return;
  };
  // 取消行编辑
  const cancelRow = (row: any) => {
    if (row.type == 'add') {
      if (tableData.length <= 1) return;
      deleteRow(row.id);
    } else {
      editRow(row, false);
    }
  };
  // 切换司机
  const changeDriver = (row: any, [value, option]) => {
    setCurrentRow(row);
    if (value === 'other') {
      setOtherDriverModal(true);
      return;
    }

    const keyVals = [
      { driverId: option.driverId },
      { driverName: option.driverName },
      { telephone: option.phone },
    ];
    batchUpdateRow(row, keyVals);
  };
  // 选择其他司机后更新
  const updateDriver = (option: any) => {
    const newTableData = tableData.map((it) => {
      if (it.id === currentRow.id) {
        // 判断是否有其他司机
        const new_currentCarDriverOptions = it.currentCarDriverOptions.filter(
          (item: any) => !item.isOther,
        );
        return {
          ...it,
          driverId: option.driverId,
          driverName: option.name,
          telephone: option.phone,
          currentCarDriverOptions: [
            ...new_currentCarDriverOptions,
            {
              driverId: option.driverId,
              driverName: option.name,
              idCard: option.idCard,
              'name&phone': `${option.name}-${option.phone}`,
              phone: option.phone,
              isOther: true,
            },
          ],
        };
      } else {
        return {
          ...it,
        };
      }
    });
    setTableData(newTableData);
    updateData(newTableData, 'orderVehicle');
  };
  // 指派承运商
  const handleAssign = (e: any) => {
    const newOrderInfo = {
      ...orderInfo,
      carrierFlag: e.target.checked ? 1 : 0,
      carrierId: e.target.checked ? orderInfo.carrierId : '',
      carrierName: e.target.checked ? orderInfo.carrierName : '',
    };
    updateData(newOrderInfo, 'orderInfo');
  };
  const handleChangeCarrier = (val: any) => {
    const newOrderInfo = {
      ...orderInfo,
      carrierId: val.value,
      carrierName: val.label,
    };
    updateData(newOrderInfo, 'orderInfo');
  };
  const dataColumns = [
    {
      title: '车牌号',
      dataIndex: 'carNo',
      key: 'carNo',
      width: 150,
      fixed: 'left',
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Select
            showSearch
            value={text}
            id="driverAndCarNo"
            placeholder="请选择"
            options={allPlateNumber}
            fieldNames={{ label: 'plateNumber', value: 'plateNumber' }}
            onChange={(value, option) => changePlateNumber(record, value, option)}
            style={{ width: '100%' }}
            filterOption={(input, option) =>
              (option?.plateNumber ?? '').toLowerCase().includes(input.toLowerCase())
            }
            status={!record.carNo ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '承运商',
      dataIndex: 'carrierName',
      key: 'carrierName',
      align: 'center',
      width: 180,
    },
    {
      title: '管理公司',
      dataIndex: 'manageCompanyDesc',
      key: 'manageCompanyDesc',
      align: 'center',
      width: 180,
    },
    {
      title: '驾驶员 - 联系方式',
      dataIndex: 'driverName',
      key: 'driverName',
      align: 'center',
      width: 210,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>
            {text}-{record.telephone}
          </span>
        ) : (
          <Select
            showSearch
            style={{ width: 180 }}
            placeholder="请选择"
            options={record.currentCarDriverOptions}
            fieldNames={{ label: 'name&phone', value: 'driverId' }}
            value={record.driverId ? Number(record.driverId) : null}
            onChange={(...arg) => changeDriver(record, arg)}
            filterOption={(input, option) => {
              return option?.['name&phone'].toLowerCase().includes(input.toLowerCase());
            }}
          />
        );
      },
    },
    {
      title: '车辆用途',
      dataIndex: 'carSubAttributeDesc',
      key: 'carSubAttributeDesc',
      align: 'center',
      width: 120,
    },
    {
      title: '车辆类型',
      dataIndex: 'carTypeCode',
      key: 'carTypeCode',
      align: 'center',
      ellipsis: true,
      width: 200,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{record.carTypeDesc}</span>
        ) : (
          <Select
            value={text}
            style={{ width: 150 }}
            placeholder="请选择"
            options={carTypeOptions}
            fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
            onChange={(e) => handleUpdateRow(record, 'carTypeCode', e)}
          />
        );
      },
    },
    {
      title: '车辆属性',
      dataIndex: 'carAttributeCode',
      key: 'carAttributeCode',
      align: 'center',
      ellipsis: true,
      width: 200,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{record.carAttributeDesc}</span>
        ) : (
          <Select
            value={text}
            style={{ width: 150 }}
            placeholder="请选择"
            options={carAttributeOptions}
            fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
            onChange={(e, option) => changeCarAttributeCode(record, option)}
          />
        );
      },
    },
    {
      title: '运输单',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      editable: false,
      align: 'center',
      width: 200,
      render: (text: any) => {
        return (
          <>
            {specialOrderFlag == 1 ? '' : (text?.split(',')?.map((val, idx) => (
              <div key={idx}>
                <a
                  style={{ textDecoration: 'underline' }}
                  target={hasRole('zcnq') ? '_blank' : '_self'}
                  rel="noreferrer"
                  href={`${location.origin}/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${val}&from=transportOrder`}
                >
                  {val}
                </a>
                <br />
              </div>
            )) || '')}
          </>
        );
      },
    },
    /* {
      title: '车辆类型',
      dataIndex: 'carTypeDesc',
      key: 'carTypeDesc',
      align: 'center',
    }, */
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      align: 'center',
      ellipsis: true,
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Input
            defaultValue={text}
            placeholder="请输入"
            onChange={(e) => handleUpdateRow(record, 'remark', e.target?.value)}
          />
        );
      },
    },
    // {
    //   title: '标记开关',
    //   dataIndex: 'specialSwitch',
    //   key: 'specialSwitch',
    //   align: 'center',
    //   ellipsis: true,
    //   width: 120,
    //   render: (text: any, record: any) => {
    //     const isOpen = record.specialSwitch == 1;
    //     const desc = isOpen
    //       ? '确定关闭标记开关吗?'
    //       : '点击开启，即表示该车辆属于开物公司车辆给邦尼公司执行运输任务,确认开启吗?';
    //     return (
    //       <Popconfirm
    //         placement="bottomRight"
    //         title={desc}
    //         disabled={!actionAble}
    //         onConfirm={() => {
    //           billingSwitch();
    //         }}
    //         okText="确定"
    //         cancelText="取消"
    //       >
    //         <Switch
    //           checkedChildren="开启"
    //           unCheckedChildren="关闭"
    //           disabled={!actionAble}
    //           checked={record.specialSwitch == 1}
    //           onClick={(checked) => {
    //             setFeeSwitchparams({
    //               specialSwitch: checked ? 1 : 0,
    //               id: record.id,
    //             });
    //           }}
    //         />
    //       </Popconfirm>
    //     );
    //   },
    // },
  ];
  const actionColumn = [
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 120,
      fixed: 'right',
      align: 'center',
      render: (text: string, record: any) => {
        return (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            {record.isEditing ? (
              <Space size={0}>
                <Button type="link" size="small" onClick={() => saveRow(record)}>
                  保存
                </Button>
                <Button type="link" size="small" onClick={() => cancelRow(record)}>
                  取消
                </Button>
              </Space>
            ) : (
              <>
                <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
                {tableData.length > 1 && editable && (
                  <Popconfirm
                    title="删除此行?"
                    onConfirm={() => deleteRow(record.id)}
                    okText="确定"
                    cancelText="取消"
                  >
                    <DeleteOutlined style={{ marginLeft: '20px', cursor: 'pointer' }} />
                  </Popconfirm>
                )}
              </>
            )}
          </div>
        );
      },
    },
  ];
  const columns = actionAble ? [...dataColumns, ...actionColumn] : dataColumns;

  // 选择其他司机弹窗
  const otherDriverModalProps = {
    otherDriverVisible,
    setOtherDriverModal,
    updateDriver,
  };
  return (
    <div>
      {otherDriverVisible ? <OtherDriverModal {...otherDriverModalProps} /> : ''}
      <Space>
        {/* 修改订单页面 待处理、已取消的 支持指派承运商 */}
        {['/logistics/order/dispatch', '/logistics/order/dispatchFeed'].includes(pathName) ? (
          <Checkbox
            onChange={handleAssign}
            checked={carrierFlag ? true : false}
            disabled={(['1', '4'].includes(orderStatusObj.orderStatus) ? false : true) && specialOrderFlag != 1}
          >
            指派承运商调度
          </Checkbox>
        ) : (
          ''
        )}

        {carrierFlag ? (
          <Select
            disabled={['1', '4'].includes(orderStatusObj.orderStatus) ? false : true}
            labelInValue
            showSearch
            style={{ width: 200 }}
            onChange={handleChangeCarrier}
            filterOption={(input, option) =>
              (option?.carrierName ?? '').toLowerCase().includes(input.toLowerCase())
            }
            fieldNames={{
              label: 'carrierName',
              value: 'id',
            }}
            options={carrierList}
            value={orderInfo.carrierId}
          />
        ) : (
          ''
        )}
        {carrierFlag ? (
          <span style={{ color: 'red' }}>*提示：搜索不到承运商，请确认是否配置对应人员</span>
        ) : (
          ''
        )}
      </Space>
      {actionAble ? (
        <Space>
          {carrierFlag ? (
            ''
          ) : (
            <Button type="primary" onClick={addRow}>
              新增一行
            </Button>
          )}

          {isFeedOrder && !carrierFlag ? (
            <>
              <Switch checked={detailInfo?.isOneToMultiUnload} onChange={handleCheck} />
              <span style={{ color: 'red' }}>
                *开启则此次按照一车多卸场景处理，生成多个运输单并单独结算
              </span>
            </>
          ) : (
            ''
          )}
        </Space>
      ) : null}
      {/* 指派承运商并且待处理、已取消的不需要填信息 */}
      {carrierFlag && ['1', '4'].includes(orderStatusObj.orderStatus) ? (
        ''
      ) : (
        <Table
          style={{ marginTop: 10 }}
          columns={columns}
          bordered
          rowKey="id"
          dataSource={tableData}
          pagination={false}
          scroll={{ x: 1200 }}
        />
      )}
    </div>
  );
}
