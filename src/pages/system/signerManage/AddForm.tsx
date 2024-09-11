/*
 * @fileTile: 新增/编辑用户
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2024-09-10 17:13:54
 */

import React, { useState, useEffect } from 'react';
import { Radio, Select, Tree, Modal, Form, Row, Col, Input, message, Button, Cascader } from 'antd';
import styles from '@/pages/commonStyle.less';
import { UsersUpdate, UsersAdd } from '@/services/System';
import UserTreeSelect from '../userManage/treeSelect';
import { getEncryptKey } from '@/services/User';
import { encryption } from '@/utils/utils';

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

  const handleCancel = () => {
    setAddFormVisible(false);
    setEditItem({});
    setLoading(false);
  };
  const onFinish = async (values: any) => {
    setLoading(true);
    const {
      userName,
      nickName,
      phonenumber,
      sex,
      status,
      remark,
      deptName,
      // password,
      email,
      userType,
    } = values;
    let params = {
      userName,
      nickName,
      deptName: deptName[0].label,
      deptId: deptName[0].id,
      phonenumber,
      sex,
      status,
      remark,
      email,
      userType,
      // deptId: selectDeptId==''? oldDeptId:parseInt(selectDeptId),
    };
    const { userId } = editItem;
    if (userId) {
      UsersUpdate({ ...params, userId: userId })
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
      const { data } = await getEncryptKey({});
      UsersAdd({
        ...params,
        password: encryption(data, phonenumber),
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
            <Form.Item label="选择部门" name="deptName" rules={[{ required: true }]}>
              {/* <Select>
                {deptList.map((it: any) => {
                  return (
                    <Option key={it.deptId} value={it.deptId}>
                      {it.deptName}
                    </Option>
                  );
                })}
              </Select> */}
              <Cascader
                options={allLevelLoadingFactory}
                // onChange={(value, option) => changeUnloadingFarm(option)}
                placeholder="选择或模糊搜索"
                showSearch
                changeOnSelect
                multiple={false}
                maxTagCount={1}
                showCheckedStrategy="SHOW_CHILD"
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
            <Form.Item label="状态" name="state">
              <Radio.Group>
                <Radio value="0">正常</Radio>
                <Radio value="1">停用</Radio>
              </Radio.Group>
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
