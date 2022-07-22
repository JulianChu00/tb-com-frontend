/*
 * @fileTile: 新增/编辑角色
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2022-07-13 13:33:03
 */

import React, { useState, useEffect } from 'react';
import { Radio, Select,Tree, Checkbox,DatePicker, Modal, Form, Row, Col, Input, message, Button } from 'antd';
import styles from '@/pages/commonStyle.less';
import type { CheckboxValueType } from 'antd/es/checkbox/Group';
import { addRoleApi, updateRoleApi,catalogListApi } from '@/services/System';
import {getMomentDate,getKey } from '@/utils/utils';
import type { DatePickerProps } from 'antd/es/date-picker';

const { TextArea } = Input;
interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
}
//菜单
interface CatalogType {
  title: string,
  id: string
}

const AddForm: React.FC<addFromProps> = (props) => {
  const { refreshData, addFormVisible, setAddFormVisible, editItem, setEditItem } = props;
  const [catalogApi, setCatalogApi] = useState<CatalogType[]>([]) //点击按钮
  const [form] = Form.useForm();
  //获取菜单数据
const queryMenus = (params: any) => {
  catalogListApi(params).then((res: any) => {
      if (res.code === 200) {
        setCatalogApi(res.data)
      } else {
        setCatalogApi([])
      }
  })
}
  useEffect(()=>{
    queryMenus({})
  },[])
  const [loading, setLoading] = useState(false) 
  const datas=JSON.parse(JSON.stringify(catalogApi).replaceAll(/id/g,'key'))
  
  
//角色关联菜单
  const roleMenuIds=editItem.menuIds==null?[]:editItem.menuIds.map(String)//每条数据关联的菜单，把数字转为字符串
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>(roleMenuIds);//（受控）选中复选框的树节点
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>();//(受控)设置选中的树节点
  const [autoExpandParent, setAutoExpandParent] = useState<boolean>(true);//是否自动展开父节点
  
  //展开/收起节点时触发
  const onExpand = (expandedKeysValue: React.Key[]) => {
    console.log('onExpand', expandedKeysValue);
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

//其余信息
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
      roleSort,
      createTime,
      roleName,
      status,
      roleKey,
      remark,
    } = values;
    const { roleId } = editItem;
    let params = {
      roleSort,
      roleName,
      roleKey,
      status,
      remark,
      menuIds: resultChecked,
      createTime: changeTime?changeTime:oldTime,
    };
    if (roleId) {
      updateRoleApi({ ...params, roleId: roleId, 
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
      addRoleApi(params).then((res: any) => {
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
  const onChange = (
    value: DatePickerProps['value'],
    dateString: string,
  ) => {
    changeTime=dateString;

  };
  
  const onOk = (value: DatePickerProps['value']) => {
    console.log('onOk: ', value);
  };

  //角色关联菜单
  const [checkedA, setCheckedA] = useState<React.Key[]>([0,2,1]);
  const plainOptions = [
    // '展开/折叠', '全选/全不选',
    '父子联动'];
  const onLinkMeanuChange = (checkedValues: CheckboxValueType[]) => {
    console.log('checked', checkedValues);
    // checkedA[0]=checkedValues.includes('展开/折叠')? 1:0;
    // checkedA[1]=checkedValues.includes('全选/全不选')? 1:0;
    checkedA[2]=checkedValues.includes('父子联动')? 1:0;
  };
  return (
    <Modal
      width={800}
      title={editItem.roleId ? '编辑角色' : '新增角色'}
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
              label="角色序号"
              name="roleSort"

            >
               <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="角色名称"
              name="roleName"
              rules={[{ required: true }]}
            >
               <Input />
            </Form.Item>
          </Col>
        </Row>
      <Row>
          <Col span={12}>
            <Form.Item
              label="状态"
              name="status"
              rules={[{ required: true }]}
            >
              <Radio.Group >
                <Radio value='0'>正常</Radio>
                <Radio value='1'>停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="角色key"
              name="roleKey"
              rules={[{ required: true }]}
            >
               <Input />
            </Form.Item>
          </Col>
        </Row>
        {editItem.roleId?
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
            <Form.Item label="角色关联菜单" name="linkMenu" 
            style={{marginLeft: '-190px'}}
            className={styles.textarea}
            >
              <Checkbox.Group options={plainOptions}
              style={{marginBottom: '10px',marginTop:'5px'}}
              defaultValue={['父子联动']} 
              onChange={onLinkMeanuChange} />
              {datas?.length>0?(
                 <Tree
                    checkable//节点前添加复选框
                    onExpand={onExpand}//展开/收起节点时触发
                    autoExpandParent={autoExpandParent}//是否自动展开父节点
                    onCheck={onCheck}//点击复选框触发
                    checkedKeys={
                      // checkedA[1]==1?getKey(datas):checkedA[1]==0?[]:
                      checkedKeys}
                    onSelect={onSelect}//点击树节点触发
                    selectedKeys={selectedKeys}
                    // expandedKeys={checkedA[0]==1?datas.map(item=>item.key):[]}//展开与否
                    treeData={datas}//数据，key唯一
                    showLine={true}//连接线
                    checkStrictly={checkedA[2]==1?false:true}
                    defaultExpandParent={false}
                  /> 
              ):null}
            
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
