/*
 * @fileTile: 运输单列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:59:08
 * @LastEditTime: 2022-08-02 18:16:47
 */

import React, { useState, useRef } from 'react';
import { Button, Space, Modal, Select, message, Checkbox, Tag, Form, Input, Col, Row } from 'antd';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import type { CheckboxValueType } from 'antd/es/checkbox/Group';
import { ActionType, GridContent, ProList } from '@ant-design/pro-components';
import { IMAGE_PATH, AffiliationList, orderTypeList, statusList } from '@/utils/common';
import { getTransportOrderList, getCarrierList, updateTransportStatus } from '@/services/Logistics';
import ModalForm from './Form';
import styles from './transportOrderStyle.less';

import { exportData, getCurrentDate, getFormatDate } from '@/utils/utils';
const { confirm } = Modal;
const CheckboxGroup = Checkbox.Group;
export default function Index() {
  const ref = useRef<ActionType>();

  const [driverList, setDriverList] = useState([
    {
      id: 1,
      name: '张三',
      carrierName: '天邦食品股份有限公司',
      lishu: '公司内部员工',
      tel: '17312781971',
      birthday: '1994-10-10',
      jiguan: '江苏-无锡',
      driverAge: 3,
      idCardNo: '413026199410107850',
      joinDate: '2022-07-15',
    },
    {
      id: 2,
      name: '张三',
      carrierName: '天邦食品股份有限公司',
      lishu: '公司内部员工',
      tel: '17312781971',
      birthday: '1994-10-10',
      jiguan: '江苏-无锡',
      driverAge: 3,
      idCardNo: '413026199410107850',
      joinDate: '2022-07-15',
    },
  ]); //司机列表
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据
  const [selectRowItem, setSelectRowItem] = useState(null); //选中项
  const [queryParams, setQueryParams] = useState({}); //查询参数
  const [checkedList, setCheckedList] = useState<CheckboxValueType[]>([]);
  const [indeterminate, setIndeterminate] = useState(false);
  const [checkAll, setCheckAll] = useState(false);

  const [data, setData] = useState<any[]>([]);
  const [carrierValue, setCarrierValue] = useState<string>();
  const [useLoading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisit, setModalVisit] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading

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
    setSelectRowKey(e.target.checked ? driverList.map((val) => val.id) : []);
    setSelectRowItem(e.target.checked ? driverList : []);
    setIndeterminate(false);
    setCheckAll(e.target.checked);
  };

  const addFormProps = {
    modalVisit,
    setModalVisit,
    refreshData,
  };
  return (
    <GridContent>
      <ProList
        actionRef={ref}
        className={styles.listWarp}
        loading={useLoading}
        tableAlertRender={false}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        search={{
          defaultCollapsed: false,
        }}
        request={async (params) => {
          setQueryParams(params);
          return {
            success: true,
            data: driverList,
            total: driverList.length,
          };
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
            dataIndex: 'carrierNo',
            search: true,
            render: (_, row) => {
              const { name, carrierName, lishu, tel } = row;
              return (
                <Space size={20} className={styles.title}>
                  <span>姓名【{name || '--'}】</span>
                  <span>|</span>
                  <span>所属承运商【{carrierName || '--'}】</span>
                  <span>|</span>
                  <span>隶属关系【{lishu || '--'}】</span>
                  <span>|</span>
                  <span>手机【{tel || '--'}】</span>
                  <Tag color="#87d068">待审核</Tag>
                </Space>
              );
            },
          },
          description: {
            search: false,
            render: (_, row) => {
              const { birthday, jiguan, driverAge, idCardNo, joinDate } = row;
              return (
                <div className={styles.lineInfo}>
                  <Space size={10}>
                    <span>出生日期【{birthday || '--'}】</span>
                    <span>|</span>
                    <span>籍贯【{jiguan || '--'}】</span>
                    <span>|</span>
                    <span>驾龄【{driverAge || '--'}】</span>
                    <span>|</span>
                    <span>身份证号【{idCardNo || '--'}】</span>
                    <span>|</span>
                    <span>加入日期【{joinDate || '--'}】</span>
                  </Space>
                </div>
              );
            },
          },

          actions: {
            render: (text, row) => [
              <div key={row.id + 'edit'} className={styles.action}>
                <Button key={row.id + 'edit'} size="small" type="primary" onClick={() => {}}>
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
          dispatcher: {
            title: '司机姓名',
            width: 150,
            ellipsis: true,
          },
          telephone: {
            title: '司机手机号',
            width: 150,
            ellipsis: true,
          },
          lishu: {
            title: '隶属关系',
            valueType: 'select',
            valueEnum: AffiliationList,
            initialValue: '0',
            ellipsis: true,
            width: 150,
          },
          orderType: {
            title: '业务类型',
            valueType: 'select',
            valueEnum: orderTypeList,
            initialValue: '0',
            width: 150,
            ellipsis: true,
          },
          carNo: {
            title: '状态',
            valueType: 'select',
            valueEnum: statusList,
            initialValue: '0',
            width: 150,
            ellipsis: true,
          },
          createTime: {
            title: '加入时间',
            ellipsis: true,
            width: 150,
            valueType: 'dateTimeRange',
          },
        }}
        headerTitle={
          <Space size={10}>
            <Checkbox indeterminate={indeterminate} onChange={onCheckAllChange} checked={checkAll}>
              全选
            </Checkbox>
            <Button
              key="examine"
              onClick={() => {
                alert('add');
              }}
            >
              审核
            </Button>
            <Button
              key="delete"
              onClick={() => {
                alert('add');
              }}
            >
              删除
            </Button>
          </Space>
        }
        toolbar={{
          actions: [
            <Button
              key="add"
              onClick={() => {
                setModalVisit(true);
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
