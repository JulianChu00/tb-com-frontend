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
import { getEtcTollRecordInfo } from '@/services/CarCenter';
interface addFromProps {
  addFormVisible: boolean;
  selectRowKey: any;
  paymentMethodOption: any;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const [form] = Form.useForm();
  const { addFormVisible, setAddFormVisible, selectRowKey, paymentMethodOption } = props;
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [file, setFile] = useState('');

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
        } = res.data;
        form.setFieldsValue({
          tollStartPoint,
          tollEndPoint,
          cardNo,
          paymentMethodCode,
          transportOrderNo,
          heavyVehicleToll,
          heavyVehicleTransTime: getMomentDate(heavyVehicleTransTime),
          emptyToll,
          emptyTransTime: getMomentDate(emptyTransTime),
          remark,
        });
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
    console.log(values);
  };
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  const options = {
    onRemove: (file: any) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
      setFile('');
    },
    beforeUpload: (file) => {
      setFileList([file]);
      setFile(file);

      return false;
    },
    fileList,
    name: 'file',
    listType: 'text',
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
      <Form labelAlign="right" labelWrap form={form} onFinish={onFinish}>
        <Row>
          <Col span={12}>
            <Form.Item
              label="过路费起始站点"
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
              label="过路费终止站点"
              name="tollEndPoint"
              rules={[{ required: true }]}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <Input style={{ width: '100%' }} placeholder="请输入" allowClear />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="卡号"
              name="cardNo"
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
              rules={[{ message: '请输入卡号', required: true }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                controls={false}
                precision={0}
                placeholder="请输入"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="付款方式"
              name="paymentMethod"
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
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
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
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="重车交易日期"
              name="heavyVehicleTransTime"
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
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
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="空车交易日期"
              name="emptyTransTime"
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <DatePicker style={{ width: '100%' }} showTime placeholder="请选择" />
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
