/*
 * @fileTile: 新增/编辑用户
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2023-09-06 16:22:29
 */

import React, { useState, useEffect } from 'react';
import { Radio, Select, Tree, Modal, Form, Row, Col, Input, message, Button } from 'antd';
import styles from '@/pages/commonStyle.less';
import { UsersUpdate, UsersAdd } from '@/services/System';
import UserTreeSelect from './treeSelect';
import { getEncryptKey } from '@/services/User';
import { encryption } from '@/utils/utils';

const { TextArea } = Input;
const { Option } = Select;
interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
  userRoleApi: [];
  rolesApi: [];
  userTypeList: any;
}
//角色
interface RoleType {
  roleId: string;
  roleName: string;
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
    addFormVisible,
    setAddFormVisible,
    editItem,
    setEditItem,
    userRoleApi,
    rolesApi,
    userTypeList,
  } = props;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [roleApi, setRoleApi] = useState<RoleType[]>(rolesApi); //点击按钮
  const new_userRoleApi = editItem.userId ? userRoleApi : [];
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>(new_userRoleApi); //（受控）选中复选框的树节点
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]); //(受控)设置选中的树节点
  const [autoExpandParent, setAutoExpandParent] = useState<boolean>(true); //是否自动展开父节点

  //展开/收起节点时触发
  const onExpand = (expandedKeysValue: React.Key[]) => {
    setAutoExpandParent(false);
  };
  //点击复选框触发
  const onCheck = (checkedKeysValue: React.Key[]) => {
    setCheckedKeys(checkedKeysValue);
  };
  const resultChecked = checkedKeys['checked']
    ? checkedKeys['checked'].map(Number)
    : checkedKeys.map(Number);

  //点击树节点触发
  const onSelect = (selectedKeysValue: React.Key[], info: any) => {
    setSelectedKeys(selectedKeysValue);
  };
  let selectDeptId = '';
  const oldDeptId = editItem.deptId;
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
      roleIds: resultChecked, //返回的角色的id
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
  // useEffect(()=>{
  //   queryRoles({})
  // },[])

  //获取角色数据
  // const queryRoles = (params: any) => {
  //   roleListApi(params).then((res: any) => {
  //       if (res.success == true) {
  //         setRoleApi(res.data)
  //       } else {
  //         setRoleApi([])
  //       }
  //   })
  // }

  const datas = JSON.parse(JSON.stringify(roleApi).replaceAll(/roleId/g, 'key'));
  const new_data = JSON.parse(JSON.stringify(datas).replaceAll(/roleName/g, 'title'));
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
              <UserTreeSelect
                showSearch={true}
                placeholder={editItem.dept == null ? '请选择用户的部门' : editItem.dept.deptName}
                onChange={(val: []) => {
                  selectDeptId = val[val.length - 1] == undefined ? '' : val[val.length - 1]['id'];
                }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="邮箱"
              name="email"
              rules={[
                {
                  pattern: /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/,
                  message: '请输入正确格式邮箱且不可与已存在邮箱重复',
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="登录账号"
              name="userName"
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
              label="用户名称"
              name="nickName"
              rules={[
                {
                  required: true,
                  message: '不可与已存在名称重复',
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="手机号"
              name="phonenumber"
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
            <Form.Item label="用户性别" name="sex">
              <Select>
                <Option value="1">女</Option>
                <Option value="0">男</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row>
          {/* {editItem.userId?null:
          <Col span={12}>
            <Form.Item
              label="密码"
              name="password"
              rules={[
                {
                  required: true,
                  message: '请输入你的密码',
                },
              ]}
            >
              <Input.Password />
            </Form.Item>
          </Col>} */}
          <Col span={12}>
            <Form.Item label="状态" name="status">
              <Radio.Group>
                <Radio value="0">正常</Radio>
                <Radio value="1">停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="用户类型"
              name="userType"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Select>
                {getUserType(userTypeList).map((it: any) => {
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
        <Row>
          <Col span={24}>
            <Form.Item
              label="用户关联角色"
              name="linkRoles"
              style={{ marginLeft: '-190px' }}
              className={styles.textarea}
            >
              <Tree
                checkable //节点前添加复选框
                onExpand={onExpand} //展开/收起节点时触发
                autoExpandParent={autoExpandParent} //是否自动展开父节点
                onCheck={onCheck} //点击复选框触发
                checkedKeys={checkedKeys} //（受控）选中复选框的树节点
                onSelect={onSelect} //点击树节点触发
                selectedKeys={selectedKeys} //(受控)设置选中的树节点
                treeData={new_data} //数据，key唯一
                showLine={true} //连接线
                defaultExpandParent={false}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="备注" name="remark" className={styles.textarea}>
              <TextArea maxLength={1000} placeholder="备注（不超过1000字）" />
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
