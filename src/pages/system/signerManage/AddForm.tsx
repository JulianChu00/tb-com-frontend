/*
 * @fileTile: 新增/编辑用户
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2024-09-11 17:08:20
 */

import React, { useState, useEffect } from 'react';
import {
  Radio,
  Select,
  Tree,
  Modal,
  Form,
  Row,
  Col,
  Input,
  message,
  Button,
  Cascader,
  Switch,
} from 'antd';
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

const getUserType = (typeList: any) => {
  let data = [];
  for (let key in typeList) {
    data.push({
      value: key,
      label: typeList[key],
    });
  }
  return data;
};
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
    console.log(option, 'option');
    let params: any = {};
    if (option.length === 3) {
      const dept = option[1];
      const child = option[2];
      params.deptCode = dept.value;
      params.deptName = dept.label;
      params.childDeptCode = child.value;
      params.childDeptName = child.label;
    } else if (option == 2) {
      const dept = option[1];
      params.deptCode = dept.value;
      params.deptName = dept.label;
    }
    setDeptParams(params);
  };
  const onFinish = async (values: any) => {
    setLoading(true);
    const { specialFlag, deptCode, regionId, ...rest } = values;
    const region = deptList.find((it) => it.deptId === regionId);
    const params = {
      ...deptParams,
      ...rest,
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
            <Form.Item label="大区" name="regionId" rules={[{ required: true }]}>
              <Select>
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
              {/* <Cascader
                options={allLevelLoadingFactory}
                onChange={(value, option) => changeUnloadingFarm(option)}
                placeholder="选择或模糊搜索"
                showSearch
                changeOnSelect
                multiple={false}
                maxTagCount={1}
                showCheckedStrategy="SHOW_CHILD"
              /> */}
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
                  pattern:
                    /^(?:(?:\+|00)86)?1(?:(?:3[\d])|(?:4[5-79])|(?:5[0-35-9])|(?:6[5-7])|(?:7[0-8])|(?:8[\d])|(?:9[189]))\d{8}$/,
                  message: '请输入正确格式手机号且不可与已存在手机号重复',
                  required: true,
                },
              ]}
            >
              <Input />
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
          </Col>
          <Col span={12}>
            <Form.Item label="状态" name="state">
              <Radio.Group>
                <Radio value={0}>正常</Radio>
                <Radio value={1}>停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="是否特殊养户" name="specialFlag" valuePropName="checked">
              <Switch />
            </Form.Item>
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
