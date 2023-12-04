/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-02-20 18:26:07
 * @LastEditTime: 2023-08-11 15:11:57
 */
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import { Button, Modal, Form, Input, Select, Row, Col, message } from 'antd';
import React, { useRef, useState, useEffect } from 'react';
import Bus from '@/utils/event'; // eventBus
import {
  getChildList,
  addCompany,
  deleteCompany,
  updateCompany,
  saveFreightFarmRelation,
  saveFreightFarmRelationList,
  queryAllRegion,
} from '@/services/Freight';
import { history } from 'umi'; // 路由跳转
import { ExclamationCircleOutlined } from '@ant-design/icons';
import AssociatedFarmModal from './components/AssociatedFarmModal';
// import { useCallbackState } from '@/utils/utils';
import { PAGE_PROPS } from '@/utils/common';

type GithubIssueItem = {
  depName: string;
  depId: string;
  type: string;
  state: string;
  addr: string;
  createTime: string;
};

const { TextArea } = Input;
const { confirm } = Modal;

export default () => {
  const actionRef = useRef<ActionType>();
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false); //表格Loading
  const [companyId, setCompanyId] = useState(''); // tree传过来的
  const [companyName, setCompanyName] = useState(''); // tree传过来的
  const [form] = Form.useForm();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [operateType, setOperateType] = useState('新增');
  const [originValues, setOriginValues] = useState({});
  const [selectItem, setSelectItem] = useState({}); //关联猪场行数据
  const [associatedFarmVisible, setAssociatedFarmVisible] = useState(false); //关联猪场弹窗
  const [regionList, setRegionList] = useState([]); //所属大区下拉

  // 关联猪场
  const associatRecord = (record: any) => {
    setSelectItem(record);
    setAssociatedFarmVisible(true);
  };

  const onSelectChange = (newSelectedRowKeys: React.Key[], selectedRows: []) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(selectedRows);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };
  // 获取主数据
  const getTableData = (_companyId?: string, pageProps?: any) => {
    const prop = pageProps?.[0];
    // 查询条件删除前后多余空格
    for (let key in prop) {
      prop[key] = typeof prop[key] === 'string' ? prop[key].trim() : prop[key];
    }
    setLoading(true);
    const params = {
      ...prop,
      depId: companyId || _companyId,
    };
    getChildList(params)
      .then((res: any) => {
        if (res.code == 200) {
          setTableData(res.rows);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 重置
  const handleReset = () => {};
  // 弹窗操作
  const add = () => {
    if (companyId) {
      setOperateType('新增');
      setOriginValues({ fatherDepName: companyName });
      form.setFieldsValue({
        fatherDepName: companyName,
      });
      showModal();
    } else {
      message.warning('请选择左侧节点再进行新增操作，即为选择的节点新增关联数据');
    }
  };
  const edit = () => {
    if (selectedRowKeys.length != 1) {
      message.warning('请选择一条数据进行修改');
      return;
    }
    setOperateType('修改');
    setOriginValues(selectedRows[0]);
    form.setFieldsValue({
      ...selectedRows[0],
    });
    showModal();
  };
  const batchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请至少选择一条数据进行删除');
      return;
    } else {
      confirm({
        title: '确认删除吗?',
        icon: <ExclamationCircleOutlined />,
        // okType: 'danger',
        onOk() {
          deleteCompany({ depList: selectedRowKeys }).then((res: any) => {
            if (res.code == 200) {
              message.success('删除成功');
              initPage();
            } else {
              message.error(res.msg || '删除失败');
            }
          });
        },
      });
    }
  };
  // 批量更新
  const batchUpdate = () => {
    confirm({
      title: '确认批量更新吗?',
      icon: <ExclamationCircleOutlined />,
      onOk() {
        saveFreightFarmRelationList().then((res: any) => {
          if (res.code === 200) {
            message.success('批量更新成功');
            initPage();
          } else {
            message.error(res.msg || '批量更新失败');
          }
        });
      },
    });
  };
  const showModal = () => {
    setIsModalOpen(true);
  };
  const handleOk = () => {
    setIsModalOpen(false);
  };
  const handleCancel = () => {
    setIsModalOpen(false);
    // 清除校验
    form.resetFields();
    form.setFieldsValue({
      depId: '',
      depName: '',
      addr: '',
      code: '',
      status: '',
      superiorId: '',
      fatherDepName: '',
      type: '',
    });
  };
  const initPage = () => {
    actionRef.current.reload();
    getTableData();
    setSelectedRows([]);
    setSelectedRowKeys([]);
    Bus.emit('refreshTree');
  };
  // 表单操作
  const onSubmit = (values: any) => {
    const { regionId } = values;
    const currentRegion = regionList.find((it: any) => it.id == regionId);
    if (operateType === '新增') {
      const params = {
        superiorId: companyId,
        regionName: currentRegion?.regionName,
        ...values,
      };

      addCompany(params).then((res: any) => {
        if (res.code == 200) {
          handleCancel();
          initPage();
        }
      });
    } else {
      const params = {
        depId: originValues.depId,
        regionName: currentRegion?.regionName,
        ...values,
      };

      updateCompany(params).then((res: any) => {
        if (res.code == 200) {
          handleCancel();
          initPage();
        }
      });
    }
  };
  const onSubmitFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo);
  };
  const validateMessages = {
    required: '${label}必填',
  };
  const getAllRegion = () => {
    queryAllRegion().then((res: any) => {
      if (res.code === 200) {
        setRegionList(res.data || []);
      } else {
        setRegionList([]);
      }
    });
  };
  useEffect(() => {
    Bus.on('sendCompanyId', (data) => {
      setCompanyId(data.companyId);
      setCompanyName(data.companyName);
      actionRef.current?.reset();
      getTableData(data.companyId);
      getAllRegion();
    });
  }, []);
  // 查看结算
  const viewRecord = (record: any) => {
    const { depId, depName } = record;
    history.push({
      pathname: '/expense/customer',
      query: { depId, depName },
    });
  };

  const columns: ProColumns<GithubIssueItem>[] = [
    {
      title: '公司名称',
      dataIndex: 'depName',
      ellipsis: true,
    },
    {
      title: '公司编码',
      dataIndex: 'code',
      ellipsis: true,
      search: false,
    },
    {
      title: '类型',
      dataIndex: 'type',
      valueType: 'select',
      valueEnum: {
        '0': {
          text: '天邦体系之内',
        },
        '1': {
          text: '天邦体系之外',
        },
      },
      renderText: (text: any, record) => {
        const mp = {
          '0': '体系内',
          '1': '体系外',
        };
        return <span>{mp[text]}</span>;
      },
    },
    {
      title: '地址',
      dataIndex: 'addr',
      search: false,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: {
        '-1': {
          text: '关闭',
          status: 'Error',
        },
        '0': {
          text: '正常',
          status: 'Success',
        },
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTimeRange',
      colSize: 2,
      search: {
        transform: (value) => {
          return {
            createTimeBegin: value[0],
            createTimeEnd: value[1],
          };
        },
      },
      render: (text: any, record) => {
        return <span>{record.createTime}</span>;
      },
    },
    {
      title: '操作',
      valueType: 'option',
      key: 'option',
      align: 'center',
      render: (text, record, _, action) => {
        return (
          <>
            {/* <Button type="link" onClick={() => viewRecord(record)}>
              查看结算
            </Button> */}
            <Button type="link" onClick={() => associatRecord(record)}>
              关联猪场
            </Button>
          </>
        );
      },
    },
  ];

  const associatedFarmProps = {
    associatedFarmVisible,
    selectItem,
    initPage,
    setAssociatedFarmVisible,
  };
  return (
    <>
      {/* 关联猪场 */}
      {associatedFarmVisible ? <AssociatedFarmModal {...associatedFarmProps} /> : ''}
      <ProTable<GithubIssueItem>
        columns={columns}
        actionRef={actionRef}
        cardBordered
        loading={loading}
        rowSelection={rowSelection}
        dataSource={tableData}
        onSubmit={(...args) => getTableData('', args)}
        onReset={handleReset}
        /* request={async (params) => {
          const { current } = params;
          delete params.current;
          const new_params = {
            ...params,
            depId: companyId,
            pageNum: current,
          };
          const result: any = await getChildList(new_params);
          return {
            data: result.rows,
            success: true,
            total: result.total,
          };
        }} */
        editable={{
          type: 'multiple',
        }}
        rowKey="depId"
        search={{
          labelWidth: 'auto',
        }}
        options={{
          setting: {
            listsHeight: 400,
          },
        }}
        pagination={{ ...PAGE_PROPS }}
        dateFormatter="string"
        toolBarRender={() => [
          <Button key="button" type="primary" onClick={add}>
            新建
          </Button>,
          <Button key="button" type="primary" onClick={edit}>
            修改
          </Button>,
          <Button key="button" danger onClick={batchDelete}>
            删除
          </Button>,
          <Button key="button" type="primary" onClick={batchUpdate}>
            批量更新
          </Button>,
        ]}
      />
      {isModalOpen && (
        <Modal
          title={`${operateType}运费归属`}
          visible={isModalOpen}
          // onOk={handleOk}
          onCancel={handleCancel}
          width={800}
          footer={null}
          destroyOnClose={true}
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
            initialValues={originValues}
            validateMessages={validateMessages}
          >
            <Row>
              <Col span={24}>
                <Form.Item
                  label="所属节点"
                  name="fatherDepName"
                  rules={[{ required: true }]}
                  style={{ marginLeft: '-190px' }}
                >
                  <Input disabled={true} />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={24}>
                <Form.Item
                  label="公司名称"
                  name="depName"
                  rules={[{ required: true }]}
                  style={{ marginLeft: '-190px' }}
                >
                  <Input maxLength={50} showCount={true} />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={12}>
                <Form.Item label="状态" name="status" rules={[{ required: true }]}>
                  <Select
                    options={[
                      {
                        value: '0',
                        label: '正常',
                      },
                      {
                        value: '-1',
                        label: '关闭',
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="类型" name="type" rules={[{ required: true }]}>
                  <Select
                    options={[
                      {
                        value: '0',
                        label: '体系内',
                      },
                      {
                        value: '1',
                        label: '体系外',
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={12}>
                <Form.Item label="所属部门/大区" name="regionId">
                  <Select>
                    {regionList.map((it: any) => {
                      return (
                        <Select.Option value={it.id} key={it.id} labelInValue>
                          {it.regionName}
                        </Select.Option>
                      );
                    })}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={24}>
                <Form.Item
                  label="公司编码"
                  name="code"
                  rules={[{ required: true }]}
                  style={{ marginLeft: '-190px' }}
                >
                  <Input maxLength={50} showCount={true} />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={24}>
                <Form.Item label="地址" name="addr" style={{ marginLeft: '-190px' }}>
                  <Input maxLength={500} showCount={true} />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={24}>
                <Form.Item label="备注信息" name="remark" style={{ marginLeft: '-190px' }}>
                  <TextArea maxLength={2000} showCount={true} />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={24}>
                <Form.Item wrapperCol={{ offset: 10, span: 16 }}>
                  <Button type="primary" htmlType="submit" key="submit">
                    保存
                  </Button>
                  <Button
                    style={{ marginLeft: '40px' }}
                    htmlType="button"
                    key="cancel"
                    onClick={handleCancel}
                  >
                    关闭
                  </Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>
      )}
    </>
  );
};
