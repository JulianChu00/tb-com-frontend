import React from 'react';
import { Modal, Form, Row, Col, Input, DatePicker, Image } from 'antd';
import styles from './styles.less';
const { RangePicker } = DatePicker;

export default function CarrierModal(props: any) {
  const { handleCancel, carModalVisible, editItem, diffObj } = props;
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
          trailerDesc: editItem.trailer == null ? '' : editItem.trailer == 1 ? '是' : '否',
        }}
        form={form}
        disabled={true}
      >
        <div className={styles.title}>管理信息</div>
        <Row>
          <Col span={12}>
            <Form.Item
              label="所属公司"
              name="carrierName"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carrierName') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="管理公司"
              name="manageCompanyDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'manageCompanyDesc')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="车辆属性"
              name="carAttributeDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carAttributeDesc')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车辆用途"
              name="carSubAttributeDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carSubAttributeDesc')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="车辆状态"
              name="carStateDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carStateDesc') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="货运类型"
              name="orderTypeDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'orderTypeDesc') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="第一司机"
              name="driverName"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'driverName') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="第二司机"
              name="secondDriverName"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'secondDriverName')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="车主联系方式"
              name="phoneNumber"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'phoneNumber') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <div className={styles.title}>车辆信息</div>
        <Row>
          <Col span={12}>
            <Form.Item
              label="车辆类型"
              name="carTypeDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carTypeDesc') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车牌号"
              name="plateNumber"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'plateNumber') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="合同有效期"
              name="contractTime"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'contractStartTime') ||
                Object.prototype.hasOwnProperty.call(diffObj, 'contractEndTime')
                  ? styles.diffKey
                  : ''
              }
            >
              <RangePicker style={{ width: 317 }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车辆皮重"
              name="tareWeight"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'tareWeight') ? styles.diffKey : ''
              }
            >
              <Input suffix="千克" />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="百公里油耗"
              name="fuel"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'fuel') ? styles.diffKey : ''
              }
            >
              <Input suffix="升" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="燃油种类"
              name="fuelTypeDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'fuelTypeDesc') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="最大装载量"
              name="grossWeight"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'grossWeight') ? styles.diffKey : ''
              }
            >
              <Input suffix="千克" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车架号"
              name="frameNumber"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'frameNumber') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="车牌颜色"
              name="licensePlateColorDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'licensePlateColorDesc')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车辆品牌"
              name="carBrandDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carBrandDesc') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="车型(国标分类)"
              name="vehicleTypeDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'vehicleTypeDesc')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="是否挂车"
              name="trailerDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'trailer') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="导航偏好设置"
              name="trunkRoutePolicyDesc"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'trunkRoutePolicyDesc')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="车辆内部长宽高"
              name="carDimensions"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carDimensions') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车辆图片"
              name="carPicture"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carPicture') ? styles.diffKey : ''
              }
            >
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
            <Form.Item
              label="保险金额"
              name="insuranceAmount"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'insuranceAmount')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="出厂日期"
              name="productionDate"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'productionDate')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="注册日期"
              name="registerDate"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'registerDate') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="行驶证有效期"
              name="validityDrivingLicense"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'validityDrivingLicense')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="行驶证号"
              name="licenseNo"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'licenseNo') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="备注"
              name="remark"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'remark') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
