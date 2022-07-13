/*
 * @fileTile: 新增/编辑用户
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2022-07-13 09:31:24
 */

import React, { useState, useEffect } from 'react';
import { Radio, Select, DatePicker, Modal, Form, Row, Col, Input, message, Button } from 'antd';
import styles from '@/pages/commonStyle.less';
import OrganizationTreeSelect from '@/components/organization/OrganizationTreeSelect'

const { RangePicker } = DatePicker;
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
  const [loading, setLoading] = useState(false) //点击父/母系品种


  const handleCancel = () => {
    setAddFormVisible(false);
    setEditItem({});
    setLoading(false)

  };
  const onFinish = (values: any) => {
    setLoading(true)
    const {
      CustomerCode,
      CustomerName,
      Relation,
      Email,
      OfficePhone,
      Note,
      Address,
      ContactPerson,
      ContactPhone,
    } = values;
    const { Id } = editItem;
    let params = {
      CustomerCode,
      CustomerName,
      Relation,
      Email,
      OfficePhone,
      Note,
      Address,
      ContactPerson,
      ContactPhone,

    };
    if (Id) {
      // customerUpdate({ ...params, Id: Id }).then((res) => {
      //     message.success('编辑成功！');
      //     refreshData();
      //     handleCancel();
      // });
    } else {
      // customerAdd(params).then((res) => {
      //     message.success('新增成功！');
      //     refreshData();
      //     handleCancel();
      // });
    }
  };

  return (
    <Modal
      width={800}
      title={editItem && editItem.Id ? '编辑用户' : '新增用户'}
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
              label="用户昵称"
              name="CustomerCode"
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
              label="归属部门"
              name="CustomerName"

            >
              <OrganizationTreeSelect />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="用户名称"
              name="Relation"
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
            <Form.Item label="手机号" name="Area">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="状态" name="Address">
              <Radio.Group >
                <Radio value={1}>启用</Radio>
                <Radio value={2}>停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="用户性别"
              name="ContactPhone"

            >
              <Select>
                <Option value="female">女</Option>
                <Option value="male">男</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>


        <Row>
          <Col span={12}>
            <Form.Item
              label="岗位"
              name="OfficePhone"
            >
              <Select>
                <Option value="female">女</Option>
                <Option value="male">男</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="角色"
              name="Email"

            >
              <Select>
                <Option value="female">女</Option>
                <Option value="male">男</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="备注" name="Note" className={styles.textarea}>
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
