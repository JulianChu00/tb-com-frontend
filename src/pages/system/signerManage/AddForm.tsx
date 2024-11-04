/*
 * @fileTile: 新增/编辑用户
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2024-11-04 09:13:56
 */

import React, { useState } from 'react';
import { Radio, Select, Modal, Form, Row, Col, Input, message, Button, Switch } from 'antd';
import { addSigner, updateSigner } from '@/services/System';
import CustomCascader from '@/components/CascaderCustom';

const { Option } = Select;
interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
  deptList: [];
  allLevelLoadingFactory: [];
  typeList: any;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const {
    refreshData,
    deptList,
    addFormVisible,
    setAddFormVisible,
    editItem,
    setEditItem,
    typeList,
    allLevelLoadingFactory,
  } = props;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [deptParams, setDeptParams] = useState({});

  const handleCancel = () => {
    setAddFormVisible(false);
    setEditItem({});
    setLoading(false);
  };
  const changeUnloadingFarm = (option: any) => {
    let params: any = {};
    if (option.length === 3) {
      const dept = option[1];
      const child = option[2];
      params.deptCode = dept.value;
      params.deptName = dept.label;
      params.childDeptCode = child.value;
      params.childDeptName = child.label;
    } else if (option.length == 2) {
      const dept = option[1];
      params.deptCode = dept.value;
      params.deptName = dept.label;
      params.childDeptCode = '';
      params.childDeptName = '';
    } else if (option.length === 1) {
      const value = option[0].value;
      const label = option[0].label;
      if (value.indexOf('add') > -1) {
        params.deptCode = '-1';
        params.deptName = label;
      }
    }
    setEditItem({
      ...editItem,
      ...params,
    });
  };
  const onFinish = async (values: any) => {
    setLoading(true);
    const { specialFlag, regionId, ...rest } = values;
    const { deptCode, deptName, childDeptCode, childDeptName } = editItem;
    const region = deptList.find((it) => it.deptId === regionId);
    const params = {
      ...rest,
      regionId,
      deptCode,
      deptName,
      childDeptCode,
      childDeptName,
      specialFlag: specialFlag ? 1 : 0,
      regionName: region.deptName,
    };

    const { id } = editItem;
    if (id) {
      updateSigner({ ...params, id })
        .then((res: any) => {
          if (res.code == 200) {
            message.success('编辑成功！');
            refreshData();
            handleCancel();
          } else {
            message.error(res.msg);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      addSigner({
        ...params,
      })
        .then((res: any) => {
          if (res.code == 200) {
            message.success('新增成功！');
            refreshData();
            handleCancel();
          } else {
            message.error(res.msg);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };
  return (
    <Modal
      width={800}
      title={editItem.id ? '编辑用户' : '新增用户'}
      footer={null}
      destroyOnClose={true}
      visible={addFormVisible}
      onCancel={handleCancel}
    >
      <Form
        labelCol={{
          span: 6,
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
            <Form.Item label="大区" name="regionId" rules={[{ required: true }]}>
              <Select disabled={editItem.id}>
                {deptList.map((it) => {
                  return (
                    <Option key={it.deptId} value={it.deptId}>
                      {it.deptName}
                    </Option>
                  );
                })}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="选择部门" name="deptCode" rules={[{ required: true }]}>
              <CustomCascader
                newValue={{
                  label: editItem.childDeptName ? editItem.childDeptName : editItem.deptName,
                  value: editItem.childDeptCode ? editItem.childDeptCode : editItem.deptCode,
                }}
                options={allLevelLoadingFactory}
                placeholder="请选择或模糊搜索"
                addplaceholder="手动录入选项"
                changeOnSelect
                onChange={(value, option) => changeUnloadingFarm(option)}
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="用户名称"
              name="farmer"
              rules={[
                {
                  required: true,
                  message: '不可与已存在账号重复',
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="手机号"
              name="farmerPhone"
              rules={[
                {
                  // 手机号码正则匹配式
                  pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
                  message: '请输入正确格式手机号且不可与已存在手机号重复',
                  required: true,
                },
              ]}
            >
              <Input disabled={editItem.id} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="用户类型"
              name="type"
              rules={[
                {
                  required: true,
                },
              ]}
              style={{ marginBottom: 8 }}
            >
              <Select>
                {typeList.map((it: any) => {
                  return (
                    <Option key={it.value} value={it.value}>
                      {it.label}
                    </Option>
                  );
                })}
              </Select>
            </Form.Item>
            <div style={{ color: 'red', paddingLeft: 100 }}>
              说明：切换用户类型会清理原绑定的养户或者技术员信息，请注意需要重新关联！
            </div>
          </Col>
          <Col span={12}>
            <Form.Item label="状态" name="state" style={{ marginBottom: 8 }}>
              <Radio.Group disabled={editItem.id}>
                <Radio value={0}>正常</Radio>
                <Radio value={1}>停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              label="是否特殊养户/猪场负责人"
              name="specialFlag"
              valuePropName="checked"
              style={{ marginBottom: 0 }}
            >
              <Switch />
            </Form.Item>
            <span style={{ color: '#2586FF', position: 'absolute', left: 250, top: 6 }}>
              说明：特殊养户是可以同时多猪场或家庭农场进行签收和管理
            </span>
          </Col>
        </Row>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button loading={loading} type="primary" htmlType="submit" style={{ marginRight: 5 }}>
            保存
          </Button>
          <Button onClick={handleCancel}>关闭</Button>
        </div>
      </Form>
    </Modal>
  );
};
export default AddForm;
