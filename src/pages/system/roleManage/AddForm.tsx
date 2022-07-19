/*
 * @fileTile: 新增/编辑用户
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2022-07-13 13:33:03
 */

import React, { useState, useEffect } from 'react';
import { Radio, Select, DatePicker, Modal, Form, Row, Col, Input, message, Button } from 'antd';
import styles from '@/pages/commonStyle.less';
import { addRoleApi, updateRoleApi } from '@/services/System';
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
  const [loading, setLoading] = useState(false) 

  const handleCancel = () => {
    setAddFormVisible(false);
    setEditItem({});
    setLoading(false)

  };
  const onFinish = (values: any) => {
    setLoading(true)
    const {
      CustomerCode,//序号
      CustomerName,//账号
      dept,
      createTime,
      ContactPerson,//姓名
      ContactPhone,//手机
      sex,
    } = values;
    const { id } = editItem;
    let params = {
      CustomerCode,//序号
      CustomerName,//账号
      dept,
      createTime,
      ContactPerson,//姓名
      ContactPhone,//手机
      sex,
      id,
    };
    if (id) {
      updateRoleApi({ ...params, Id: Id }).then((res) => {
          message.success('编辑成功！');
          refreshData();
          handleCancel();
      });
    } else {
      addRoleApi(params).then((res) => {
          message.success('新增成功！');
          refreshData();
          handleCancel();
      });
    }
  };

  return (
    <Modal
      width={800}
      title={editItem && editItem.Id ? '编辑角色' : '新增角色'}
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
              label="姓名"
              name="ContactPerson"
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
              label="账号"
              name="CustomerName"

            >
               <Input />
            </Form.Item>
          </Col>
        </Row>
       
        <Row>
          <Col span={12}>
            <Form.Item label="部门" name="dept">
              {/* <Radio.Group >
                <Radio value={1}>启用</Radio>
                <Radio value={2}>停用</Radio>
              </Radio.Group> */}
              <Input/>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="手机"
              name="ContactPhone"

            >
              <Input/>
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
