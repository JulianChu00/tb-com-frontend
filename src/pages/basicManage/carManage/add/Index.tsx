import styles from './../carStyle.less';
import { Button, Form, Input, Select, Row, Col } from 'antd';
import React, { useState, useRef, useEffect } from 'react';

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
  const onFinish = (values: any) => {
    console.log('Success:', values);
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo);
  };
  const validateMessages = {
    required: '${label}必填',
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

        <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
          <Button type="primary" htmlType="submit">
            Submit
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default App;
