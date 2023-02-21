import React from 'react';
import { Modal, Form, Row, Col, Input, DatePicker, Image } from 'antd';
import styles from './styles.less';
const { RangePicker } = DatePicker;

export default function CarrierModal(props: any) {
  const { handleCancel, carModalVisible, editItem } = props;
  const [form] = Form.useForm();
  return (
    <Modal
      title="审核内容详情"
      visible={carModalVisible}
      footer={null}
      width={1000}
      onCancel={handleCancel}
    >
      <Form
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 16 }}
        labelAlign="right"
        labelWrap
        initialValues={{
          ...editItem,
        }}
        form={form}
        disabled={true}
      >
        <div className={styles.title}>管理信息</div>
        <Row>
          <Col span={12}>
            <Form.Item label="所属公司" name="carrierName">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="管理公司" name="manageCompanyDesc">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车辆属性" name="carAttributeDesc">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车辆用途" name="carSubAttributeDesc">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车辆状态" name="carStateDesc">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="货运类型" name="orderTypeDesc">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="第一司机" name="driverName">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="第二司机" name="secondDriverName">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车主联系方式" name="phoneNumber">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <div className={styles.title}>车辆信息</div>
        <Row>
          <Col span={12}>
            <Form.Item label="车辆类型" name="carTypeDesc">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车牌号" name="plateNumber">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="合同有效期" name="contractTime">
              <RangePicker style={{ width: 317 }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车辆皮重" name="tareWeight">
              <Input suffix="千克" />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="百公里油耗" name="fuel">
              <Input suffix="升" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="燃油种类" name="fuelTypeDesc">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="最大装载量" name="grossWeight">
              <Input suffix="千克" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车架号" name="frameNumber">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车牌颜色" name="licensePlateColorDesc">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车辆品牌" name="carBrandDesc">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="车辆内部长宽高" name="carDimensions">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="车辆图片" name="carPicture">
              {editItem.carPicture ? (
                <Image
                  width={150}
                  src={`/logistics/fileUploadBase/preview?id=${editItem.carPicture}`}
                />
              ) : (
                ''
              )}
            </Form.Item>
          </Col>
        </Row>
        <div className={styles.title}>附加信息</div>
        <Row>
          <Col span={12}>
            <Form.Item label="保险金额" name="insuranceAmount">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="出厂日期" name="productionDate">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="注册日期" name="registerDate">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="行驶证有效期" name="validityDrivingLicense">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="行驶证号" name="licenseNo">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="备注" name="remark">
              <Input />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
