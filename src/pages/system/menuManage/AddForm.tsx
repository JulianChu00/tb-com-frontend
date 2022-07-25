/*
 * @fileTile: 系统菜单新增/编辑弹窗
 * @Description: 弹窗
 * @author:yxr
 * @Date: 2022-03-16 14:01:14
 * @LastEditTime: 2022-07-13 13:54:34
 */

import React, { useState, useEffect } from 'react';
import { Modal, Form, Row, Col, Input, Select,Button, message, Radio  } from 'antd';
import styles from '@/pages/commonStyle.less';
import type { RadioChangeEvent } from 'antd';
import { addCatalogApi, updateCatalogApi} from '@/services/System';
// import moment from 'moment';
// const { Option } = Select;

interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
  parentItem: any;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const [form] = Form.useForm();
  const { addFormVisible, setAddFormVisible, editItem, setEditItem, refreshData, parentItem } = props;
  const [loading, setLoading] = useState(false);
  let menuType=editItem.menuType == '目录'?0:1;
  const [value, setValue] = useState(menuType);//菜单类型
  console.log('value',value)
  const parentId=parentItem.id
  console.log('parentId',parentId)
  const handleCancel = () => {
    setLoading(false);
    form.resetFields(); // 清空表单
    setAddFormVisible(false);
  };

  const onFinish = (values: any) => {
    const { id} = editItem;
    let params = {
      ...values,
      menuId:parseInt(form.getFieldValue('id')),
      menuName: form.getFieldValue('title'),
      orderNum:parseInt(form.getFieldValue('orderNum'))
    }
    if (id) {
      updateCatalogApi({ ...params, parentId: parseInt(parentItem.pid)||0}).then((res: any) => {
        if(res.code==200){
          message.success('编辑成功！');
          refreshData();
          handleCancel();
        }
        else{
          message.error(res.msg);
        }
      });
    } else {
      addCatalogApi({...params, parentId: parentId || 0}).then((res: any) => {
        if(res.code==200){
          message.success('新增成功！');
          refreshData();
          handleCancel();
        }
        else{
          message.error(res.msg);
        }
      });
    }
  };
  useEffect(() => {
    // 编辑状态下表单赋值
    if (editItem.id) {
      form.setFieldsValue({
        ...editItem,
        menuName: editItem.title,
      });
    }
  }, [editItem, form]);
  //系统菜单类型
  const onChange = (e: RadioChangeEvent) => {
    menuType=e.target.value;//菜单1，目录0
    setValue(e.target.value);
  };
  return (
    <Modal
      width={800}
      forceRender //关联form
      title={editItem.id ? '编辑系统菜单' : '新增菜单'}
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
            <Form.Item label="系统菜单类型" name="menuType" rules={[{ required: true }]}>
              <Radio.Group onChange={onChange} value={value}>
                <Radio value={'M'}>目录</Radio>
                <Radio value={'C'}>菜单</Radio>
            </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="排序编号"
              name="orderNum"
              rules={[{ pattern: /^[0-9]\d*$/, message: '请输入数字',required: true }]}
            >
              <Input style={{ width: '250px' }} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="菜单名称" name="title" rules={[{ required: true }]}>
              <Input style={{ width: '250px' }} />
            </Form.Item>
          </Col>
          {/* 菜单没有图标 菜单1 目录0*/}
          { value== 'M'?
            <Col span={12}>
              <Form.Item label="图标" name="icon" rules={[{ required: true }]}>
                <Input style={{ width: '250px' }} />
              </Form.Item>
            </Col>
            :null}
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="路由" name="path" rules={[{ required: true }]}>
              <Input style={{ width: '626px' }} />
            </Form.Item>
          </Col>
        </Row>
        {/* 目录没有组件 */}
        { value== 'C'?
          <Row>
            <Col span={12}>
              <Form.Item label="组件" name="component" rules={[{ required: true }]}>
                <Input style={{ width: '626px' }} />
              </Form.Item>
            </Col>
          </Row>
          :null}
     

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
