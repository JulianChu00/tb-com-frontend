import React, { useState, useRef, useEffect } from 'react';
import {
  Button,
  message,
  Space,
  Modal,
  Form,
  Row,
  Col,
  Input,
  Select,
  DatePicker,
  Switch,
} from 'antd';
import moment from 'moment';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import type { ProColumns } from '@ant-design/pro-components';
import { getFormatDate, getMomentDate } from '@/utils/utils';
import API from '@/services/Audit';
import styles from './styles.less';
// import lodash from 'lodash';
// const { cloneDeep } = lodash;
const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Option } = Select;

export default function Index() {
  const ref = useRef<ActionType>();
  const [form] = Form.useForm();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [auditTypeOptions, setAuditTypeOptions] = useState([]); // 审核类型
  const [optTypeOptions, setOptTypeOptions] = useState([]); // 操作类型
  const [auditStatusOptions, setAuditStatusOptions] = useState([]); // 审核状态
  const [selectedRowKeys, setSelectedRowKeys] = useState([]); // 被选中的keys
  const [selectedRows, setSelectedRows] = useState([]); // 被选中的rows
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState({}); // 当前详情项

  useEffect(() => {
    getAuditTypeOptions();
    getOptTypeOptions();
    getAuditStatusOptions();
  }, []);
  const getAuditTypeOptions = () => {
    API.getAuditTargetTypeList('').then((res: any) => {
      if (res.code == 200) {
        setAuditTypeOptions(res.data);
      }
    });
  };
  const getOptTypeOptions = () => {
    API.getOptTypeList('').then((res: any) => {
      if (res.code == 200) {
        setOptTypeOptions(res.data);
      }
    });
  };
  const getAuditStatusOptions = () => {
    API.getAuditStatusList('').then((res: any) => {
      if (res.code == 200) {
        setAuditStatusOptions(res.data);
      }
    });
  };
  const formatOptios = (options: any) => {
    const mp = {};
    options.map((item: any) => {
      mp[item.code] = item.desc;
    });
    return mp;
  };
  const viewDetail = (record: any) => {
    if (record) {
      setModalVisible(true);
      const content = JSON.parse(record) || {};
      const { jsonObject } = content;
      setEditItem({
        ...jsonObject,
        registrationTime: getMomentDate(moment(jsonObject.registrationTime).format('YYYY-MM-DD')),
        contractTime: [
          getMomentDate(moment(jsonObject.contractStartTime).format('YYYY-MM-DD')),
          getMomentDate(moment(jsonObject.contractEndTime).format('YYYY-MM-DD')),
        ],
      });
      // form.setFieldsValue(jsonObject)
    }
  };
  const columns: ProColumns[] = [
    {
      title: '审批编号',
      width: 160,
      ellipsis: true,
      dataIndex: 'auditNo',
      key: 'auditNo',
      search: false,
    },
    {
      title: '审核内容',
      width: 160,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
      renderText: (text: string, record: any) => {
        return (
          <span className={styles.viewDetail} onClick={() => viewDetail(record.auditContentDesc)}>
            {record.auditContent}
          </span>
        );
      },
    },
    {
      title: '原始数据',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContentDescOld',
      key: 'auditContentDescOld',
      search: false,
      align: 'center',
      renderText: (text: string, record: any) => {
        return (
          <span
            className={styles.viewDetail}
            onClick={() => viewDetail(record.auditContentDescOld)}
          >
            查看
          </span>
        );
      },
    },
    {
      title: '审核类型',
      width: 100,
      ellipsis: true,
      dataIndex: 'auditTargetType',
      valueType: 'select',
      valueEnum: formatOptios(auditTypeOptions),
      align: 'center',
      renderText: (text: string, record: any) => {
        return <span>{formatOptios(auditTypeOptions)[record.auditTargetType]}</span>;
      },
    },
    {
      title: '操作类型',
      width: 100,
      ellipsis: true,
      dataIndex: 'optType',
      valueType: 'select',
      valueEnum: formatOptios(optTypeOptions),
      align: 'center',
      renderText: (text: string, record: any) => {
        return <span>{formatOptios(optTypeOptions)[record.optType]}</span>;
      },
    },
    {
      title: '所属大区',
      width: 160,
      ellipsis: true,
      dataIndex: 'deptNames',
      key: 'deptNames',
      search: false,
    },
    {
      title: '提交人',
      width: 160,
      ellipsis: true,
      dataIndex: 'submitNoName',
      align: 'center',
      renderText: (text: string, record: any) => {
        return <span>{record.submitNoName}</span>;
      },
    },
    {
      title: '提交时间',
      width: 170,
      ellipsis: true,
      dataIndex: 'submitTime',
      align: 'center',
      valueType: 'dateRange',
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.submitTime)}</span>;
      },
    },
    {
      title: '状态',
      ellipsis: true,
      width: 100,
      dataIndex: 'auditStatus',
      valueType: 'select',
      valueEnum: formatOptios(auditStatusOptions),
      align: 'center',
      renderText: (text: string, record: any) => {
        return (
          <span
            className={
              record.auditStatus === 2
                ? styles.auditApproved
                : record.auditStatus === 3
                ? styles.auditReject
                : ''
            }
          >
            {formatOptios(auditStatusOptions)[record.auditStatus]}
          </span>
        );
      },
    },
    {
      title: '审批人',
      width: 100,
      ellipsis: true,
      dataIndex: 'approver',
      key: 'approver',
      search: false,
    },
    {
      title: '审批时间',
      width: 170,
      ellipsis: true,
      dataIndex: 'approverTime',
      align: 'center',
      valueType: 'dateRange',
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.approverTime)}</span>;
      },
    },
  ];
  // 批处理
  const batchhandle = (type: string) => {
    const map = {
      approved: 'auditPass',
      reject: 'auditReject',
      delete: 'auditDel',
    };
    API[map[type]](selectedRowKeys).then((res: any) => {
      if (res.code == 200) {
        message.success(res.msg);
        ref.current.reload();
        setSelectedRows([]);
        setSelectedRowKeys([]);
      } else {
        message.error(res.msg);
      }
    });
  };
  const onSelectChange = (newSelectedRowKeys: React.Key[], selectedRows: []) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(selectedRows);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };
  const handleCancel = () => {
    setModalVisible(false);
    setEditItem({});
    form.setFieldsValue({});
  };
  return (
    <GridContent>
      <Modal
        title="审核内容详情"
        visible={modalVisible}
        footer={null}
        width={1000}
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
          disabled={true}
        >
          <Row>
            <Col span={12}>
              <Form.Item label="公司名称" name="carrierName">
                <Input maxLength={50} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="法人代表" name="legalPerson">
                <Input maxLength={50} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="注册时间" name="registrationTime">
                <DatePicker style={{ width: '100%' }} placeholder="" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="注册资金" name="registrationMoney">
                <Input maxLength={50} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="公司地址" name="address">
                <Input maxLength={50} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="联系电话" name="phone">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="合作状态" name="contractStatus" valuePropName="checked">
                {/* 0 进行中  1 合作终止  */}
                <Switch />
              </Form.Item>
              <div className={styles.switchStyle}>
                *合同有效期内为正常，超过有效期自动改为终止合作
              </div>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="公司资质" name="qualification">
                <Input maxLength={50} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="合同有效期" name="contractTime">
                <RangePicker style={{ width: '100%' }} placeholder="" />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="营业执照" name="businessLicense"></Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="道路运输许可证" name="transportPermit"></Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item label="备注" name="remark" className={styles.textarea}>
                <TextArea maxLength={1000} placeholder="备注（不超过1000字）" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
      <ProTable
        className={styles.tableWarp}
        columns={columns}
        loading={loading}
        actionRef={ref}
        options={false}
        rowSelection={rowSelection}
        tableAlertOptionRender={() => {
          return (
            <Space size={16}>
              <Button key="approved" type="primary" onClick={() => batchhandle('approved')}>
                通过
              </Button>
              <Button key="reject" type="primary" onClick={() => batchhandle('reject')}>
                驳回
              </Button>
              <Button key="batchDel" type="primary" onClick={() => batchhandle('delete')}>
                删除
              </Button>
            </Space>
          );
        }}
        rowKey="auditId"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        scroll={{ x: 1200 }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        request={(params) => {
          setLoading(true);
          const {
            current,
            pageSize,
            auditTargetType,
            optType,
            submitTime,
            submitNoName,
            auditStatus,
            approverTime,
          } = params;
          const newParams = {
            pageNum: current,
            pageSize,
            auditTargetType,
            optType,
            submitTimeStart: submitTime && submitTime.length ? submitTime[0] : '',
            submitTimeEnd: submitTime && submitTime.length ? submitTime[1] : '',
            submitNoName,
            auditStatus,
            approverTimeStart: approverTime && approverTime.length ? approverTime[0] : '',
            approverTimeEnd: approverTime && approverTime.length ? approverTime[1] : '',
          };
          delete params.current;
          return API.queryAuditList(newParams);
        }}
      ></ProTable>
    </GridContent>
  );
}
