/*
 * @fileTile: 新增/编辑用户
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2022-07-14 16:38:20
 */

import React, { useState, useEffect } from 'react';
import { Radio, Select, DatePicker,Tree,Checkbox, Modal, Form, Row, Col, Input, message, Button } from 'antd';
import styles from '@/pages/commonStyle.less';
import { UsersUpdate, UsersAdd,roleListApi } from '@/services/System';
import type { CheckboxValueType } from 'antd/es/checkbox/Group';
import UserTreeSelect from './treeSelect';
import type { DatePickerProps } from 'antd/es/date-picker';
import {getMomentDate } from '@/utils/utils';

const { TextArea } = Input;
const { Option } = Select;
interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
}
//角色
interface RoleType {
  roleId: string,
  roleName: string
}

const AddForm: React.FC<addFromProps> = (props) => {
  const { refreshData, addFormVisible, setAddFormVisible, editItem, setEditItem } = props;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false)
  const [roleApi, setRoleApi] = useState<RoleType[]>([]) //点击按钮
  const userRoles=editItem.roleIds==null?[]:editItem.roleIds.map(String)//每条数据关联的菜单，把数字转为字符串

// const [expandedKeys, setExpandedKeys] = useState<React.Key[]>(['0-0-0', '0-0-1']);//(受控)展开指定的树节点
const [checkedKeys, setCheckedKeys] = useState<React.Key[]>(userRoles);//（受控）选中复选框的树节点
const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);//(受控)设置选中的树节点
const [autoExpandParent, setAutoExpandParent] = useState<boolean>(true);//是否自动展开父节点
 //展开/收起节点时触发
 const onExpand = (expandedKeysValue: React.Key[]) => {
  console.log('onExpand', expandedKeysValue);
  // setExpandedKeys(expandedKeysValue);
  setAutoExpandParent(false);
};
//点击复选框触发
const onCheck = (checkedKeysValue: React.Key[]) => {
  console.log('onCheck', checkedKeysValue);
  setCheckedKeys(checkedKeysValue);
  //checkedKeysValue就是选的所有数据
};
const resultChecked=checkedKeys['checked']?checkedKeys['checked'].map(Number):checkedKeys.map(Number)
  // console.log(checkedKeys.map(Number),'父子联动时的id')
  // console.log(checkedKeys['checked'].map(Number),'不父子联动时的id')

//点击树节点触发
const onSelect = (selectedKeysValue: React.Key[], info: any) => {
  console.log('onSelect', info);
  setSelectedKeys(selectedKeysValue);
};
  let selectDeptId=''
  const oldDeptId=editItem.deptId
  let changeTime=''
  const oldTime=editItem.createTime
  const handleCancel = () => {
    setAddFormVisible(false);
    setEditItem({});
    setLoading(false)

  };
  const onFinish = (values: any) => {
    setLoading(true)
    const {
      userName,
      nickName,
      phonenumber,
      sex,
      createTime,
      status,
      remark,
      deptName,
      password,
      email,
    } = values;
    let params = {
      userName,
      nickName,
      deptName,
      phonenumber,
      sex,
      createTime: changeTime?changeTime:oldTime,
      status,
      remark,
      password,
      email,
      deptId: selectDeptId==''? oldDeptId:parseInt(selectDeptId),
      roleIds: resultChecked//返回的角色的id
    };
    const { userId} = editItem;
    if (userId) {
      UsersUpdate({ ...params,userId:userId, 
      }).then((res: any) => {
        if(res.code==200){
          message.success('编辑成功！');
          refreshData();
          handleCancel();
        }
        else{
          message.error(res.msg)
        }
      });
    } else {
      UsersAdd(params).then((res: any) => {
        if(res.code==200){
          message.success('新增成功！');
          refreshData();
          handleCancel();
        }
        else{
          message.error(res.msg)
        }
      });
    }
  };
  console.log(editItem.deptName)
  const onChange = (
    value: DatePickerProps['value'],
    dateString: string,
  ) => {
    changeTime=dateString;

  };
  
  const onOk = (value: DatePickerProps['value']) => {
    console.log('onOk: ', value);
  };
  useEffect(()=>{
    queryRoles({})
  },[])

  //获取角色数据
const queryRoles = (params: any) => {
  roleListApi(params).then((res: any) => {
      if (res.success == true) {
        setRoleApi(res.data)
      } else {
        setRoleApi([])
      }
  })
}  

//用户关联角色
const [checkedA, setCheckedA] = useState<React.Key[]>([0,2,1]);
  // const rootId='all'
  const plainOptions = [
    // '展开/折叠', '全选/全不选',
  '父子联动'];
  const onLinkMeanuChange = (checkedValues: CheckboxValueType[]) => {
    console.log('checked', checkedValues);
    // checkedA[0]=checkedValues.includes('展开/折叠')? 1:0;
    // checkedA[1]=checkedValues.includes('全选/全不选')? 1:0;
    checkedA[2]=checkedValues.includes('父子联动')? 1:0;
  };
const datas=JSON.parse(JSON.stringify(roleApi).replaceAll(/roleId/g,'key'))
const new_data=JSON.parse(JSON.stringify(datas).replaceAll(/roleName/g,'title'))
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
              label="选择部门"
              name="deptName"
              rules={[{ required: true }]}
            >
              <UserTreeSelect
                showSearch={true}
                placeholder={editItem.dept==null?'请选择用户的部门':editItem.dept.deptName}
                onChange={(val: []) => {
                  selectDeptId=val[val.length-1]['id'];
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
            <Form.Item label="手机号" name="phonenumber"
              rules={[
                {
                  // 手机号码正则匹配式
                  pattern: /^(?:(?:\+|00)86)?1(?:(?:3[\d])|(?:4[5-79])|(?:5[0-35-9])|(?:6[5-7])|(?:7[0-8])|(?:8[\d])|(?:9[189]))\d{8}$/,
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
              label="用户性别"
              name="sex"
              rules={[{ required: true }]}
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
          </Col>
          <Col span={12}>
            <Form.Item label="状态" name="status">
              <Radio.Group >
                <Radio value='0'>正常</Radio>
                <Radio value='1'>停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
        </Row>
          {editItem.userId?
        <Row>
          <Col span={12}>
            <Form.Item
              label="创建时间"
              name="changeTime"
            >
              <DatePicker 
              defaultValue={getMomentDate(oldTime)}
               style={{ width: '100%' }} 
               showTime 
               onChange={onChange}
               onOk={onOk} />
            </Form.Item>
          </Col>
        </Row>
          :null}
          
          <Row>
          <Col span={24}>
            <Form.Item label="用户关联角色" name="linkRoles" 
            style={{marginLeft: '-190px'}}
            className={styles.textarea}
            >
              <Checkbox.Group options={plainOptions}
              style={{marginBottom: '10px',marginTop:'5px'}}
              defaultValue={['父子联动']} 
              onChange={onLinkMeanuChange} />
                 <Tree
                    checkable//节点前添加复选框
                    onExpand={onExpand}//展开/收起节点时触发
                    autoExpandParent={autoExpandParent}//是否自动展开父节点
                    onCheck={onCheck}//点击复选框触发
                    checkedKeys={checkedKeys}//（受控）选中复选框的树节点
                    //（注意：父子节点有关联，如果传入父节点 key，则子节点自动选中；相应当子节点 key 都传入，父节点也自动选中。
                    //当设置 checkable 和 checkStrictly，它是一个有checked和halfChecked属性的对象，并且父子节点的选中与否不再关联
                    onSelect={onSelect}//点击树节点触发
                    selectedKeys={selectedKeys}//(受控)设置选中的树节点
                    treeData={new_data}//数据，key唯一
                    // defaultSelectedKeys={checkedA[1]==1?[rootId]:checkedA[1]==0?[]:roleMenuIds}//默认选中的节点
                    showLine={true}//连接线
                    checkStrictly={checkedA[2]==1?false:true}
                    defaultExpandParent={false}
                  /> 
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
          <Button onClick={handleCancel}>关闭</Button>
        </div>
      </Form>
    </Modal>
  );
};
export default AddForm;
