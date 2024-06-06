import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Space, Form, Popconfirm, Modal, Tooltip, Transfer } from 'antd';
import moment from 'moment';
import _ from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';

import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import type { ProColumns } from '@ant-design/pro-components';
import { getFormatDate } from '@/utils/utils';
import { PAGE_PROPS, foodSettleDisplayColumns } from '@/utils/common';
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

export default function SettleIndex(props: any) {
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
    listByTableName({ tableName: 'settle_food' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(foodSettleDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : foodSettleDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(foodSettleDisplayColumns, disCol, 'key')?.map(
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
    const new_displayColumns = foodSettleDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'settle_food',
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
      valueType: 'dateRange',
      initialValue: [moment().startOf('month'), moment().endOf('month')],
      render: (text: any, record: any) => {
        return <span>{getFormatDate(record.submitTime)}</span>;
      },
    },
    {
      title: '工厂',
      width: 100,
      ellipsis: true,
      dataIndex: 'deptNoList',
      key: 'deptNoList',
      valueType: 'select',
      valueEnum: formatData(deptList),
      fieldProps: {
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.deptName ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '运单总数',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '司机运输已完成',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '司机提交里程数',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '调度已确认结算里程',
      width: 100,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '结算完成率',
      width: 60,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '承运商已确认',
      width: 80,
      ellipsis: true,
      dataIndex: 'auditContent',
      key: 'auditContent',
      search: false,
    },
    {
      title: '物流内勤已确认',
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
        return <Button type="link">详情</Button>;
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
            <Button key="update">更新运单</Button>
            <Button key="export">导出</Button>
            <Tooltip title="自定义列" key="setting">
              <Popconfirm
                icon={<></>}
                placement="bottomRight"
                showCancel={false}
                title={
                  <Transfer
                    dataSource={foodSettleDisplayColumns}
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
