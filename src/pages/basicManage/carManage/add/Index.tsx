import styles from './../carStyle.less';
import { Button, Form, Input, Select, Row, Col, DatePicker, Upload, message } from 'antd';
import React, { useState, useRef, useEffect } from 'react';
import { InboxOutlined } from '@ant-design/icons';
// import type { UploadProps } from 'antd';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
import {
  uploadLogisticsFile,
  addCar,
  editCar,
  getCarDetail,
  getDriverBindInfo,
} from '@/services/Basic';

const { RangePicker } = DatePicker;
const { Dragger } = Upload;
const { TextArea } = Input;

const App: React.FC = () => {
  const [form] = Form.useForm();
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

  const onFinish = (values: any) => {
    console.log('Success:', values);
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo);
  };
  const validateMessages = {
    required: '${label}必填',
  };
  const props: UploadProps = {
    name: 'file',
    multiple: false,
    action: '/logistics/fileUpload/uploadFile',
    onChange(info) {
      const { status } = info.file;
      if (status !== 'uploading') {
        console.log(info.file, info.fileList);
      }
      if (status === 'done') {
        message.success(`${info.file.name} 上传成功`);
      } else if (status === 'error') {
        message.error(`${info.file.name} 上传失败`);
      }
    },
    onDrop(e) {
      console.log('Dropped files', e.dataTransfer.files);
    },
  };
  const beforeUpload = (file: RcFile) => {
    const isJpgOrPng = file.type === 'image/*';
    if (!isJpgOrPng) {
      message.error('只能上传图片格式!');
    }
    const isLt10M = file.size / 1024 / 1024 < 1;
    if (!isLt10M) {
      message.error('图片不能超过10MB!');
    }
    return isJpgOrPng && isLt10M;
  };

  return (
    <div className={styles.addWrap}>
      <h3>新增/编辑车辆</h3>
      <Form
        name="basic"
        form={form}
        className={styles.addForm}
        labelCol={{ span: 8 }}
        // labelCol={{ style: { width: 100 } }}
        wrapperCol={{ span: 16 }}
        initialValues={{ remember: true }}
        onFinish={onFinish}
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
                value={currentCarrier.companyId}
                style={{ width: 280 }}
                options={allCarrier}
                fieldNames={{ label: 'company', value: 'companyId' }}
                filterOption={(input, option) => {
                  return option?.['company'].toLowerCase().includes(input.toLowerCase());
                }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="管理公司" name="manageCompanyCode" rules={[{ required: true }]}>
              <Select
                showSearch
                value={currentManageCompany.dictValue}
                style={{ width: 280 }}
                options={allManageCompany}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                filterOption={(input, option) => {
                  return option?.['dictLabel'].toLowerCase().includes(input.toLowerCase());
                }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车辆属性" name="carAttributeCode" rules={[{ required: true }]}>
              <Select
                value={currentCarAttribute.dictValue}
                style={{ width: 280 }}
                options={carAttributeOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车辆性质" name="carSubAttributeCode	" rules={[{ required: true }]}>
              <Select
                value={currentCarSubAttribute.dictValue}
                style={{ width: 280 }}
                options={carSubAttributeOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车辆状态" name="carStateCode" rules={[{ required: true }]}>
              <Select
                value={currentCarState.dictValue}
                style={{ width: 280 }}
                options={carStateOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="货运类型" name="orderType" rules={[{ required: true }]}>
              <Select
                value={currentOrderType.dictValue}
                style={{ width: 280 }}
                options={orderTypeOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="第一司机" name="driverId" rules={[{ required: true }]}>
              <Select
                value={currentDriver.driverId}
                style={{ width: 280 }}
                options={driverOptions}
                fieldNames={{ label: 'driverName', value: 'driverId' }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="第二司机" name="secondDriverId" rules={[{ required: false }]}>
              <Select
                value={currentSecondDriver.driverId}
                style={{ width: 280 }}
                options={driverOptions}
                fieldNames={{ label: 'driverName', value: 'driverId' }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车主联系方式" name="phoneNumber" rules={[{ required: false }]}>
              <Input style={{ width: 280 }} />
            </Form.Item>
          </Col>
        </Row>

        <div className={styles.title}>车辆信息</div>
        <Row>
          <Col span={12}>
            <Form.Item label="车辆类型" name="carTypeCode" rules={[{ required: true }]}>
              <Select
                value={currentCarType.dictValue}
                style={{ width: 280 }}
                options={carTypeOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车牌号" name="plateNumber" rules={[{ required: true }]}>
              <Input style={{ width: 280 }} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="合同有效期" name="contractTime" rules={[{ required: true }]}>
              <RangePicker style={{ width: 280 }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车辆皮重" name="tareWeight" rules={[{ required: true }]}>
              <Input style={{ width: 280 }} suffix="千克" />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="百公里油耗" name="fuel" rules={[{ required: false }]}>
              <Input style={{ width: 280 }} suffix="升" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="最大装载量" name="grossWeight" rules={[{ required: false }]}>
              <Input style={{ width: 280 }} suffix="千克" />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车牌颜色" name="licensePlateColorCode" rules={[{ required: false }]}>
              <Select
                value={currentPlateColor.dictValue}
                style={{ width: 280 }}
                options={plateColorOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车辆品牌" name="carBrandCode" rules={[{ required: false }]}>
              <Select
                value={currentCarBrand.dictValue}
                style={{ width: 280 }}
                options={carBrandOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车架号" name="frameNumber" rules={[{ required: false }]}>
              <Input style={{ width: 280 }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="燃油种类" name="fuelTypeCode" rules={[{ required: false }]}>
              <Select
                value={currentFuelType.dictValue}
                style={{ width: 280 }}
                options={fuelTypeOptions}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车辆内部长宽高" name="carDimensions" rules={[{ required: false }]}>
              <Input style={{ width: 280 }} suffix="米" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车辆图片"
              name="carPicture"
              rules={[{ required: false }]}
              style={{ width: '100%' }}
            > 
              <Dragger {...props}  beforeUpload={beforeUpload}>
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">点击或拖拽到此上传</p>
                <p className="ant-upload-hint">支持 .png .jpg等常规图片格式，单张，10M以内</p>
              </Dragger>
            </Form.Item>
          </Col>
        </Row>

        <div className={styles.title}>附加信息</div>

        <Row>
          <Col span={12}>
            <Form.Item label="保险金额" name="insuranceAmount" rules={[{ required: false }]}>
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
              <Input style={{ width: 280 }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="备注" name="remark" rules={[{ required: false }]}>
              <TextArea rows={2} style={{ width: 280 }} />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
          <Button type="primary" htmlType="submit">
            确定
          </Button>
          <Button type="" htmlType="button" style={{marginLeft:'40px'}}>
            取消
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default App;
