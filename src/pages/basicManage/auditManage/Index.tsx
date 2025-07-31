import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Space, Form, Popconfirm, Modal } from 'antd';
import moment from 'moment';
import { history, useModel } from 'umi';
import _ from 'lodash';

import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import type { ProColumns } from '@ant-design/pro-components';
import { getFormatDate, getMomentDate, compare2Obj } from '@/utils/utils';
import { PAGE_PROPS } from '@/utils/common';
import API from '@/services/Audit';
import styles from './styles.less';
import CarrierModal from './CarrierModal';
import DriverModal from './DriverModal';
import CarModal from './CarModal';
import { getOwnRoleRegionList } from '@/services/Common';
import RuleModal from './RuleModal';
// import lodash from 'lodash';
// const { cloneDeep } = lodash;
const formatData = (data: string | any[]) => {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].deptId] = data[i].deptName;
  }
  return obj;
};
// 获取按钮权限
const getBtnAuthority = (currentUserRole: any) => {
  const role = ['dqwljl', 'zbgl'];
  let result =
    currentUserRole.filter((i) => {
      return role.includes(i);
    }) || [];
  return result.length;
};

export default function Index(props: any) {
  const auditNo = _.get(props, 'location.query.auditNo', ''); //从通知里带过来的审批编号
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser;
  const currentUserRole = currentUser.roles || [];
  const [ruleModalVisible, setRuleModalVisible] = useState(false);

  const ref = useRef<ActionType>();
  const [form] = Form.useForm();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [auditTypeOptions, setAuditTypeOptions] = useState([]); // 审核类型 1承运商 2司机 3车辆
  const [optTypeOptions, setOptTypeOptions] = useState([]); // 操作类型  1新增 2修改 3删除
  const [auditStatusOptions, setAuditStatusOptions] = useState([]); // 审核状态 1待审批 2通过 3驳回 4删除
  const [selectedRowKeys, setSelectedRowKeys] = useState([]); // 被选中的keys
  const [selectedRows, setSelectedRows] = useState([]); // 被选中的rows
  const [carrierModalVisible, setCarrierModalVisible] = useState(false);
  const [carModalVisible, setCarModalVisible] = useState(false);
  const [driverModalVisible, setDriverModalVisible] = useState(false);
  const [editItem, setEditItem] = useState({}); // 当前详情项
  const [diffObj, setDiffObj] = useState({}); // 区别字段
  const [deptList, setDeptList] = useState([]); //大区列表
  const [oldRuleItem, setOldRuleItem] = useState([]); //大区列表

  useEffect(() => {
    getAuditTypeOptions();
    getOptTypeOptions();
    getAuditStatusOptions();
    getUserRegionList();
  }, []);
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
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
        const data = res.data;
        // if(data.length===4) data.pop()
        setAuditStatusOptions(data);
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
  const viewDetail = (record: any, type: any) => {
    let newContent, oldContent, newJsonObject, oldJsonObject, jsonObject;
    const { auditTargetType, auditContentDesc = '{}', auditContentDescOld = '{}' } = record;
    newContent = JSON.parse(auditContentDesc);
    oldContent = JSON.parse(auditContentDescOld);
    newJsonObject = newContent.jsonObject;
    oldJsonObject = oldContent.jsonObject;

    const diffObj = compare2Obj(newJsonObject, oldJsonObject);

    setDiffObj(diffObj);
    jsonObject = type === 'old' ? oldJsonObject : newJsonObject;
    // form.setFieldsValue(jsonObject)
    if (auditTargetType === 1) {
      setCarrierModalVisible(true);
      setEditItem({
        ...jsonObject,
        registrationTime: getMomentDate(moment(jsonObject.registrationTime).format('YYYY-MM-DD')),
        contractTime: [
          getMomentDate(moment(jsonObject.contractStartTime).format('YYYY-MM-DD')),
          getMomentDate(moment(jsonObject.contractEndTime).format('YYYY-MM-DD')),
        ],
      });
    } else if (auditTargetType === 2) {
      setDriverModalVisible(true);
      setEditItem({
        ...jsonObject,
      });
    } else if (auditTargetType === 3) {
      setCarModalVisible(true);
      const {
        productionDate,
        registerDate,
        validityDrivingLicense,
        contractStartTime,
        contractEndTime,
      } = jsonObject;
      setEditItem({
        ...jsonObject,
        productionDate: productionDate ? moment(productionDate).format('YYYY-MM-DD') : '',
        registerDate: registerDate ? moment(registerDate).format('YYYY-MM-DD') : '',
        validityDrivingLicense: validityDrivingLicense
          ? moment(validityDrivingLicense).format('YYYY-MM-DD')
          : '',
        contractTime: [
          contractStartTime ? getMomentDate(moment(contractStartTime).format('YYYY-MM-DD')) : '',
          contractEndTime ? getMomentDate(moment(contractEndTime).format('YYYY-MM-DD')) : '',
        ],
      });
    } else if ([7, 8, 9].includes(auditTargetType)) {
      setRuleModalVisible(true);
      setEditItem({
        ...jsonObject,
      });
      setOldRuleItem({ ...oldJsonObject });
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
      title: '大区',
      dataIndex: 'deptName',
      key: 'deptIdListStr',
      width: 100,
      hideInTable: true,
      valueType: 'select',
      valueEnum: formatData(deptList),
      fieldProps: {
        showSearch: true,
        dropdownMatchSelectWidth: false,
        autoClearSearchValue: true,
        allowClear: false,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      title: 'OA流水号',
      width: 160,
      ellipsis: true,
      dataIndex: 'flowNo',
      key: 'flowNo',
      search: false,
    },
    {
      title: '审核内容',
      width: 170,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      renderText: (text: string, record: any) => {
        return (
          <span className={styles.viewDetail} onClick={() => {
            if (record.auditTargetType == 10) {
              sessionStorage.setItem('alive', '1');
              const orderObj = JSON.parse(record.auditContentDesc) || {}
              const orderNo = orderObj && orderObj.jsonObject && orderObj.jsonObject.orderInfo && orderObj.jsonObject.orderInfo.orderNo
              console.log('orderNo', orderNo)
              if (orderNo) {
                history.push({
                  pathname: '/logistics/order/dispatchFeed',
                  query: { orderNo, from: 'auditManage' },
                });
              }
            } else {
              viewDetail(record, '')
            }
          }}>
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
      renderText: (text: string, record: any) => {
        if ([7, 8, 9, 10].includes(record.auditTargetType)) {
          return '-';
        }
        return (
          <span className={styles.viewDetail} onClick={() => viewDetail(record, 'old')}>
            查看
          </span>
        );
      },
    },
    {
      title: '审核类型',
      width: 120,
      ellipsis: true,
      dataIndex: 'auditTargetType',
      valueType: 'select',
      valueEnum: formatOptios(auditTypeOptions),
      fieldProps: {
        dropdownMatchSelectWidth: false,
        autoClearSearchValue: true,
        allowClear: false,
        mode: 'multiple',
        maxTagCount: 2,
      },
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
      renderText: (text: string, record: any) => {
        return <span>{formatOptios(optTypeOptions)[record.optType]}</span>;
      },
    },
    {
      title: '所属大区',
      width: 120,
      ellipsis: true,
      dataIndex: 'deptNames',
      key: 'deptNames',
      search: false,
    },
    {
      title: '提交人',
      width: 140,
      ellipsis: true,
      dataIndex: 'submitNoName',
      renderText: (text: string, record: any) => {
        return <span>{record.submitNoName}</span>;
      },
    },
    {
      title: '提交时间',
      width: 160,
      ellipsis: true,
      dataIndex: 'submitTime',
      valueType: 'dateRange',
      initialValue: [moment().startOf('month'), moment().endOf('month')],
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
      title: '异常原因',
      width: 100,
      ellipsis: true,
      dataIndex: 'remark',
      key: 'remark',
      search: false,
    },
    {
      title: '审批人',
      width: 100,
      ellipsis: true,
      dataIndex: 'approverName',
      key: 'approverName',
      search: false,
    },
    {
      title: '审批时间',
      width: 160,
      ellipsis: true,
      dataIndex: 'approverTime',
      valueType: 'dateRange',
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.approverTime)}</span>;
      },
    },
  ];
  // 批处理
  const batchhandle = (type: string) => {
    if (!selectedRowKeys.length) {
      message.warning('请先选择数据！');
      return;
    }
    const map = {
      approved: 'auditPass',
      reject: 'auditReject',
      delete: 'auditDel',
    };
    if (type === 'delete') {
      const approvalPending = selectedRows.find((item: any) => {
        return item.auditStatus === 1;
      });
      if (approvalPending) {
        Modal.warning({
          title: '您无法删除【待审批】的数据！',
        });
        return;
      }
    }
    const approvalNotPending = selectedRows.find((item: any) => {
      return item.auditStatus === 2 || item.auditStatus === 3;
    });
    if (approvalNotPending) {
      Modal.warning({
        title: '您只能操作【待审批】的数据！',
      });
      return;
    }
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
    setCarrierModalVisible(false);
    setDriverModalVisible(false);
    setCarModalVisible(false);
    setEditItem({});
    form.setFieldsValue({});
  };
  const commonProps = {
    handleCancel,
    editItem,
    diffObj,
  };
  const carrierModalProps = {
    ...commonProps,
    carrierModalVisible,
  };
  const driverModalProps = {
    ...commonProps,
    driverModalVisible,
  };
  const carModalProps = {
    ...commonProps,
    carModalVisible,
  };
  const ruleModalProps = {
    ...commonProps,
    oldRuleItem,
    ruleModalVisible,
    setRuleModalVisible,
  };
  return (
    <GridContent>
      {carrierModalVisible ? <CarrierModal {...carrierModalProps} /> : ''}
      {driverModalVisible ? <DriverModal {...driverModalProps} /> : ''}
      {carModalVisible ? <CarModal {...carModalProps} /> : ''}
      {ruleModalVisible ? <RuleModal {...ruleModalProps} /> : ''}
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        options={false}
        rowSelection={rowSelection}
        tableAlertRender={false}
        // toolBarRender={() => [  //2.5版本去掉
        //   <Space size={8} style={{ display: getBtnAuthority(currentUserRole) ? 'flex' : 'none' }}>
        //     <Popconfirm
        //       title="请确认对当前选择的数据进行批量审核通过，操作后不可回退，请确认！"
        //       onConfirm={() => batchhandle('approved')}
        //       okText="确定"
        //       cancelText="取消"
        //       placement="topRight"
        //       className={styles.__popconfirm}
        //     >
        //       <Button key="approved" type="primary">
        //         通过
        //       </Button>
        //     </Popconfirm>
        //     <Popconfirm
        //       title="请确认对当前选择的数据进行批量审核驳回，操作后不可回退，请确认！"
        //       onConfirm={() => batchhandle('reject')}
        //       okText="确定"
        //       cancelText="取消"
        //       placement="topRight"
        //       className={styles.__popconfirm}
        //     >
        //       <Button key="reject" type="primary">
        //         驳回
        //       </Button>
        //     </Popconfirm>
        //     {/* <Popconfirm
        //       title="删除所选数据?"
        //       onConfirm={() => batchhandle('delete')}
        //       okText="确定"
        //       cancelText="取消"
        //       className={styles.__popconfirm}
        //     >
        //       <Button key="batchDel" danger>
        //         删除
        //       </Button>
        //     </Popconfirm> */}
        //   </Space>,
        // ]}
        rowKey="auditId"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        scroll={{ x: 1200 }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        request={async (params) => {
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
            deptIdListStr,
            auditContent,
          } = params;
          const newParams = {
            pageNum: current,
            pageSize,
            optType,
            auditNo,
            submitTimeStart: submitTime && submitTime.length ? submitTime[0] : '',
            submitTimeEnd: submitTime && submitTime.length ? submitTime[1] : '',
            submitNoName,
            auditStatus,
            approverTimeStart: approverTime && approverTime.length ? approverTime[0] : '',
            approverTimeEnd: approverTime && approverTime.length ? approverTime[1] : '',
            deptIds: deptIdListStr?.toString(),
            auditTargetTypeS: auditTargetType?.toString(),
            auditContent,
          };
          delete params.current;
          let res = await API.queryAuditList(newParams);
          if (auditNo && res.data && res.data.length) {
            viewDetail(res.data[0], '');
          }
          return res;
        }}
        pagination={{ ...PAGE_PROPS }}
        /* pagination={{
          pageSize: 20,
          showSizeChanger: true,
          showQuickJumper: false,
        }} */
      ></ProTable>
    </GridContent>
  );
}
