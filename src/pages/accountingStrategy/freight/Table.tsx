import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import { Button, Modal, Form, Input, Select, Row, Col } from 'antd';
import Operation from 'antd/lib/transfer/operation';
import React, { useRef, useState } from 'react';
import request from 'umi-request';

type GithubIssueItem = {
  url: string;
  id: number;
  number: number;
  title: string;
  labels: {
    name: string;
    color: string;
  }[];
  state: string;
  comments: number;
  created_at: string;
  updated_at: string;
  closed_at?: string;
};

const { TextArea } = Input;

const columns: ProColumns<GithubIssueItem>[] = [
  {
    title: '公司名称',
    dataIndex: 'depName',
    ellipsis: true,
  },
  {
    title: '公司编码',
    dataIndex: 'depId',
    ellipsis: true,
    search: false,
  },
  {
    title: '类型',
    dataIndex: 'type',
    valueType: 'select',
    valueEnum: {
      open: {
        text: '天邦体系之内',
      },
      closed: {
        text: '天邦体系之外',
      },
    },
  },
  {
    title: '地址',
    dataIndex: 'address',
    search: false,
  },
  {
    title: '状态',
    dataIndex: 'status',
    valueType: 'select',
    valueEnum: {
      open: {
        text: '关闭',
        status: 'Error',
      },
      closed: {
        text: '正常',
        status: 'Success',
      },
    },
  },
  {
    title: '创建时间',
    dataIndex: 'created_at',
    valueType: 'dateRange',
    search: {
      transform: (value) => {
        return {
          startTime: value[0],
          endTime: value[1],
        };
      },
    },
  },
  {
    title: '操作',
    valueType: 'option',
    key: 'option',
    render: (text, record, _, action) => [<Button type="link">查看结算</Button>],
  },
];

export default () => {
  const actionRef = useRef<ActionType>();
  const [form] = Form.useForm();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [operateType, setOperateType] = useState('新增');
  const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
    console.log('selectedRowKeys changed: ', newSelectedRowKeys);
    setSelectedRowKeys(newSelectedRowKeys);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };
  // 弹窗操作
  const add = () => {
    setOperateType('新增');
    showModal();
  };
  const edit = () => {
    setOperateType('修改');
    showModal();
  };
  const showModal = () => {
    setIsModalOpen(true);
  };
  const handleOk = () => {
    setIsModalOpen(false);
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };
  // 表单操作
  const onSubmit = (values: any) => {
    console.log('Success:', values);
  };
  const onSubmitFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo);
  };
  return (
    <>
      <ProTable<GithubIssueItem>
        columns={columns}
        actionRef={actionRef}
        cardBordered
        rowSelection={rowSelection}
        request={async (params = {}, sort, filter) => {
          return request<{
            data: GithubIssueItem[];
          }>('https://proapi.azurewebsites.net/github/issues', {
            params,
          });
        }}
        editable={{
          type: 'multiple',
        }}
        columnsState={{
          persistenceKey: 'pro-table-singe-demos',
          persistenceType: 'localStorage',
          onChange(value) {
            console.log('value: ', value);
          },
        }}
        rowKey="id"
        search={{
          labelWidth: 'auto',
        }}
        options={{
          setting: {
            listsHeight: 400,
          },
        }}
        form={{
          // 由于配置了 transform，提交的参与与定义的不同这里需要转化一下
          syncToUrl: (values, type) => {
            if (type === 'get') {
              return {
                ...values,
                created_at: [values.startTime, values.endTime],
              };
            }
            return values;
          },
        }}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          onChange: (page) => console.log(page),
        }}
        dateFormatter="string"
        toolBarRender={() => [
          <Button key="button" type="primary" onClick={add}>
            新建
          </Button>,
          <Button key="button" type="primary" onClick={edit}>
            修改
          </Button>,
          <Button key="button" type="primary">
            删除
          </Button>,
        ]}
      />
      <Modal
        title={`${operateType}运费归属`}
        visible={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        width={800}
      >
        <Form
          name="basic"
          form={form}
          onFinish={onSubmit}
          onFinishFailed={onSubmitFailed}
          autoComplete="off"
          labelCol={{
            span: 8,
          }}
          wrapperCol={{
            span: 16,
          }}
          labelAlign="right"
          labelWrap
        >
          <Row>
            <Col span={24}>
              <Form.Item
                label="所属节点"
                name="node"
                rules={[{ required: true, message: '所属节点必填' }]}
                style={{marginLeft: '-190px'}}
              >
                <Input disabled={true} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item
                label="公司名称"
                name="name"
                rules={[{ required: true, message: '公司名称必填' }]}
                style={{marginLeft: '-190px'}}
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
                rules={[{ required: true, message: '状态必填' }]}
              >
                <Select
                  options={[
                    {
                      value: '正常',
                      label: '正常',
                    },
                    {
                      value: '关闭',
                      label: '关闭',
                    },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="类型" name="type" rules={[{ required: true, message: '类型必填' }]}>
                <Select
                  options={[
                    {
                      value: '体系内',
                      label: '体系内',
                    },
                    {
                      value: '体系外',
                      label: '体系外',
                    },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item
                label="公司编码"
                name="code"
                rules={[{ required: true, message: '公司编码必填' }]}
                style={{marginLeft: '-190px'}}
              >
                <Input maxLength={50} showCount={true} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item label="地址" name="address" style={{marginLeft: '-190px'}}>
                <Input maxLength={500} showCount={true} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item label="备注信息" name="remark" style={{marginLeft: '-190px'}}> 
                <TextArea />
              </Form.Item>
            </Col>
            {/* <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
            <Button type="primary" htmlType="submit">
              Submit
            </Button>
          </Form.Item> */}
          </Row>
        </Form>
      </Modal>
    </>
  );
};
