/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-09-19 09:26:44
 * @LastEditTime: 2024-06-06 15:59:51
 */
import { getAllRegionList } from '@/services/Common';
import { Button, Col, Form, Input, Modal, Row, Select, Space, message } from 'antd';
import React, { useEffect, useState } from 'react';
import _ from 'lodash';
import ReactQuill from 'react-quill';
import 'quill/dist/quill.snow.css';
import { addBizParam, editBizParam } from '@/services/System';

export default function AddForm(props: any) {
  const [form] = Form.useForm();
  const [deptList, setDeptList] = useState([]);

  const { setEditItem, addFormVisible, setAddFormVisible, refreshData, editItem,dataSourceOptions } = props;

  const handleCancel = () => {
    form.resetFields();
    setAddFormVisible(false);
    setEditItem({});
  };
  const getDeptList = () => {
    getAllRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data);
      }
    });
  };
  // 编辑时回显表单
  const setFormData = () => {
    if (editItem && editItem.id) {
      form.setFieldsValue({
        ...editItem,
      });
    }
  };
  useEffect(() => {
    getDeptList();
    setFormData();
  }, []);
  const getTitle = () => {
    let title = '新增';
    if (editItem && editItem.id) {
      title = '编辑';
    }
    return title;
  };
  const getNewStr = (str: string) => {
    if(!str) return ''
    const replacements = {
      '<p>': '<div>',
      '</p>': '</div>',
    };

    const regex = new RegExp(Object.keys(replacements).join('|'), 'gi');
    const newStr = str.replace(regex, function (matched) {
      return replacements[matched];
    });
    return newStr;
  };
  const onFinish = (values: any) => {
    const { relRegionId, remark, ...rest } = values;
    const currentRegion = deptList.find((it: any) => it.deptId == relRegionId);
    const formAction = editItem && editItem.id ? editBizParam : addBizParam;
    const params = {
      ...rest,
      relRegionId,
      relRegionName: currentRegion?.deptName || '',
      remark: getNewStr(remark),
    };
    if (editItem && editItem.id) {
      params.id = editItem.id;
    }
    formAction({
      ...params,
    }).then((res: any) => {
      if (res.code !== 200) {
        message.error(`${getTitle()}失败` || res.msg);
        return;
      } else {
        message.success(`${getTitle()}成功`);
        refreshData();
        handleCancel();
      }
    });
  };
  return (
    <Modal
      title={`${getTitle()}参数`}
      width={800}
      visible={addFormVisible}
      footer={null}
      onCancel={handleCancel}
    >
      <Form
        form={form}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        onFinish={onFinish}
        autoComplete="off"
      >
        <Row>
          <Col span={12}>
            <Form.Item
              label="参数名称"
              name="paramName"
              rules={[{ required: true, message: '请输入参数名称' }]}
            >
              <Input maxLength={100} placeholder="请输入参数名称" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="参数值"
              name="paramValue"
              rules={[
                {
                  required: true,
                  message: '请输入参数值',
                },
              ]}
            >
              <Input placeholder="请输入参数值" maxLength={100} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="来源系统"
              name="dataSource"
              rules={[
                {
                  required: true,
                  message: '请选择来源系统',
                },
              ]}
            >
              <Select
                style={{ width: '100%' }}
                placeholder="请选择来源系统"
                options={dataSourceOptions}
                fieldNames={{
                  label:'dictLabel',
                  value:'dictValue'
                }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="关联大区" name="relRegionId">
              <Select
                allowClear
                style={{ width: '100%' }}
                showSearch
                placeholder="请选择大区"
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.deptName ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={deptList}
                fieldNames={{
                  label: 'deptName',
                  value: 'deptId',
                }}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24} push={3}>
            <Form.Item style={{ height: 200 }} label="" name="remark">
              <ReactQuill
                theme="snow"
                style={{ height: 160 }}
                key={form.getFieldValue('remark')}
                // 解决回显不更新问题
                value={form.getFieldValue('remark')}
                onChange={(value) => form.setFieldsValue({ remark: value })}
              />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item wrapperCol={{ offset: 10, span: 8 }}>
          <Space>
            <Button onClick={handleCancel}>取消</Button>
            <Button type="primary" htmlType="submit">
              确定
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}
