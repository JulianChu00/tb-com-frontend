/*
 * @fileTile: 新增/编辑角色
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 15:10:50
 * @LastEditTime: 2023-03-01 12:21:59
 */

import React, { useState, useEffect } from 'react';
import { Radio, Tree, Checkbox, Modal, Form, Row, Col, Input, message, Button, Select } from 'antd';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import type { CheckboxValueType } from 'antd/es/checkbox/Group';
import styles from '@/pages/commonStyle.less';
import {
  addRoleApi,
  updateRoleApi,
  catalogListApi,
  getDictByType,
  getSelectedDeptByRoleId,
} from '@/services/System';

const { TextArea } = Input;
const CheckboxGroup = Checkbox.Group;
interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
  roleMenuApi: [];
}
//菜单
interface CatalogType {
  title: string;
  id: string;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const { refreshData, addFormVisible, setAddFormVisible, editItem, setEditItem, roleMenuApi } =
    props;

  const [catalogApi, setCatalogApi] = useState<CatalogType[]>([]); //点击按钮
  const [roleTypeList, setRoleTypeList] = useState([]); // 权限范围下拉
  const menuCheckStrictly =
    editItem.menuCheckStrictly !== undefined ? editItem.menuCheckStrictly : 1;
  const [form] = Form.useForm();
  const new_roleMenuApi = editItem.roleId ? roleMenuApi : [];
  const [loading, setLoading] = useState(false);
  const datas = JSON.parse(JSON.stringify(catalogApi).replaceAll(/id/g, 'key'));
  //角色关联菜单
  const roleMenuIds = new_roleMenuApi.map(String); //每条数据关联的菜单，把数字转为字符串
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>(roleMenuIds); //（受控）选中复选框的树节点
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>(); //(受控)设置选中的树节点
  const [autoExpandParent, setAutoExpandParent] = useState<boolean>(true); //是否自动展开父节点
  //角色关联菜单
  const [checkedA, setCheckedA] = useState<React.Key[]>([1]);
  const [purview, setPurview] = useState(editItem.dataScope);
  const [regionList, setRegionList] = useState([]);
  const [defaultRegion, setDefaultRegion] = useState([]);
  const [checkedList, setCheckedList] = useState<CheckboxValueType[]>();
  //获取菜单数据
  const queryMenus = (params: any) => {
    catalogListApi(params).then((res: any) => {
      if (res.code === 200) {
        setCatalogApi(res.data);
      } else {
        setCatalogApi([]);
      }
    });
  };
  // 获取权限范围数据字典
  const getRoleScopeDict = () => {
    getDictByType({ dictType: 'role_data_scope' }).then((res: any) => {
      if (res.code === 200) {
        const data = res.data;
        data.forEach((item: any) => {
          item.value = item.dictValue;
          item.label = item.dictLabel;
        });
        setRoleTypeList(data);
        // 新增时默认选中本部门

        const { roleId } = editItem;
        if(!roleId){
          form.setFieldsValue({
            dataScope: '3',
          });
        }
     
      } else {
        setRoleTypeList([]);
      }
    });
  };
  // 获取关联大区列表
  const getRegionList = () => {
    const roleId = editItem.roleId || '';
    getSelectedDeptByRoleId({ roleId }).then((res: any) => {
      if (res.code == 200) {
        const data = res.data;
        const defaultValue: any = []; // 已勾选数据
        data.forEach((item: any) => {
          item.label = item.deptName;
          item.value = item.deptId;
          if (item.selectFlag) {
            defaultValue.push(item.deptId);
          }
        });
        setRegionList(data);
        form.setFieldsValue({ deptIds: defaultValue });
        setDefaultRegion(defaultValue);
      }
    });
  };
  useEffect(() => {
    queryMenus({});
    getRoleScopeDict();
    getRegionList();
  }, []);

  //展开/收起节点时触发
  const onExpand = (expandedKeysValue: React.Key[]) => {
    setAutoExpandParent(false);
  };
  //点击复选框触发
  const onCheck = (checkedKeysValue: any, e: any) => {
    // 选中的父节点
    const checkedPkey = [...checkedKeysValue.checked, e.node.pkey];
    setCheckedKeys([...new Set(checkedPkey)]);
    //checkedKeysValue就是选的所有数据
  };
  const resultChecked = checkedKeys['checked']
    ? checkedKeys['checked'].map(Number)
    : checkedKeys.map(Number);
  // console.log(checkedKeys.map(Number),'父子联动时的id')
  // console.log(checkedKeys['checked'].map(Number),'不父子联动时的id')
  //点击树节点触发
  const onSelect = (selectedKeysValue: React.Key[], info: any) => {
    setSelectedKeys(selectedKeysValue);
  };
  // 手动选择数据权限-大区
  const selectRegion = (list: CheckboxValueType[]) => {
    setCheckedList(list);
  };

  //其余信息
  const handleCancel = () => {
    setAddFormVisible(false);
    setEditItem({});
    setLoading(false);
  };
  const onFinish = (values: any) => {
    setLoading(true);
    const { roleSort, roleName, status, roleKey, remark, dataScope, deptIds } = values;
    const { roleId } = editItem;
    let params = {
      roleSort,
      roleName,
      roleKey,
      status,
      remark,
      // menuIds: resultChecked,
      menuIds: checkedKeys,
      menuCheckStrictly: checkedA[0] == 1 ? true : false,
      dataScope,
      deptIds: deptIds || checkedList,
    };
    if (roleId) {
      updateRoleApi({ ...params, roleId: roleId }).then((res: any) => {
        if (res.code == 200) {
          message.success('编辑成功！');
          refreshData();
          handleCancel();
        } else {
          message.error(res.msg);
        }
      });
    } else {
      addRoleApi(params).then((res: any) => {
        if (res.code == 200) {
          message.success('新增成功！');
          refreshData();
          handleCancel();
        } else {
          message.error(res.msg);
        }
      });
    }
  };
  const plainOptions = ['父子联动'];
  const onLinkMeanuChange = (checkedValues: CheckboxValueType[]) => {
    checkedA[0] = checkedValues.includes('父子联动') ? 1 : 0;
  };
  const handleChangePurview = (val: any) => {
    setPurview(val);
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
            <Form.Item label="角色序号" name="roleSort" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="角色名称" name="roleName" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="状态" name="status" rules={[{ required: true }]}>
              <Radio.Group>
                <Radio value="0">正常</Radio>
                <Radio value="1">停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="角色key" name="roleKey" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="角色关联菜单" name="linkMenu" className={styles.textarea}>
              {/* 2023-03-01版本去掉，默认就是父子联动 */}
              {/* <Checkbox.Group
                options={plainOptions}
                style={{ marginBottom: '10px', marginTop: '5px' }}
                defaultValue={menuCheckStrictly == true ? ['父子联动'] : ['']}
                onChange={onLinkMeanuChange}
              /> */}
              {datas?.length > 0 ? (
                <Tree
                  checkable //节点前添加复选框
                  onExpand={onExpand} //展开/收起节点时触发
                  autoExpandParent={autoExpandParent} //是否自动展开父节点
                  onCheck={onCheck} //点击复选框触发
                  checkedKeys={checkedKeys}
                  onSelect={onSelect} //点击树节点触发
                  selectedKeys={selectedKeys}
                  treeData={datas} //数据，key唯一
                  showLine={true} //连接线
                  checkStrictly={true}
                  // checkStrictly={checkedA[0] == 1 ? false : true} //true父子不联动
                  defaultExpandParent={false}
                />
              ) : null}
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="权限范围" name="dataScope" rules={[{ required: true }]}>
              <Select onChange={handleChangePurview} options={roleTypeList} />
            </Form.Item>
            <Form.Item
              label="数据权限"
              name="deptIds"
              rules={[{ required: form.getFieldValue('dataScope') == '2' ? true : false }]}
            >
              {purview === '1' ? (
                <span>全部数据权限</span>
              ) : purview === '3' ? (
                <span>默认为当前角色的账号配置的大区</span>
              ) : purview === '2' ? (
                // <p>请选择角色对应的大区数据权限</p> 这个不能放开，会导致设置值失效
                <CheckboxGroup options={regionList} value={checkedList} onChange={selectRegion} />
              ) : (
                ''
              )}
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
