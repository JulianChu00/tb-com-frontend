import React, { useState, useEffect } from 'react';
import {
  Modal,
  Form,
  Row,
  Col,
  Input,
  Select,
  Button,
  message,
  Upload,
  InputNumber,
  DatePicker,
} from 'antd';
import styles from '@/pages/commonStyle.less';
import { getMomentDate } from '@/utils/utils';
import { getEtcTollRecordInfo, editEtcTollRecord } from '@/services/CarCenter';
import moment from 'moment';
interface addFromProps {
  addFormVisible: boolean;
  selectRowKey: any;
  paymentMethodOption: any;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const [form] = Form.useForm();
  const { addFormVisible, setAddFormVisible, selectRowKey, refreshData, paymentMethodOption } =
    props;
  const [loading, setLoading] = useState(false);
  const [returnFlag, setReturnFlag] = useState(false);
  const [showCardNo, setShowCardNo] = useState(true);

  const getInfo = () => {
    getEtcTollRecordInfo({
      id: selectRowKey[0],
    }).then((res: any) => {
      if (res.code === 200) {
        const {
          tollStartPoint,
          tollEndPoint,
          cardNo,
          paymentMethodCode,
          heavyVehicleToll,
          transportOrderNo,
          heavyVehicleTransTime,
          emptyToll,
          emptyTransTime,
          remark,
          yearMonth,
          emptyEndPoint,
          emptyStartPoint,
        } = res.data;
        form.setFieldsValue({
          tollStartPoint,
          tollEndPoint,
          cardNo,
          paymentMethodCode: paymentMethodCode.toString(),
          transportOrderNo,
          heavyVehicleToll,
          heavyVehicleTransTime: getMomentDate(heavyVehicleTransTime),
          emptyToll,
          emptyTransTime: getMomentDate(emptyTransTime),
          remark,
          yearMonth: getMomentDate(yearMonth),
          emptyEndPoint,
          emptyStartPoint,
        });
        if (emptyEndPoint && emptyStartPoint) {
          setReturnFlag(true);
        }
        // 选择了现金
        if (paymentMethodCode == 2) {
          setShowCardNo(false);
        }
      }
    });
  };
  useEffect(() => {
    getInfo();
  }, []);

  const handleCancel = () => {
    setLoading(false);
    form.resetFields(); // 清空表单
    setAddFormVisible(false);
  };

  const onFinish = (values: any) => {
    const { heavyVehicleTransTime, emptyTransTime, yearMonth, ...rest } = values;
    const params = {
      ...rest,
      id: selectRowKey[0],
      heavyVehicleTransTime: heavyVehicleTransTime
        ? moment(heavyVehicleTransTime).format('YYYY-MM-DD HH:mm:ss')
        : '',
      emptyTransTime: emptyTransTime ? moment(emptyTransTime).format('YYYY-MM-DD HH:mm:ss') : '',
      yearMonth: yearMonth ? moment(yearMonth).format('YYYYMM') : '',
      modifySource: 2, //(1:手机端 2：pc端)"
    };
    setLoading(true);
    editEtcTollRecord(params).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '保存失败');
        return;
      }
      message.success('保存成功');
      handleCancel();
      refreshData();
    });
  };
  const onValuesChange = (changedValues: any, allValues: any) => {
    for (let key in changedValues) {
      // 付款方式选现金 需要隐藏卡号输入框
      if (key === 'paymentMethodCode') {
        if (changedValues[key] == 2) {
          setShowCardNo(false);
        } else {
          setShowCardNo(true);
        }
      }
    }
  };

  return (
    <Modal
      width={800}
      forceRender //关联form
      title="修改"
      footer={null}
      destroyOnClose={true}
      visible={addFormVisible}
      onCancel={handleCancel}
    >
      <Form
        labelAlign="right"
        labelWrap
        form={form}
        onFinish={onFinish}
        onValuesChange={onValuesChange}
      >
        <Row>
          <Col span={12}>
            <Form.Item
              label="重车起始站点"
              name="tollStartPoint"
              rules={[{ required: true }]}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <Input style={{ width: '100%' }} placeholder="请输入" allowClear />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="重车终止站点"
              name="tollEndPoint"
              rules={[{ required: true }]}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <Input style={{ width: '100%' }} placeholder="请输入" allowClear />
            </Form.Item>
          </Col>
          {returnFlag ? (
            <Col span={12}>
              <Form.Item
                label="空车起始站点"
                name="emptyStartPoint"
                rules={[{ required: true }]}
                labelCol={{ span: 8 }}
                wrapperCol={{ span: 16 }}
              >
                <Input style={{ width: '100%' }} placeholder="请输入" allowClear />
              </Form.Item>
            </Col>
          ) : (
            ''
          )}
          {returnFlag ? (
            <Col span={12}>
              <Form.Item
                label="空车终止站点"
                name="emptyEndPoint"
                rules={[{ required: true }]}
                labelCol={{ span: 8 }}
                wrapperCol={{ span: 16 }}
              >
                <Input style={{ width: '100%' }} placeholder="请输入" allowClear />
              </Form.Item>
            </Col>
          ) : (
            ''
          )}

          {
            <Col span={12}>
              <Form.Item
                label="卡号"
                name="cardNo"
                labelCol={{ span: 8 }}
                wrapperCol={{ span: 16 }}
                // rules={[{ message: '请输入卡号', required: true }]}
              >
                <InputNumber
                  stringMode
                  style={{ width: '100%' }}
                  controls={false}
                  precision={0}
                  placeholder="请输入"
                />
              </Form.Item>
            </Col>
          }
          <Col span={12}>
            <Form.Item
              label="付款方式"
              name="paymentMethodCode"
              rules={[{ required: true }]}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <Select
                options={paymentMethodOption}
                fieldNames={{
                  label: 'dictLabel',
                  value: 'dictValue',
                }}
                placeholder="请选择"
                allowClear
                disabled={true}
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="关联运输单"
              name="transportOrderNo"
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
              rules={[{ required: true }]}
            >
              <Input style={{ width: '100%' }} placeholder="请输入" allowClear />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="重车过路费"
              name="heavyVehicleToll"
              rules={[{ required: true }]}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <InputNumber
                addonAfter="元"
                maxLength={100}
                style={{ width: '100%' }}
                placeholder="请输入"
                controls={false}
                precision={2}
                stringMode
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="重车交易日期"
              name="heavyVehicleTransTime"
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
              rules={[{ required: true }]}
            >
              <DatePicker style={{ width: '100%' }} showTime placeholder="请选择" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="空车过路费"
              name="emptyToll"
              rules={[{ required: true }]}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <InputNumber
                addonAfter="元"
                maxLength={100}
                style={{ width: '100%' }}
                placeholder="请输入"
                controls={false}
                precision={2}
                stringMode
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="空车交易日期"
              name="emptyTransTime"
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
              rules={[{ required: true }]}
            >
              <DatePicker style={{ width: '100%' }} showTime placeholder="请选择" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="月份"
              name="yearMonth"
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
              rules={[{ required: true }]}
            >
              <DatePicker style={{ width: '100%' }} picker="month" placeholder="请选择" />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24} pull={0}>
            <Form.Item label="" name="remark" labelCol={{ span: 0 }} wrapperCol={{ span: 24 }}>
              <Input.TextArea
                style={{ width: '100%' }}
                maxLength={1000}
                showCount
                rows={4}
                allowClear
                placeholder="请输入备注，1000字以内"
              />
            </Form.Item>
          </Col>
        </Row>
        <div className={styles.flexBox}>
          <Button onClick={handleCancel} style={{ marginRight: 5 }}>
            取消
          </Button>
          <Button loading={loading} type="primary" htmlType="submit">
            保存
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
export default AddForm;
