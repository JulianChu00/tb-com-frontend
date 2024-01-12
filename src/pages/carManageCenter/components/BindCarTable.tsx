/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-12-28 17:46:27
 * @LastEditTime: 2023-05-12 09:36:18
 */
import { useState, useEffect } from 'react';
import { Table, Select, Input, Popconfirm, Switch } from 'antd';
import { getCarList, getDriverBindInfo } from '@/services/Basic';
import { getConfigKey } from '@/services/Common';
import { cloneDeep, uniqBy } from 'lodash';
import OtherDriverModal from '@/pages/logistics/orderListManage/components/dispatch/OtherDriverModal';

interface FeeSwitchparams {
  onChange?: (v: any) => void;
  defaultCar?: any;
  dateSource?: any;
  disabled?: boolean;
}
export default function CarTable({ onChange, defaultCar, dateSource, disabled }: any) {
  // const { orderVehicle = [] } = detailInfo || {};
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
        const newData: any[] = [];
        res.data?.forEach((val) => {
          if (val.carAttributeCode == 2) {
            newData.push({
              ...val,
              carNo: val.plateNumber,
            });
          }
        });
        setAllPlateNumber(newData);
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
        // getDriverList(data);
      }
    });
  };
  const getDriverList = (data: any, table) => {
    table.forEach((item: any) => {
      // 获取司机
      let firstDriver: any, secondDriver: any;
      for (let i = 0; i < data.length; i++) {
        if (item.driverId == data[i].driverId) {
          firstDriver = data[i];
        }

        if (item.secondDriverId == data[i].driverId) {
          secondDriver = data[i];
        }
      }
      let arr: any = [],
        telephone: any;
      if (firstDriver) {
        arr = [firstDriver];
        telephone = firstDriver.phone;
      }
      if (secondDriver) arr.push(secondDriver);
      item.currentCarDriverOptions = [
        ...arr,
        {
          driverId: 'other',
          'name&phone': '其他司机',
        },
      ];
    });
    setTableData(table);
  };
  useEffect(() => {
    getAllCar();
    getAllDriver();
    getConfigKeys();
    getListByDict();
    addRow(defaultCar);
  }, []);
  useEffect(() => {
    if (dateSource) {
      const table = uniqBy(dateSource, 'carNo').map((val) => {
        return { ...val, isEditing: true };
      });
      getDriverList(driverOptions, table);
    }
  }, [dateSource, driverOptions]);

  // 标记开关切换
  const billingSwitch = () => {
    const index = tableData.findIndex((val: any) => val.id == feeSwitchparams.id);
    const newTableData = cloneDeep(tableData);
    newTableData[index].specialSwitch = feeSwitchparams.specialSwitch;
    setTableData(newTableData);
    onChange(newTableData);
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
    onChange(copyTable);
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
    onChange(copyTable);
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
    // 获取司机
    let firstDriver: any, secondDriver: any;
    for (let i = 0; i < driverOptions.length; i++) {
      if (option.driverId === driverOptions[i].driverId) {
        firstDriver = driverOptions[i];
      }
      if (option.secondDriverId === driverOptions[i].driverId) {
        secondDriver = driverOptions[i];
      }
    }
    let arr: any = [],
      telephone: any;
    if (firstDriver) {
      arr = [firstDriver];
      telephone = firstDriver.phone;
    }
    if (secondDriver) arr.push(secondDriver);

    arr.push({
      driverId: 'other',
      'name&phone': '其他司机',
    });
    // 同步数据
    const keyVals = [
      { carId: option.id },
      { carNo: option.carNo },
      { grossWeight: option.grossWeight },
      { carrierId: option.carrierId },
      { carTypeCode: option.carTypeCode },
      { carTypeDesc: option.carTypeDesc },
      { carrierName: option.carrierName },
      { manageCompanyCode: option.manageCompanyCode },
      { manageCompanyDesc: option.manageCompanyDesc },
      { driverId: option.driverId },
      { driverName: option.driverName },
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
  const addRow = (carInfo: any) => {
    if (dateSource) return;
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
    const copy: any = [...tableData];
    if (carInfo?.length) {
      copy.push({ ...carInfo?.[0], isEditing: true });
    } else {
      copy.push(newLine);
    }
    setTableData(copy);
    onChange(copy);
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
    onChange(newTableData);
  };
  const dataColumns = [
    {
      title: '车牌号',
      dataIndex: 'carNo',
      key: 'carNo',
      width: 120,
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
            disabled={disabled}
            options={defaultCar || allPlateNumber}
            fieldNames={{ label: 'carNo', value: 'carNo' }}
            onChange={(value, option) => changePlateNumber(record, value, option)}
            style={{ width: '100%' }}
            filterOption={(input, option) =>
              (option?.carNo ?? '').toLowerCase().includes(input.toLowerCase())
            }
            status={!record.carNo ? 'error' : ''}
          />
        );
      },
    },
    // {
    //   title: '承运商',
    //   dataIndex: 'carrierName',
    //   key: 'carrierName',
    //   align: 'left',
    //   width: 180,
    // },
    {
      title: '管理公司',
      dataIndex: 'manageCompanyDesc',
      key: 'manageCompanyDesc',
      align: 'left',
      width: 160,
    },
    {
      title: '驾驶员 - 联系方式',
      dataIndex: 'driverName',
      key: 'driverName',
      align: 'left',
      width: 160,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>
            {text}-{record.telephone}
          </span>
        ) : (
          <Select
            showSearch
            style={{ width: '100%' }}
            placeholder="请选择"
            disabled={true}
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
      align: 'left',
      width: 100,
    },
    // {
    //   title: '车辆类型',
    //   dataIndex: 'carTypeCode',
    //   key: 'carTypeCode',
    //   align: 'left',
    //   ellipsis: true,
    //   width: 200,
    //   render: (text: any, record: any) => {
    //     return !record.isEditing ? (
    //       <span>{record.carTypeDesc}</span>
    //     ) : (
    //       <Select
    //         value={text}
    //         style={{ width: 150 }}
    //         placeholder="请选择"
    //         options={carTypeOptions}
    //         fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
    //         onChange={(e) => handleUpdateRow(record, 'carTypeCode', e)}
    //       />
    //     );
    //   },
    // },
    {
      title: '车辆属性',
      dataIndex: 'carAttributeCode',
      key: 'carAttributeCode',
      align: 'left',
      ellipsis: true,
      width: 150,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{record.carAttributeDesc}</span>
        ) : (
          <Select
            value={text}
            style={{ width: '100%' }}
            placeholder="请选择"
            disabled={true}
            options={carAttributeOptions}
            fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
            onChange={(e, option) => changeCarAttributeCode(record, option)}
          />
        );
      },
    },
    // {
    //   title: '备注说明',
    //   dataIndex: 'remark',
    //   key: 'remark',
    //   align: 'left',
    //   ellipsis: true,
    //   width: 120,
    //   render: (text: any, record: any) => {
    //     return !record.isEditing ? (
    //       <span>{text}</span>
    //     ) : (
    //       <Input
    //         defaultValue={text}
    //         placeholder="请输入"
    //         allowClear={true}
    //         onChange={(e) => handleUpdateRow(record, 'remark', e.target?.value)}
    //       />
    //     );
    //   },
    // },
    // {
    //   title: '标记开关',
    //   dataIndex: 'specialSwitch',
    //   key: 'specialSwitch',
    //   align: 'left',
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
    //         disabled={false}
    //         onConfirm={() => {
    //           billingSwitch();
    //         }}
    //         okText="确定"
    //         cancelText="取消"
    //       >
    //         <Switch
    //           checkedChildren="开启"
    //           unCheckedChildren="关闭"
    //           disabled={false}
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
  // 选择其他司机弹窗
  const otherDriverModalProps = {
    otherDriverVisible,
    setOtherDriverModal,
    updateDriver,
  };
  return (
    <div>
      {otherDriverVisible ? <OtherDriverModal {...otherDriverModalProps} /> : ''}
      <Table columns={dataColumns} bordered rowKey="id" dataSource={tableData} pagination={false} />
    </div>
  );
}
