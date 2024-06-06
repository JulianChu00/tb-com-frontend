import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Space, Form, Popconfirm, Modal, Tooltip, Transfer } from 'antd';
import moment from 'moment';
import _ from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';

import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import type { ProColumns } from '@ant-design/pro-components';
import { getFormatDate } from '@/utils/utils';
import { PAGE_PROPS, foodSettleDetailDisplayColumns } from '@/utils/common';
import { getOwnRoleRegionList } from '@/services/Common';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import { differenceBy, differenceWith, filter } from 'lodash';
import { SettingOutlined } from '@ant-design/icons';

const formatData = (data: string | any[]) => {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].deptId] = data[i].deptName;
  }
  return obj;
};

export default function SettleDetail(props: any) {
  const ref = useRef<ActionType>();
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [deptList, setDeptList] = useState([]); //大区列表
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [targetKeys, setTargetKeys] = useState([]);

  useEffect(() => {
    // getDisplayCol();

    getUserRegionList();
  }, []);
  const getDisplayCol = () => {
    listByTableName({ tableName: 'settle_food_detail' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(foodSettleDetailDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : foodSettleDetailDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(foodSettleDetailDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };

  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = foodSettleDetailDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'settle_food_detail',
      columnList: new_displayColumns,
    };
    dynamicTableSave(params).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg);
        return;
      }
      message.success(res.msg);
    });
  };
  const columns: ProColumns[] = [
    {
      title: '序号',
      width: 50,
      ellipsis: true,
      dataIndex: 'index',
      key: 'index',
      search: false,
      render: (text: any, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '日期',
      dataIndex: 'rq',
      key: 'rq',
      width: 80,
      search: false,
    },
    {
      title: '工厂',
      width: 100,
      ellipsis: true,
      dataIndex: 'deptNoList',
      key: 'deptNoList',
      search: false,
    },
    {
      title: '供应商',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
    },
    {
      title: '车牌号',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
    },
    {
      title: '司机',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '联系方式',
      width: 100,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '状态',
      width: 60,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '配送线路',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '配送家数',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '调度员',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
    },
    {
      title: '车型',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '司机提交里程',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '起始码表',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '结束码表',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '调度确认里程',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '货物吨重',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '装载率',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '操作',
      width: 50,
      ellipsis: true,
      dataIndex: 'action',
      key: 'action',
      search: false,
      render: () => {
        return <Button type="link">确认里程</Button>;
      },
    },
  ];

  return (
    <GridContent>
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        options={{ fullScreen: true, setting: false, density: false, search: false, reload: false }}
        tableAlertRender={false}
        toolBarRender={() => [
          <Space>
            <Button key="refresh" type="primary">
              刷新
            </Button>
            <Button key="export">导出</Button>
            <Tooltip title="自定义列" key="setting">
              <Popconfirm
                icon={<></>}
                placement="bottomRight"
                showCancel={false}
                title={
                  <Transfer
                    dataSource={foodSettleDetailDisplayColumns}
                    listStyle={{ height: 350, width: 200 }}
                    titles={['显示列', '隐藏列']}
                    targetKeys={targetKeys}
                    onChange={onTransferChange}
                    render={(item) => item.title}
                  />
                }
              >
                <Button type="link" size="large" icon={<SettingOutlined />} />
              </Popconfirm>
            </Tooltip>
            ,
          </Space>,
        ]}
        scroll={{ x: 1200 }}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        // request={async (params) => {
        //   setLoading(true);
        //   const {
        //     current,
        //     pageSize,
        //     auditTargetType,
        //     optType,
        //     submitTime,
        //     submitNoName,
        //     auditStatus,
        //     approverTime,
        //     deptIdListStr,
        //     auditContent,
        //   } = params;
        //   const newParams = {
        //     pageNum: current,
        //     pageSize,
        //     optType,
        //     auditNo,
        //     submitTimeStart: submitTime && submitTime.length ? submitTime[0] : '',
        //     submitTimeEnd: submitTime && submitTime.length ? submitTime[1] : '',
        //     submitNoName,
        //     auditStatus,
        //     approverTimeStart: approverTime && approverTime.length ? approverTime[0] : '',
        //     approverTimeEnd: approverTime && approverTime.length ? approverTime[1] : '',
        //     deptIdListStr: deptIdListStr?.toString(),
        //     auditTargetTypeS: auditTargetType?.toString(),
        //     auditContent,
        //   };
        //   delete params.current;
        //   let res = await API.queryAuditList(newParams);
        //   if (auditNo && res.data && res.data.length) {
        //     viewDetail(res.data[0], '');
        //   }
        //   return res;
        // }}
        pagination={{ ...PAGE_PROPS }}
      ></ProTable>
    </GridContent>
  );
}
