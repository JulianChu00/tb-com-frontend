import React, { useState, useEffect, useRef } from 'react';
import { Button, Tabs } from 'antd';
import type { ActionType } from '@ant-design/pro-table';
import type { ProFormInstance } from '@ant-design/pro-components';
import { getDeptsList, getFormatDate, getRolesAuthority } from '@/utils/utils';
import { getOrderList } from '@/services/Logistics';
import ProTable from '@ant-design/pro-table';
import ModalForm from './Form';
import { getOwnRoleRegionList } from '@/services/Common';
import { menus } from '@/utils/common';
import { getSettleRuleFileList } from '@/services/Rules';
export default function Index() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [loading, setLoading] = useState(false);
  const [modalVisit, setModalVisit] = useState(false);
  const [editItem, setEditItem] = useState({}); //编辑
  const [imgPath, setImgPath] = useState(''); //图片预览地址
  const [type, setType] = useState(''); // 操作类型 add新增 update编辑 view 查看
  const [deptList, setDeptList] = useState([]); // 权限内所属大区列表

  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        const newObj = res.data.filter((val) => val.email != '1' && val.email != '2');
        setDeptList(newObj);
      }
    });
  };
  useEffect(() => {
    getUserRegionList();
  }, []);
  const columns = [
    {
      title: '所属公司',
      ellipsis: true,
      align: 'center',
      dataIndex: 'belongCompany',
      width: 140,
    },
    {
      title: '所属大区',
      ellipsis: true,
      align: 'center',
      dataIndex: 'belongRegionId',
      width: 120,
      formItemProps: { label: '部门名称' },
      valueType: 'select',
      valueEnum: getDeptsList(deptList),
    },
    {
      title: '结算对象',
      ellipsis: true,
      align: 'center',
      dataIndex: 'settleObject',
      width: 120,
      search: false,
    },
    {
      title: '关联菜单',
      width: 140,
      ellipsis: true,
      dataIndex: 'relationMenu',
      align: 'center',
      valueType: 'select',
      valueEnum: menus,
    },
    {
      title: '猪只运输结算规则',
      ellipsis: true,
      align: 'center',
      dataIndex: 'pigFileInfo.fileName',
      width: 200,
      search: false,
      render: (_, { pigFileInfo, pigFilePath }) => {
        return <a href={pigFilePath || 'javascript:;'}>{pigFileInfo?.fileName || '-'}</a>;
      },
    },
    {
      title: '饲料运输结算规则',
      ellipsis: true,
      align: 'center',
      dataIndex: 'feedFileInfo.fileName',
      width: 200,
      search: false,
      render: (_, { feedFileInfo, feedFilePath }) => {
        return <a href={feedFilePath || 'javascript:;'}>{feedFileInfo?.fileName || '-'}</a>;
      },
    },
    {
      title: '更新人',
      ellipsis: true,
      align: 'center',
      dataIndex: 'updateBy',
      width: 100,
      search: false,
    },
    {
      title: '更新时间',
      ellipsis: true,
      align: 'center',
      dataIndex: 'updateTime',
      width: 160,
      search: false,
    },
    {
      title: '操作',
      ellipsis: true,
      align: 'center',
      dataIndex: 'action',
      width: 120,
      search: false,
      fixed: 'right',
      render: (_, record) => {
        return (
          <>
            <Button key="view" type="link" size="small" onClick={() => editDriver(record, 'view')}>
              查看
            </Button>
            <Button key="edit" type="link" size="small" onClick={() => editDriver(record, 'edit')}>
              编辑
            </Button>
          </>
        );
      },
    },
  ];
  // 重置列表
  const reset = () => {
    ref?.current?.reset();
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  // 新增司机
  const addRuleTemplate = () => {
    // const filtArr = drivertypes.filter((e: any) => e.value !== '14');
    // setEditItem({
    //   userType: filtArr.length == 1 ? filtArr[0].value : null,
    //   userTypeValue: filtArr.length == 1 ? filtArr[0].label : null,
    // });
    setType('add');
    setEditItem({});
    setModalVisit(true);
  };
  // 修改司机
  const editDriver = (row: any, type: string) => {
    setEditItem(row);
    setType(type);
    setModalVisit(true);
  };
  const addFormProps = {
    modalVisit,
    setModalVisit,
    refreshData,
    editItem,
    // pictureData: editItem?.pictureInfo,
    // drivertypes,
    type,
    imgPath,
    deptList,
  };
  return (
    <>
      {/* 新增，查看，编辑弹窗 */}
      {modalVisit ? <ModalForm {...addFormProps} /> : null}
      <ProTable
        columns={columns}
        bordered
        loading={loading}
        // rowSelection={rowSelection}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        scroll={{ x: 1200 }}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        search={{
          defaultCollapsed: false,
          span: {
            xs: 24,
            sm: 24,
            md: 12,
            lg: 8,
            xl: 6,
            xxl: 6,
          },
        }}
        pagination={{
          defaultPageSize: 10,
          size: 'small',
        }}
        toolBarRender={() => [
          <Button key="add" type="primary" onClick={addRuleTemplate}>
            新增
          </Button>,
        ]}
        request={(params) => {
          setLoading(true);
          const formParams = { ...formRef?.current?.getFieldsValue() };
          formParams.pageNum = params.current ? params.current : 1;
          formParams.pageSize = params.pageSize ? params.pageSize : 10;

          return getSettleRuleFileList(formParams);
        }}
      />{' '}
    </>
  );
}
