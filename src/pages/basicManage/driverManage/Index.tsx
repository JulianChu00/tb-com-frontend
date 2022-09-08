/*
 * @fileTile: 运输单列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:59:08
 * @LastEditTime: 2022-08-02 18:16:47
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Button,
  Space,
  Modal,
  Select,
  message,
  Checkbox,
  Tag,
  Form,
  Input,
  Col,
  Row,
  Popconfirm,
} from 'antd';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import type { CheckboxValueType } from 'antd/es/checkbox/Group';
import { ActionType, GridContent, ProList } from '@ant-design/pro-components';
import { IMAGE_PATH, AffiliationList, orderTypeList, statusList } from '@/utils/common';
import { getTransportOrderList, getCarrierList, updateTransportStatus } from '@/services/Logistics';
import ModalForm from './Form';
import styles from './transportOrderStyle.less';

import { exportData, getCurrentDate, getFormatDate } from '@/utils/utils';
import { delDriverList, getCompany, getDictData, getDriverList } from '@/services/Basic';
import { useModel } from 'umi';
const { confirm } = Modal;
const CheckboxGroup = Checkbox.Group;
export default function Index() {
  const ref = useRef<ActionType>();

  const [driverList, setDriverList] = useState([]); //司机列表
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据
  const [selectRowItem, setSelectRowItem] = useState(null); //选中项
  const [queryParams, setQueryParams] = useState({}); //查询参数
  const [checkedList, setCheckedList] = useState<CheckboxValueType[]>([]);
  const [indeterminate, setIndeterminate] = useState(false);
  const [checkAll, setCheckAll] = useState(false);

  const [companyName, setCompanyName] = useState(''); // 所属公司名称
  const [useLoading, setLoading] = useState(false);
  const [modalVisit, setModalVisit] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [editItem, setEditItem] = useState({}); //编辑
  const { initialState } = useModel('@@initialState');
  // 账户类型列表
  const drivertypesSource = initialState?.drivertypes || [];
  const drivertypes = drivertypesSource.map((item) => {
    return {
      ...item,
      label: item.dictLabel,
      value: item.dictValue,
    };
  });
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
      setIndeterminate(!!selectedRowKeys.length && selectedRowKeys.length < driverList.length);
      setCheckAll(selectedRowKeys.length === driverList.length);
    },
    selectedRowKeys: selectRowKey,
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const downLoadData = () => {
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    setExportLoading(true);
    exportData(
      '/logistics/transportOrder/exportList',
      { ...queryParams },
      setExportLoading,
      `司机管理数据-${getCurrentDate('MMDD')}.xlsx`,
    );
  };
  const onCheckAllChange = (e: CheckboxChangeEvent) => {
    console.log(e, driverList);
    setSelectRowKey(e.target.checked ? driverList.map((val) => val.driverId) : []);
    setSelectRowItem(e.target.checked ? driverList : []);
    setIndeterminate(false);
    setCheckAll(e.target.checked);
  };
  useEffect(() => {}, []);
  const addFormProps = {
    modalVisit,
    setModalVisit,
    refreshData,
    editItem,
    drivertypes,
  };
  return (
    <GridContent>
      <ProList
        actionRef={ref}
        className={styles.listWarp}
        loading={useLoading}
        tableAlertRender={false}
        rowKey="driverId"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        search={{
          defaultCollapsed: false,
        }}
        request={async (params) => {
          setQueryParams(params);
          if (params.relations == '0') delete params.relations;
          if (params.approvalStatus == '0') delete params.approvalStatus;
          if (params.companyId == '0') delete params.companyId;
          params.pageNum = params.current ? params.current : 0;
          params.company = params.companyId ? companyName : null;
          if (params.joinTime) {
            params.timeStart = params.joinTime[0];
            params.timeEnd = params.joinTime[1];
          }
          delete params.joinTime;
          delete params.current;
          console.log(params);
          const res = await getDriverList(params);
          setDriverList(res.data);
          return res;
        }}
        pagination={{
          pageSize: 10,
        }}
        rowSelection={{
          ...rowSelection,
          selectedRowKeys: selectRowKey,
          hideSelectAll: false,
          alwaysShowAlert: true,
        }}
        metas={{
          avatar: {
            search: false,
            render: (_, row) => {
              return (
                <img
                  src={row.avatar ? row.avatar : `${IMAGE_PATH}/avatar.jpg`}
                  style={{ height: 100, borderRadius: '50%' }}
                />
              );
            },
          },
          title: {
            title: '所属承运商',
            dataIndex: 'companyId',
            valueType: 'select',
            request: async () => {
              const data: any = await getCompany();
              return [{ label: '全部', value: '0' }].concat(data);
            },
            fieldProps: {
              onChange(val, option: any) {
                setCompanyName(option.label);
              },
            },
            initialValue: '0',
            search: true,
            render: (_, row) => {
              const { name, company, relations, phone, approvalStatus } = row;
              return (
                <Space size={20} className={styles.title}>
                  <span>姓名【{name || '--'}】</span>
                  <span>|</span>
                  <span>所属承运商【{company || '--'}】</span>
                  <span>|</span>
                  <span>隶属关系【{relations || '--'}】</span>
                  <span>|</span>
                  <span>手机【{phone || '--'}】</span>
                  <Tag color="#87d068">{approvalStatus || '待审核'}</Tag>
                </Space>
              );
            },
          },
          description: {
            search: false,
            render: (_, row) => {
              const { birth, place, driverTime, idCard, timeStart, timeEnd } = row;
              return (
                <div className={styles.lineInfo}>
                  <Space size={10}>
                    <span>出生日期【{birth || '--'}】</span>
                    <span>|</span>
                    <span>籍贯【{place || '--'}】</span>
                    <span>|</span>
                    <span>驾龄【{driverTime || '--'}】</span>
                    <span>|</span>
                    <span>身份证号【{idCard || '--'}】</span>
                    <span>|</span>
                    <span>加入日期【{timeStart + timeEnd || '--'}】</span>
                  </Space>
                </div>
              );
            },
          },

          actions: {
            render: (text, row) => [
              <div key={row.id + 'edit'} className={styles.action}>
                <Button
                  key={row.id + 'edit'}
                  size="small"
                  type="primary"
                  onClick={() => {
                    setEditItem(row);
                    setModalVisit(true);
                  }}
                >
                  查看编辑
                </Button>
                <Button
                  key={row.id + 'reset'}
                  style={{ marginTop: '10px' }}
                  type="primary"
                  size="small"
                  onClick={() => {}}
                >
                  重置密码
                </Button>
              </div>,
            ],
            search: false,
            cardActionProps: 'extra',
          },
          name: {
            title: '司机姓名',
            width: 150,
            ellipsis: true,
          },
          phone: {
            title: '司机手机号',
            width: 150,
            ellipsis: true,
            valueType: 'text',
          },
          relations: {
            title: '隶属关系',
            valueType: 'select',
            request: async () => {
              const data: any = await getDictData({ dictType: 'driver_relations' });
              return [{ label: '全部', value: '0' }].concat(data);
            },
            initialValue: '0',
            ellipsis: true,
            width: 150,
          },
          businessTypeList: {
            title: '业务类型',
            valueType: 'select',
            fieldProps: {
              mode: 'multiple',
            },
            request: async () => getDictData({ dictType: 'business_type' }),
            width: 150,
            ellipsis: true,
          },
          approvalStatus: {
            title: '状态',
            valueType: 'select',
            request: async () => {
              const data: any = await getDictData({ dictType: 'approval_status' });
              return [{ label: '全部', value: '0' }].concat(data);
            },
            initialValue: '0',
            width: 150,
            ellipsis: true,
          },
          joinTime: {
            title: '加入时间',
            ellipsis: true,
            width: 150,
            valueType: 'dateRange',
          },
        }}
        headerTitle={
          <Space size={10}>
            <Checkbox indeterminate={indeterminate} onChange={onCheckAllChange} checked={checkAll}>
              全选
            </Checkbox>
            {initialState?.isAdmin ? (
              <>
                <Popconfirm
                  key="examine"
                  disabled={!selectRowItem || !selectRowItem.length}
                  title="确定删除吗?"
                  onConfirm={() => {
                    console.log(selectRowItem);
                    // delDriverList(selectRowItem)
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button disabled={!selectRowItem || !selectRowItem.length}>审核</Button>
                </Popconfirm>
                <Popconfirm
                  key="delete"
                  disabled={!selectRowItem || !selectRowItem.length}
                  title="确定删除吗?"
                  onConfirm={() => {
                    console.log(selectRowItem);
                    delDriverList(selectRowItem);
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button disabled={!selectRowItem || !selectRowItem.length}>删除</Button>
                </Popconfirm>
              </>
            ) : (
              <></>
            )}
          </Space>
        }
        toolbar={{
          actions: [
            <Button
              key="add"
              onClick={() => {
                setModalVisit(true);
                setEditItem({ userType: drivertypes.length == 1 ? [drivertypes[0].value] : [] });
              }}
            >
              新增
            </Button>,
            <Button
              key="export"
              onClick={() => {
                alert('add');
              }}
            >
              导出
            </Button>,
            <Button
              key="import"
              onClick={() => {
                alert('add');
              }}
            >
              导入
            </Button>,
            <Button
              key="download"
              onClick={() => {
                downLoadData();
              }}
            >
              下载模板
            </Button>,
          ],
        }}
      />
      {/* 新增，查看，编辑弹窗 */}
      <ModalForm {...addFormProps} />
    </GridContent>
  );
}
