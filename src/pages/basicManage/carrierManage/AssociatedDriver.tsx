/*
 * @fileTile:关联司机
 * @Description:
 * @Autor: zsf
 * @Date: 2022-09-06 11:10:00
 * @LastEditTime: 2022-09-14 11:02:37
 */

import React, { useState, useRef } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Button, Modal, message, Popconfirm } from 'antd';
import moment from 'moment';
import {
  queryDriverListByCarrierId,
  queryDriverList,
  unboundDriver,
  bindDriver,
} from '@/services/Basic';
function geTel(tel) {
  var reg = /^(\d{3})\d{4}(\d{4})$/;
  return tel.replace(reg, '$1$2****');
}
const { confirm } = Modal;
interface driverProps {
  driverVisible: boolean;
  editItem: any;
  setDriverVisible: (val: boolean) => void;
  setEditItem: (val: any) => void;
}
const AssociatedDriver: React.FC<driverProps> = (props) => {
  const ref = useRef<ActionType>();
  const [type, setType] = useState('reset');
  const { driverVisible, setDriverVisible, editItem, setEditItem } = props;
  const [useLoading, setLoading] = useState(false);
  const columns = [
    {
      title: '姓名',
      ellipsis: true,
      align: 'center',
      dataIndex: 'name',
      width: 100,
    },
    {
      title: '身份证号码',
      ellipsis: true,
      align: 'center',
      dataIndex: 'idCard',
      width: 200,
      renderText: (text: string) => {
        return <span>{text.replace(/(.{6}).*(.{4})/, '$1********$2')}</span>;
      },
    },
    {
      title: '联系方式',
      ellipsis: true,
      align: 'center',
      dataIndex: 'phone',
      width: 150,
      renderText: (text: string) => {
        return <span>{geTel(text)}</span>;
      },
    },
    {
      title: '状态',
      ellipsis: true,
      align: 'center',
      dataIndex: 'status',
      width: 100,
      search: false,
      renderText: (text: string, record: any) => {
        const { companyId } = record;
        // 列表的companyid不等于你传过来的且不为空 就是已关联
        return <span>{companyId ? '已关联' : '未关联'}</span>;
      },
    },
    {
      title: '关联时间',
      ellipsis: true,
      align: 'center',
      dataIndex: 'bindTime',
      width: 200,
      search: false,
      renderText: (text: string) => {
        return <span>{text ? moment(text).format('YYYY-MM-DD HH:mm:ss') : ''}</span>;
      },
    },
    {
      title: '关联公司',
      ellipsis: true,
      align: 'center',
      dataIndex: 'company',
      width: 200,
      search: false,
    },
    {
      title: '审核状态',
      ellipsis: true,
      align: 'center',
      dataIndex: 'approvalStatus',
      width: 100,
      search: false,
    },
    {
      title: '操作',
      ellipsis: true,
      align: 'center',
      dataIndex: 'action',
      width: 100,
      search: false,
      fixed: 'right',
      render: (text: string, record: any) => {
        const { regionalFlag, companyId, approvalStatus } = record;
        // regionalFlag只用来判断是否解绑
        if (regionalFlag === 'Y' && approvalStatus === '已审核') {
          return (
            <Button
              type="link"
              onClick={() => {
                showUnboundConfirm(record);
              }}
            >
              解绑
            </Button>
          );
        }
        if (!companyId && approvalStatus === '已审核') {
          return (
            <Popconfirm
              title="确定绑定吗?"
              onConfirm={() => {
                handleBoundDriver(record);
              }}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link">绑定</Button>
            </Popconfirm>
          );
        }
        return null;
      },
    },
  ];
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const showUnboundConfirm = (record) => {
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '接触绑定，数据将不可见，或重新查询绑定',
      okText: '确定解除',
      onOk() {
        handleUnboundDriver(record);
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  //   解绑
  const handleUnboundDriver = (record: any) => {
    const { driverId, companyId, userId, name, company } = record;
    const params = {
      driverId,
      companyId,
      userId,
      name,
      company,
    };
    unboundDriver(params).then((res: any) => {
      if (res.code === 200) {
        message.success('解绑成功');
        refreshData();
      } else {
        message.warning(res.msg || '解绑失败');
      }
    });
  };
  //   绑定
  const handleBoundDriver = (record: any) => {
    const { driverId, name, userId } = record;
    const { carrierName, id } = editItem;
    const params = {
      driverId,
      companyId: id,
      userId,
      name,
      company: carrierName,
    };
    bindDriver(params).then((res: any) => {
      if (res.code === 200) {
        message.success('绑定成功');
        refreshData();
      } else {
        message.warning(res.msg || '绑定失败');
      }
    });
  };

  const handleCancel = () => {
    setDriverVisible(false);
    setEditItem({});
  };
  return (
    <Modal
      title="关联驾驶员"
      footer={null}
      visible={driverVisible}
      onCancel={handleCancel}
      width={1300}
    >
      <GridContent>
        <ProTable
          columns={columns}
          loading={useLoading}
          options={false}
          actionRef={ref}
          tableAlertRender={false}
          rowKey="id"
          postData={(item) => {
            setLoading(false);
            return item;
          }}
          scroll={{ y: 500 }}
          search={{
            defaultCollapsed: false,
            span: 6,
            resetText: '刷新',
          }}
          onSubmit={(params) => {
            setType('submit');
            // delete params.carrierId;
            // return queryDriverList(params);
          }}
          onReset={() => {
            setType('reset');
          }}
          request={(params) => {
            setLoading(true);
            const { name, idCard, phone } = params;
            params.carrierId = editItem.id;
            params.pageNum = params.current ? params.current : 0;
            params.name && (params.name = name.trim());
            params.idCard && (params.idCard = idCard.trim());
            params.phone && (params.phone = phone.trim());
            delete params.current;
            if (type === 'submit') {
              delete params.carrierId;
              return queryDriverList(params);
            }
            return queryDriverListByCarrierId(params);
          }}
        />
      </GridContent>
    </Modal>
  );
};
export default AssociatedDriver;
