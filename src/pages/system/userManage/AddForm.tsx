/*
 * @fileTile: 新增/编辑用户
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2022-07-14 16:38:20
 */

import React, { useState, useEffect } from 'react';
import { Radio, Select, DatePicker, Modal, Form, Row, Col, Input, message, Button } from 'antd';
import styles from '@/pages/commonStyle.less';
import { UsersUpdate, UsersAdd } from '@/services/System';

const { TextArea } = Input;
const { Option } = Select;
interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const { refreshData, addFormVisible, setAddFormVisible, editItem, setEditItem } = props;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false)

  const handleCancel = () => {
    setAddFormVisible(false);
    setEditItem({});
    setLoading(false)

  };
  const onFinish = (values: any) => {
    console.log(values, 'value')
    setLoading(true)
    const {
      roleSort,
      roleId,
      createTime,
      roleName,
      status,
      remark
    } = values;
    const { id } = editItem;
    let params = {
      roleSort,
      roleId,
      createTime,
      roleName,
      status,
      remark
    };
    const { userId } = editItem;
    if (userId) {
      UsersUpdate({ ...params, userId: userId }).then((res) => {
          message.success('编辑成功！');
          refreshData();
          handleCancel();
      });
    } else {
      UsersAdd(params).then((res) => {
          message.success('新增成功！');
          refreshData();
          handleCancel();
      });
    }
  };

  return (
    <Modal
      width={800}
      title={editItem.userId ? '编辑用户' : '新增用户'}
      footer={null}
      destroyOnClose={true}
      visible={addFormVisible}
      onCancel={handleCancel}
    >
      <Form
        labelCol={{
          span: 8,
        }}
        wrapperCol={{
          span: 16,
        }}
        labelAlign="right"
        labelWrap
        initialValues={{
          ...editItem,
        }}
        form={form}
        onFinish={onFinish}
      >
        <Row>
        <Col span={12}>
            <Form.Item
              label="用户姓名"
              name="userName"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="用户昵称"
              name="nickName"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          </Row>
          <Row>
          <Col span={12}>
            <Form.Item label="手机号" name="phonenumber"
              rules={[
                {
                  pattern: /^1(3|4|5|6|7|8|9)\d{9}$/,
                  message: '请输入正确格式手机号',
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="用户性别"
              name="sex"

            >
              <Select>
                <Option value="1">女</Option>
                <Option value="0">男</Option>
              </Select>
            </Form.Item>
          </Col>
          </Row>
          <Row>
          <Col span={12}>
            <Form.Item
              label="邮箱"
              name="email"

            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="密码"
              name="password"
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="创建时间"
              name="createTime"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>

          </Col>
          
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="状态" name="status">
              <Radio.Group >
                <Radio value='0'>正常</Radio>
                <Radio value='1'>停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="备注" name="remark" className={styles.textarea}>
              <TextArea maxLength={1000} placeholder='备注（不超过1000字）' />
            </Form.Item>
          </Col>
        </Row>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button loading={loading} type="primary" htmlType="submit" style={{ marginRight: 5 }}>
            保存
          </Button>
          {/* <Button type="primary" htmlType="submit" style={{ marginRight: 5 }}>保存&继续</Button> */}
          <Button onClick={handleCancel}>关闭</Button>
        </div>
      </Form>
    </Modal>
  );
};
export default AddForm;
