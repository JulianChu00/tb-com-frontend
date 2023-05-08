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
          trailerDesc: (editItem.trailer == null?'':(editItem.trailer == 1?'是':'否'))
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
              className={Object.hasOwn(diffObj, 'carrierName') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="管理公司"
              name="manageCompanyDesc"
              className={Object.hasOwn(diffObj, 'manageCompanyDesc') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'carAttributeDesc') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车辆用途"
              name="carSubAttributeDesc"
              className={Object.hasOwn(diffObj, 'carSubAttributeDesc') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'carStateDesc') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="货运类型"
              name="orderTypeDesc"
              className={Object.hasOwn(diffObj, 'orderTypeDesc') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'driverName') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="第二司机"
              name="secondDriverName"
              className={Object.hasOwn(diffObj, 'secondDriverName') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'phoneNumber') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'carTypeDesc') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车牌号"
              name="plateNumber"
              className={Object.hasOwn(diffObj, 'plateNumber') ? styles.diffKey : ''}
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
                Object.hasOwn(diffObj, 'contractStartTime') ||
                Object.hasOwn(diffObj, 'contractEndTime')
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
              className={Object.hasOwn(diffObj, 'tareWeight') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'fuel') ? styles.diffKey : ''}
            >
              <Input suffix="升" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="燃油种类"
              name="fuelTypeDesc"
              className={Object.hasOwn(diffObj, 'fuelTypeDesc') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'grossWeight') ? styles.diffKey : ''}
            >
              <Input suffix="千克" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车架号"
              name="frameNumber"
              className={Object.hasOwn(diffObj, 'frameNumber') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'licensePlateColorDesc') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车辆品牌"
              name="carBrandDesc"
              className={Object.hasOwn(diffObj, 'carBrandDesc') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'vehicleTypeDesc') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item 
              label="是否挂车" 
              name="trailerDesc" 
              className={Object.hasOwn(diffObj, 'trailer') ? styles.diffKey : ''}>
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item 
              label="导航偏好设置" 
              name="trunkRoutePolicyDesc"
              className={Object.hasOwn(diffObj, 'trunkRoutePolicyDesc') ? styles.diffKey : ''}>
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="车辆内部长宽高"
              name="carDimensions"
              className={Object.hasOwn(diffObj, 'carDimensions') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="车辆图片"
              name="carPicture"
              className={Object.hasOwn(diffObj, 'carPicture') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'insuranceAmount') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="出厂日期"
              name="productionDate"
              className={Object.hasOwn(diffObj, 'productionDate') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'registerDate') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="行驶证有效期"
              name="validityDrivingLicense"
              className={Object.hasOwn(diffObj, 'validityDrivingLicense') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'licenseNo') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="备注"
              name="remark"
              className={Object.hasOwn(diffObj, 'remark') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
