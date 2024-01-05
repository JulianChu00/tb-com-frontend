import React, { useState, useEffect } from 'react';
import { Modal, Form, Row, Col, Input, Select, Button, message, Upload, InputNumber } from 'antd';
import styles from '@/pages/commonStyle.less';
import { UploadOutlined } from '@ant-design/icons';

interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const [form] = Form.useForm();
  const { addFormVisible, setAddFormVisible, editItem } = props;
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [file, setFile] = useState('');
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
      title={editItem?.id ? '编辑' : '新增'}
      footer={null}
      destroyOnClose={true}
      visible={addFormVisible}
      onCancel={handleCancel}
    >
      <Form labelAlign="right" labelWrap form={form} onFinish={onFinish}>
        <Row>
          <Col span={12}>
            <Form.Item
              label="所属主卡"
              name="mainCardNo"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <Select options={[{ value: '11', label: 'sss' }]} placeholder="请选择" allowClear />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="卡号"
              name="orderNum"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ pattern: /^[0-9]\d*$/, message: '请输入数字', required: true }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                controls={false}
                precision={0}
                maxLength={100}
                placeholder="请输入"
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="发售公司"
              name="saleCompany"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <Select
                placeholder="请选择"
                options={[
                  { value: 1, label: '中石油' },
                  { value: 2, label: '中石化' },
                ]}
                allowClear
              />
            </Form.Item>
          </Col>
          {/* 菜单没有图标 菜单1 目录0*/}
          <Col span={12}>
            <Form.Item
              label="绑定车辆"
              name="belongCar"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <Select
                options={[{ value: '11', label: 'sss' }]}
                placeholder="请选择，支持模糊查询"
                allowClear
                showSearch
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="初始余额"
              name="initBalance"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                controls={false}
                precision={2}
                placeholder="请输入金额，支持两位小数"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="卡状态"
              name="cardStatus"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  { value: '1', label: '正常' },
                  { value: '2', label: '挂失' },
                  { value: '3', label: '注销' },
                ]}
                placeholder="请选择"
                allowClear
              />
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
                placeholder="请输入备注，1000字以内"
                allowClear
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24} pull={0}>
            <div style={{ marginBottom: 14 }}>
              上传附件（支持Excel，Word，Pdf，以及常规图片格式文件，不限个数，单个文件50M以内）
            </div>
          </Col>
        </Row>
        <Row>
          <Col span={21} pull={0}>
            <Form.Item
              getValueFromEvent={normFile}
              name="fileList"
              label=""
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              valuePropName="fileList"
            >
              <Upload {...options}>
                <Button icon={<UploadOutlined />} size="small">
                  选择文件
                </Button>
              </Upload>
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
