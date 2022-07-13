/*
 * @fileTile: 系统菜单新增/编辑弹窗
 * @Description: 弹窗
 * @author:yxr
 * @Date: 2022-03-16 14:01:14
 * @LastEditTime: 2022-07-13 13:54:34
 */

import React, { useState, useEffect } from 'react';
import { Modal, Form, Row, Col, Input, Select,Button, message } from 'antd';
import styles from '@/pages/commonStyle.less';
import moment from 'moment';
const { Option } = Select;
interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
  parentItem: any;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const [form] = Form.useForm();
  const { addFormVisible, setAddFormVisible, editItem, refreshData, parentItem } = props;
  const [selectCatalogType, setSelectCatalogType] = useState('');
  const [loading, setLoading] = useState(false);
  // 系统菜单类型
  const typeList = [
    { key: 0, val: 'P', text: '页面' },
    { key: 1, val: 'B', text: '按钮' },
  ];

  useEffect(() => {
    // 编辑状态下表单赋值
    if (editItem.Id) {
      form.setFieldsValue({
        ...editItem,
      });
    }
  }, [editItem, form]);
  const handleCancel = () => {
    setLoading(false);
    form.resetFields(); // 清空表单
    setAddFormVisible(false);
  };
  // 提交表单
  const onFinish = (values: any) => {
    setLoading(true);
    const { Id } = editItem;
    const params = {
      ...values,
    };
    if (Id) {
   
    } else {

    }
  };
  return (
    <Modal
      width={800}
      forceRender //关联form
      title={editItem?.Id ? '编辑系统菜单' : '新增系统菜单'}
      footer={null}
      destroyOnClose={true}
      visible={addFormVisible}
      onCancel={handleCancel}
    >
      <Form
        labelCol={{ span: 7 }}
        wrapperCol={{ span: 16 }}
        labelAlign="right"
        labelWrap
        form={form}
        onFinish={onFinish}
      >
        <Row>
          <Col span={12}>
            <Form.Item label="系统菜单类型" name="CatalogType" rules={[{ required: true }]}>
              <Select
                onSelect={(e: string) => {
                  setSelectCatalogType(e);
                }}
              >
                {typeList?.map((item: any) => {
                  return (
                    <Option key={item.key} value={item.val}>
                      {item.text}
                    </Option>
                  );
                })}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="排序编号"
              name="Sort"
              rules={[{ pattern: /^[0-9]\d*$/, message: '请输入数字' }]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="名称" name="CatalogName" rules={[{ required: true }]}>
              <Input style={{ width: '250px' }} />
            </Form.Item>
          </Col>
          {/* 一级菜单添加Icon */}
          {selectCatalogType == 'P' && !parentItem.Id ? (
            <Col span={12}>
              <Form.Item label="图标" name="Icon">
                <Input style={{ width: '250px' }} />
              </Form.Item>
            </Col>
          ) : null}
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="路由" name="CatalogPath" rules={[{ required: true }]}>
              <Input style={{ width: '626px' }} />
            </Form.Item>
          </Col>
        </Row>
        {selectCatalogType == 'P' ? (
          <Row>
            <Col span={12}>
              <Form.Item label="组件" name="Component" rules={[{ required: true }]}>
                <Input style={{ width: '626px' }} />
              </Form.Item>
            </Col>
          </Row>
        ) : null}
     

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
