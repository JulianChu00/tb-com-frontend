import styles from './../carStyle.less';
import {
  Button,
  Form,
  Input,
  Select,
  Row,
  Col,
  DatePicker,
  Spin,
  // Upload,
  message,
  Modal,
  InputNumber,
} from 'antd';
import { ExclamationCircleFilled } from '@ant-design/icons';
import React, { useState, useRef, useEffect } from 'react';
// import { InboxOutlined } from '@ant-design/icons';
// import type { UploadProps } from 'antd';
import moment from 'moment';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import type { RcFile, UploadProps } from 'antd/es/upload/interface';
import {
  // uploadLogisticsFile,
  addCar,
  editCar,
  getCarDetail,
  getDriverBindInfo,
  getCompany,
  checkCarExists,
  getCarrierById,
} from '@/services/Basic';
import { getModelFile } from '@/services/Logistics';
import { history, useModel } from 'umi'; // 路由跳转
import UploadFile from '@/components/Upload/UploadFile';
import { getDictDataList } from '@/services/Common';

const { RangePicker } = DatePicker;
// const { Dragger } = Upload;
const { TextArea } = Input;
const { confirm } = Modal;
const { Option } = Select;
const App: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user; // 当前角色信息

  const [form] = Form.useForm();
  const [imgPath, setImgPath] = useState(''); //图片预览地址
  const [operateType, setOperateType] = useState('新增');
  const [carId, setCarId] = useState(''); // 待修改的车辆信息的id
  const [allCarrier, setAllCarrier] = useState([]); // 所有承运商，下拉
  const [currentCarrier, setCurrentCarrier] = useState({}); // 当前选择承运商
  // const [currentCarrierId, setCurrentCarrierId] = useState({}); // 当前选择承运商
  const [allManageCompany, setAllManageCompany] = useState([]); // 所有管理公司，下拉
  const [currentManageCompany, setCurrentManageCompany] = useState({}); // 当前选择管理公司
  const [currentCarAttribute, setCurrentCarAttribute] = useState({}); // 当前选择车辆属性
  const [carAttributeOptions, setCarAttributeOptions] = useState([]); // 所有车辆属性，下拉
  const [currentCarSubAttribute, setCurrentCarSubAttribute] = useState({}); // 当前选择车辆属性
  const [carSubAttributeOptions, setCarSubAttributeOptions] = useState([]); // 所有车辆属性，下拉
  const [currentCarState, setCurrentCarState] = useState({}); // 当前选择车辆状态
  const [carStateOptions, setCarStateOptions] = useState([]); // 所有车辆状态，下拉
  const [currentOrderType, setCurrentOrderType] = useState({}); // 当前选择货运类型
  const [orderTypeOptions, setOrderTypeOptions] = useState([]); // 所有货运类型，下拉
  const [currentDriver, setCurrentDriver] = useState({}); // 当前第一司机
  const [currentSecondDriver, setCurrentSecondDriver] = useState({}); // 当前第二司机
  const [driverOptions, setDriverOptions] = useState([]); // 所有司机，下拉
  const [currentCarType, setCurrentCarType] = useState({}); // 当前车辆类型
  const [carTypeOptions, setCarTypeOptions] = useState([]); // 所有车辆类型，下拉
  const [currentPlateColor, setCurrentPlateColor] = useState({}); // 当前车牌颜色
  const [plateColorOptions, setPlateColorOptions] = useState([]); // 所有车牌颜色，下拉
  const [currentCarBrand, setCurrentCarBrand] = useState({}); // 当前车辆品牌
  const [carBrandOptions, setCarBrandOptions] = useState([]); // 所有车辆品牌，下拉
  const [currentFuelType, setCurrentFuelType] = useState({}); // 当前燃油种类
  const [fuelTypeOptions, setFuelTypeOptions] = useState([]); // 所有燃油种类，下拉
  const [vehicleTypeOptions, setVehicleTypeOptions] = useState([]); // 车型数据
  const [currentVehicleType, setCurrentVehicleType] = useState({}); // 当前车型数据
  const [contractTime, setContractTime] = useState([]); // 合同有效期
  const [trunkRoutePolicy, setTrunkRoutePolicy] = useState([]); //导航偏好设置选项
  const [currentTrunkRoutePolicy, setCurrentTrunkRoutePolicy] = useState([]); //导航偏好设置
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { id } = history.location.query;
    setCarId(id);
    setOperateType(id ? '编辑' : '新增');
    if (id) {
      getCarInfo(id);
    } else {
      form.setFieldsValue({ carStateCode: '1' });
    }
    // 获取字典数据
    getListByDict();
    getAllCarrier();
    getAllDriver();
    queryModelFile();
    getTrunkRoutePolicy();
  }, []);
  // 获取货车导航策略
  const getTrunkRoutePolicy = () => {
    getDictDataList({ dictType: 'trunk_route_policy' }).then((res: any) => {
      if (res.code === 200) {
        setTrunkRoutePolicy(res.rows);
      } else {
        setTrunkRoutePolicy([]);
      }
    });
  };

  // （编辑时候）获取车辆详情
  const getCarInfo = (id: any) => {
    getCarDetail(id).then((res: any) => {
      if (res.code == 200) {
        const {
          carrierId,
          carrierName,
          manageCompanyCode,
          manageCompanyDesc,
          carAttributeCode,
          carSubAttributeCode,
          carStateCode,
          orderType,
          driverId,
          driverName,
          secondDriverId,
          secondDriverName,
          phoneNumber,
          carTypeCode,
          plateNumber,
          contractStartTime,
          contractEndTime,
          tareWeight,
          fuel,
          grossWeight,
          licensePlateColorCode,
          carBrandCode,
          frameNumber,
          fuelTypeCode,
          carDimensions,
          carPictureFile,
          insuranceAmount,
          productionDate,
          registerDate,
          validityDrivingLicense,
          licenseNo,
          remark,
          vehicleType,
          trunkRoutePolicy,
          trailer,
          fuelVolume,
        } = res.data;
        carrierName && setCurrentCarrier({ company: carrierName });
        manageCompanyDesc && setCurrentManageCompany({ company: manageCompanyDesc });
        driverId && setCurrentDriver({ driverId, driverName });
        secondDriverId &&
          setCurrentSecondDriver({ driverId: secondDriverId, driverName: secondDriverName });
        if (contractStartTime && contractEndTime) {
          setContractTime([
            moment(contractStartTime, 'YYYY-MM-DD'),
            moment(contractEndTime, 'YYYY-MM-DD'),
          ]);
        }
        const _orderType = typeof orderType === 'string' ? orderType.split(',') : orderType;
        form.setFieldsValue({
          carrierId,
          manageCompanyCode: manageCompanyCode,
          carAttributeCode: carAttributeCode && `${carAttributeCode}`,
          carSubAttributeCode: carSubAttributeCode && `${carSubAttributeCode}`,
          carStateCode: carStateCode && `${carStateCode}`,
          orderType: _orderType,
          driverId,
          secondDriverId,
          phoneNumber,
          carTypeCode: carTypeCode && `${carTypeCode}`,
          plateNumber,
          contractTime: [
            contractStartTime ? moment(contractStartTime, 'YYYY-MM-DD') : '',
            contractEndTime ? moment(contractEndTime, 'YYYY-MM-DD') : '',
          ],
          tareWeight,
          fuel,
          grossWeight,
          licensePlateColorCode: licensePlateColorCode && `${licensePlateColorCode}`,
          carBrandCode: carBrandCode && `${carBrandCode}`,
          frameNumber,
          fuelTypeCode: fuelTypeCode && `${fuelTypeCode}`,
          carDimensions,
          carPictureFile,
          insuranceAmount,
          productionDate: productionDate && moment(productionDate, 'YYYY-MM-DD'),
          registerDate: registerDate && moment(registerDate, 'YYYY-MM-DD'),
          validityDrivingLicense:
            validityDrivingLicense && moment(validityDrivingLicense, 'YYYY-MM-DD'),
          licenseNo,
          remark,
          vehicleType: vehicleType && `${vehicleType}`,
          trunkRoutePolicy: trunkRoutePolicy && `${trunkRoutePolicy}`,
          trailer,
          fuelVolume,
        });
      }
    });
  };
  // 获取ip地址
  const queryModelFile = () => {
    getModelFile({ configKey: 'sys.app.url' }).then((res: any) => {
      if (res.code === 200) {
        setImgPath(res.msg);
      }
    });
  };
  // 获取承运商
  const getAllCarrier = () => {
    getCompany().then((res: any) => {
      // const list: any = [{ company: '全部', companyId: '0' }].concat(res);
      setAllCarrier(res);
    });
  };

  // 获取司机列表
  const getAllDriver = () => {
    getDriverBindInfo('').then((res: any) => {
      if (res.code == 200) {
        const { data } = res;
        data &&
          data.forEach((item: any) => {
            item['name&idCard'] = item.driverName + ' ' + item.idCard;
            item['name&phone'] = item.driverName + ' ' + item.phone;
          });
        setDriverOptions(data);
      }
    });
  };
  // 校验车牌号是否可录入，0不存在则可录入，返回true
  const checkPlateNumber = (plateNumber: string) => {
    let result = true;
    checkCarExists({ plateNumber }).then((res: any) => {
      if (res.code == 200) {
        result = Boolean(res.data);
        // 0：不存在 1：已存在
        /* if(result){          
          message.error('车牌号已存在，请修改车牌号后再提交');
        } */
      }
    });
    return result;
  };
  // 获取所需字典
  function getListByDict() {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const {
      car_state = [],
      car_attribute = [],
      car_sub_attribute = [],
      car_type = [],
      mange_company = [],
      license_plate_color = [],
      fuel_type = [],
      vehicle_type = [],
      car_brand = [],
      order_type = [],
    } = allDicts;
    setCarStateOptions(car_state);
    setCarAttributeOptions(car_attribute);
    setCarSubAttributeOptions(car_sub_attribute);
    setCarTypeOptions(car_type);
    setAllManageCompany(mange_company);
    setOrderTypeOptions(order_type);
    setPlateColorOptions(license_plate_color);
    setCarBrandOptions(car_brand);
    setFuelTypeOptions(fuel_type);
    setVehicleTypeOptions(vehicle_type);
  }
  const changeRange = (v1, v2) => {
    setContractTime(v2);
  };
  const showConfirm = (values: any) => {
    confirm({
      title: '确认提交审核吗?',
      icon: <ExclamationCircleOutlined />,
      content: '提交后信息将流转OA审批',
      onOk() {
        onFinish(values);
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const onFinish = (values: any) => {
    const params = {
      ...values,
      orderType: values.orderType.join(','),
      carrierName: currentCarrier.company,
      contractStartTime: contractTime[0],
      contractEndTime: contractTime[1],
      manageCompanyDesc: currentManageCompany.company,
      carAttributeDesc: currentCarAttribute.dictLabel,
      carSubAttributeDesc: currentCarSubAttribute.dictLabel,
      carStateDesc: currentCarState.dictLabel,
      orderTypeDesc: currentOrderType.dictLabel,
      driverName: currentDriver.driverName, //
      carTypeDesc: currentCarType.dictLabel,
      secondDriverName: currentSecondDriver.driverName || null, //
      carBrandDesc: currentCarBrand.dictLabel || null,
      licensePlateColorDesc: currentPlateColor.dictLabel || null,
      vehicleTypeDesc: (currentVehicleType && currentVehicleType.dictLabel) || null,
      trunkRoutePolicyDesc: (currentTrunkRoutePolicy && currentTrunkRoutePolicy.dictLabel) || null,
      fuelTypeDesc: currentFuelType.dictLabel || null, // 燃油种类
    };
    // console.log(JSON.stringify(params))

    for (let key in params) {
      if (!params[key]) {
        delete params.key;
      }
    }
    delete params.contractTime;

    // 校验车牌
    const checkResult = checkPlateNumber(values.plateNumber);
    if (!checkResult) return;
    setLoading(true);
    if (operateType === '新增') {
      addCar(params)
        .then((res: any) => {
          if (res.code == 200) {
            message.success(res.msg);
            history.goBack();
          } else {
            message.error(res.msg);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      const _params = {
        ...params,
        ...{
          id: carId,
        },
      };
      editCar(_params)
        .then((res: any) => {
          if (res.code == 200) {
            message.success(res.msg);
            history.goBack();
          } else {
            message.error(res.msg);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const onFinishFailed = (errorInfo: any) => {};
  const validateMessages = {
    required: '${label}必填',
  };
  const props: UploadProps = {
    name: 'file',
    multiple: false,
    action: '/fileStorage/uploadFile',
    onChange(info) {
      const { status } = info.file;
      if (status !== 'uploading') {
      }
      if (status === 'done') {
        message.success(`${info.file.name} 上传成功`);
      } else if (status === 'error') {
        message.error(`${info.file.name} 上传失败`);
      }
    },
    onDrop(e) {},
  };
  const beforeUpload = (file: RcFile) => {
    const isImage = file.type.includes('image');
    if (!isImage) {
      message.error('只能上传图片格式!');
    }
    const isLt10M = file.size / 1024 / 1024 < 1;
    if (!isLt10M) {
      message.error('图片不能超过10MB!');
    }
    return isImage && isLt10M;
  };
  // 拿到UploadFile组件的回调
  const resolveCarPicture = (res) => {};
  const changeCarrier = (value, option) => {
    setCurrentCarrier(option);
    form.setFieldsValue({ manageCompanyCode: value });
    changeManageCompany(value, option);
    // 带出合同有效期
    getCarrierById({ id: value }).then((res: any) => {
      if (res.code == 200) {
        const { contractStartTime, contractEndTime } = res.data;
        const _contractTime = [
          contractStartTime ? moment(contractStartTime, 'YYYY-MM-DD') : '',
          contractEndTime ? moment(contractEndTime, 'YYYY-MM-DD') : '',
        ];
        form.setFieldsValue({
          contractTime: _contractTime,
        });
        setContractTime(_contractTime);
      }
    });
  };
  const changeManageCompany = (value, option) => {
    setCurrentManageCompany(option);
    if (option.label.indexOf('开物') > -1 || option.label.indexOf('邦尼') > -1) {
      // 如果选择了开物或者邦尼，则车辆属性默认赋值【天邦物流公司车辆】，其它的默认付给第三方公司车辆。
      form.setFieldsValue({ carAttributeCode: '2' });
      setCurrentCarAttribute({ dictValue: '2', dictLabel: '天邦物流公司车辆' });
    } else {
      form.setFieldsValue({ carAttributeCode: '1' });
      setCurrentCarAttribute({ dictValue: '1', dictLabel: '第三方公司车辆' });
    }
  };
  const changeCarAttribute = (value, option) => {
    setCurrentCarAttribute(option);
  };
  const changeCarSubAttribute = (value, option) => {
    setCurrentCarSubAttribute(option);
  };
  const changeCarState = (value, option) => {
    setCurrentCarState(option);
  };
  const changeOrderType = (value, option) => {
    setCurrentOrderType(option);
  };
  const changeDriver = (value, option) => {
    const { cars = [] } = option;
    const firstDriver: any = cars.find((item) => {
      return item.orderNum == 1;
    });
    if (firstDriver) {
      confirm({
        title: `该司机已绑定车辆【${firstDriver?.plateNumber}】第一司机，是否强制解绑？`,
        icon: <ExclamationCircleFilled />,
        content: '',
        onOk() {
          setCurrentDriver(option);
        },
        onCancel() {
          setCurrentDriver({});
          form.setFieldsValue({ driverId: '' });
        },
      });
    } else {
      setCurrentDriver(option);
    }
  };
  const changeSecondDriver = (value, option) => {
    const { cars = [] } = option;
    const secondDriver: any = cars.find((item) => {
      return item.orderNum == 2;
    });
    if (secondDriver) {
      confirm({
        title: `该司机已绑定车辆【${secondDriver?.plateNumber}】第二司机，是否强制解绑？`,
        icon: <ExclamationCircleFilled />,
        content: '',
        onOk() {
          setCurrentSecondDriver(option);
        },
        onCancel() {
          setCurrentSecondDriver({});
          form.setFieldsValue({ secondDriverId: '' });
        },
      });
    } else {
      setCurrentSecondDriver(option);
    }
  };
  const changeCarType = (value, option) => {
    setCurrentCarType(option);
    form.setFieldsValue({
      grossWeight: option.remark,
    });
  };
  const changePlateColor = (value, option) => {
    setCurrentPlateColor(option);
  };
  const changeCarBrand = (value, option) => {
    setCurrentCarBrand(option);
  };
  const changeFuelType = (value, option) => {
    setCurrentFuelType(option);
  };
  const changeVehicleType = (value, option) => {
    setCurrentVehicleType(option);
  };
  const changeTrunkRoutePolicy = (value, option) => {
    setCurrentTrunkRoutePolicy(option);
  };
  const cancelSubmit = () => {
    history.goBack();
  };
  // 校验最多两位小数
  const lessThan2Decimal = (v) => {
    const value = `${v}`;
    return (value.split('.')[1]?.length || 0) < 3;
  };

  return (
    <div className={styles.addWrap}>
      <Spin spinning={loading}>
        <h3>新增/编辑车辆</h3>
        <Form
          name="basic"
          form={form}
          className={styles.addForm}
          labelCol={{ span: 8 }}
          // labelCol={{ style: { width: 100 } }}
          wrapperCol={{ span: 16 }}
          onFinish={showConfirm}
          onFinishFailed={onFinishFailed}
          autoComplete="off"
          labelAlign="right"
          labelWrap
          validateMessages={validateMessages}
        >
          <div className={styles.title}>管理信息</div>
          <Row>
            <Col span={12}>
              <Form.Item label="所属公司" name="carrierId" rules={[{ required: true }]}>
                <Select
                  showSearch
                  // value={currentCarrier.companyId}
                  style={{ width: 280 }}
                  options={allCarrier}
                  fieldNames={{ label: 'company', value: 'companyId' }}
                  filterOption={(input, option) => {
                    return option?.['company'].toLowerCase().includes(input.toLowerCase());
                  }}
                  onChange={changeCarrier}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="管理公司" name="manageCompanyCode" rules={[{ required: true }]}>
                <Select
                  showSearch
                  // value={currentManageCompany.dictValue}
                  style={{ width: 280 }}
                  options={allCarrier}
                  fieldNames={{ label: 'company', value: 'companyId' }}
                  filterOption={(input, option) => {
                    return option?.['company'].toLowerCase().includes(input.toLowerCase());
                  }}
                  onChange={changeManageCompany}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="车辆属性" name="carAttributeCode" rules={[{ required: true }]}>
                <Select
                  // value={currentCarAttribute.dictValue}
                  style={{ width: 280 }}
                  options={carAttributeOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeCarAttribute}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="车辆用途" name="carSubAttributeCode" rules={[{ required: true }]}>
                <Select
                  // value={currentCarSubAttribute.dictValue}
                  style={{ width: 280 }}
                  options={carSubAttributeOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeCarSubAttribute}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="车辆状态" name="carStateCode" rules={[{ required: true }]}>
                <Select
                  // value={currentCarState.dictValue}
                  defaultValue={'1'}
                  style={{ width: 280 }}
                  options={carStateOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeCarState}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="货运类型" name="orderType" rules={[{ required: true }]}>
                <Select
                  // value={currentOrderType.dictValue}
                  mode="multiple"
                  style={{ width: 280 }}
                  options={orderTypeOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeOrderType}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="第一司机" name="driverId" rules={[{ required: true }]}>
                <Select
                  showSearch
                  // value={currentDriver.driverId}
                  style={{ width: 280 }}
                  options={driverOptions}
                  fieldNames={{ label: 'name&phone', value: 'driverId' }}
                  onChange={changeDriver}
                  filterOption={(input, option) => {
                    return option?.['name&phone'].toLowerCase().includes(input.toLowerCase());
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="第二司机" name="secondDriverId" rules={[{ required: false }]}>
                <Select
                  showSearch
                  // value={currentSecondDriver.driverId}
                  style={{ width: 280 }}
                  options={driverOptions}
                  fieldNames={{ label: 'name&phone', value: 'driverId' }}
                  onChange={changeSecondDriver}
                  filterOption={(input, option) => {
                    return option?.['name&phone'].toLowerCase().includes(input.toLowerCase());
                  }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item
                label="车主联系方式"
                name="phoneNumber"
                rules={[
                  { required: true },
                  () => ({
                    validator(_, value) {
                      const reg = /^1[3-9]{1}[0-9]{9}$/;
                      if (value) {
                        if (reg.test(value)) {
                          return Promise.resolve();
                        } else {
                          return Promise.reject(new Error('手机号必须符合规范'));
                        }
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Input style={{ width: 280 }} />
              </Form.Item>
            </Col>
          </Row>

          <div className={styles.title}>车辆信息</div>
          <Row>
            <Col span={12}>
              <Form.Item label="车辆类型" name="carTypeCode" rules={[{ required: true }]}>
                <Select
                  // value={currentCarType.dictValue}
                  style={{ width: 280 }}
                  options={carTypeOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeCarType}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="车牌号"
                name="plateNumber"
                rules={[
                  { required: true },
                  () => ({
                    validator(_, value) {
                      const reg =
                        /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领]{1}[A-Z]{1}[A-Z0-9]{4,5}[A-Z0-9挂学警港澳]{1}$/;
                      if (value) {
                        if (reg.test(value)) {
                          return Promise.resolve();
                        } else {
                          return Promise.reject(new Error('车牌号必须符合规范'));
                        }
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Input style={{ width: 280 }} disabled={operateType === '编辑'} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="合同有效期" name="contractTime" rules={[{ required: true }]}>
                <RangePicker style={{ width: 280 }} onChange={changeRange} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="车辆皮重"
                name="tareWeight"
                rules={[
                  // { required: true },
                  () => ({
                    validator(_, value) {
                      if (value) {
                        if (!isNaN(value) && value > 0 && Number.isInteger(+value)) {
                          return Promise.resolve();
                        } else {
                          return Promise.reject(new Error('车辆皮重必须是正整数'));
                        }
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Input style={{ width: 280 }} suffix="千克" />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item
                label="百公里油耗"
                name="fuel"
                rules={[
                  () => ({
                    validator(_, value) {
                      if (value) {
                        if (!isNaN(value) && value > 0 && lessThan2Decimal(value)) {
                          return Promise.resolve();
                        } else {
                          return Promise.reject(new Error('百公里油耗必须是正数且最多两位小数'));
                        }
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Input style={{ width: 280 }} suffix="升" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="最大装载量"
                name="grossWeight"
                rules={[
                  () => ({
                    validator(_, value) {
                      if (value) {
                        if (!isNaN(value) && value > 0 && Number.isInteger(+value)) {
                          return Promise.resolve();
                        } else {
                          return Promise.reject(new Error('最大装载量必须是正整数'));
                        }
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Input style={{ width: 280 }} suffix="千克" />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="车牌颜色" name="licensePlateColorCode" rules={[{ required: true }]}>
                <Select
                  // value={currentPlateColor.dictValue}
                  style={{ width: 280 }}
                  options={plateColorOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changePlateColor}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="车辆品牌" name="carBrandCode" rules={[{ required: false }]}>
                <Select
                  // value={currentCarBrand.dictValue}
                  style={{ width: 280 }}
                  options={carBrandOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeCarBrand}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="车架号" name="frameNumber" rules={[{ required: false }]}>
                <Input style={{ width: 280 }} maxLength={17} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="燃油种类" name="fuelTypeCode" rules={[{ required: false }]}>
                <Select
                  // value={currentFuelType.dictValue}
                  style={{ width: 280 }}
                  options={fuelTypeOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeFuelType}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="车型(国标分类)" name="vehicleType" rules={[{ required: false }]}>
                <Select
                  style={{ width: 280 }}
                  options={vehicleTypeOptions}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeVehicleType}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="是否挂车" name="trailer" rules={[{ required: false }]}>
                <Select style={{ width: 280 }} allowClear>
                  <Option value={1}>是</Option>
                  <Option value={2}>否</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="导航偏好设置" name="trunkRoutePolicy" rules={[{ required: false }]}>
                <Select
                  style={{ width: 280 }}
                  options={trunkRoutePolicy}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  onChange={changeTrunkRoutePolicy}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="油箱容积" name="fuelVolume" rules={[{ required: false }]}>
                <Input style={{ width: 280 }} maxLength={50} suffix="升" />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="车辆内部长宽高" name="carDimensions" rules={[{ required: false }]}>
                <Input
                  style={{ width: 280 }}
                  suffix="mm"
                  placeholder="示例：4668*1775*1500，限制50字以内"
                  maxLength={50}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="车辆图片"
                name="carPictureFile"
                rules={[{ required: false }]}
                style={{ width: '100%' }}
              >
                {/* <Dragger {...props} beforeUpload={beforeUpload} accept="image/*">
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">点击或拖拽到此上传</p>
                <p className="ant-upload-hint">支持 .png .jpg等常规图片格式，单张，10M以内</p>
              </Dragger> */}
                <UploadFile
                  imgPath={imgPath}
                  accept=".png,.jpg,.jpeg,.gif,.webp,.bmp,.svg"
                  beforeUpload={beforeUpload}
                  onChange={resolveCarPicture}
                />
              </Form.Item>
            </Col>
          </Row>

          <div className={styles.title}>附加信息</div>

          <Row>
            <Col span={12}>
              <Form.Item
                label="保险金额"
                name="insuranceAmount"
                rules={[
                  () => ({
                    validator(_, value) {
                      if (value) {
                        if (!isNaN(value) && value > 0 && lessThan2Decimal(value)) {
                          return Promise.resolve();
                        } else {
                          return Promise.reject(new Error('保险金额必须是正数且最多两位小数'));
                        }
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Input style={{ width: 280 }} suffix="元" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="出厂日期" name="productionDate" rules={[{ required: false }]}>
                <DatePicker style={{ width: 280 }} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="注册日期" name="registerDate" rules={[{ required: false }]}>
                <DatePicker style={{ width: 280 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="行驶证有效期"
                name="validityDrivingLicense"
                rules={[{ required: false }]}
              >
                <DatePicker style={{ width: 280 }} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="行驶证号" name="licenseNo" rules={[{ required: false }]}>
                <InputNumber style={{ width: 280 }} maxLength={12} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="备注" name="remark" rules={[{ required: false }]}>
                <TextArea rows={2} style={{ width: 280 }} maxLength={1000} showCount />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
            <Button type="primary" htmlType="submit">
              提审
            </Button>
            <Button htmlType="button" onClick={cancelSubmit} style={{ marginLeft: '40px' }}>
              取消
            </Button>
          </Form.Item>
        </Form>
      </Spin>
    </div>
  );
};

export default App;
