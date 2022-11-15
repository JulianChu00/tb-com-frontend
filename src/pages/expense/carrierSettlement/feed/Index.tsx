/*
 * @fileTile:生猪结算列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-15 09:48:32
 * @LastEditTime: 2022-11-15 15:33:57
 */
import React from 'react';
import { Space, Button, Select, Tooltip } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import styles from '../indexStyle.less';
const { Option } = Select;
const align = 'center';
export default function PigList(props: any) {
  const columns = [
    {
      title: '承运商名称',
      dataIndex: '00',
      key: '00',
      width: 200,
      fixed: 'left',
      align: align,
    },
    {
      title: '订单号',
      dataIndex: '00',
      key: '00',
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '结算单号',
      dataIndex: '111',
      key: '111',
      width: 200,
      fixed: 'left',

      align: align,
      render: () => {
        //
        return <span style={{ color: '#1890ff' }}>ssssss</span>;
      },
    },
    {
      title: '借贷项发票编码',
      dataIndex: '222',
      key: '222',
      align: align,
      width: 200,
    },
    {
      title: '运输单号',
      dataIndex: '333',
      key: '333',
      align: align,
      width: 200,
      search: false,
      render: () => {
        return (
          <Tooltip
            placement="top"
            title={
              <div>
                <div>订单时间：2022-10-20 12:25</div>
                <div>司机：</div>
                <div>装猪场：</div>
                <div>到达地：</div>
              </div>
            }
          >
            <span>aaaa</span>
          </Tooltip>
        );
      },
    },

    {
      title: '货物数据',
      align: align,
      search: false,

      children: [
        {
          title: '产品代号',
          dataIndex: 'age',
          key: 'age',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '吨位',
          dataIndex: 'age',
          key: 'age',
          width: 200,
          align: align,
          search: false,
        },
      ],
    },
    {
      title: '运费归属',
      dataIndex: '666',
      key: '666',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '运费单价(元)',
      dataIndex: '666',
      key: '666',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '里程数据',
      align: align,
      search: false,

      children: [
        {
          title: '全程里程',
          dataIndex: 'age',
          key: 'age',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '导航里程',
          dataIndex: '666',
          key: '666',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '结算里程',
          dataIndex: '666',
          key: '666',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '油费',
          dataIndex: '666',
          key: '666',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '过路费',
          dataIndex: '666',
          key: '666',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '损耗罚款',
          dataIndex: '666',
          key: '666',
          width: 200,
          align: align,
          search: false,
        },
        {
          title: '吨位运费',
          dataIndex: '666',
          key: '666',
          width: 200,
          align: align,
          search: false,
        },
      ],
    },
    {
      title: '合计',
      dataIndex: 'h',
      key: 'h',
      width: 100,
      align: align,
      search: false,
    },
    {
      title: '结算时间',
      dataIndex: 'iii',
      key: 'iii',
      width: 200,
      align: align,
      valueType: 'dateRange',
      render: (text: any, record: any) => {
        return <span>2022-02-02</span>;
      },
    },
    {
      title: '当前节点',
      dataIndex: 'jjj',
      key: 'jjj',
      width: 100,
      align: align,
      valueType: 'select',
      formItemProps: { label: '选择节点' },
      valueEnum: {
        0: '111',
        1: '222',
      },
    },
    {
      title: '节点操作时间',
      dataIndex: 'jjj',
      key: 'jjj',
      width: 100,
      align: align,
      valueType: 'dateRange',
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车牌号',
      dataIndex: '444',
      key: '444',
      width: 100,
      align: align,
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆类型',
      dataIndex: 'jjj',
      key: 'jjj',
      width: 100,
      align: align,
      valueType: 'select',
      valueEnum: {
        0: '111',
        1: '222',
      },
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆属性',
      dataIndex: 'jjj',
      key: 'jjj',
      width: 100,
      align: align,
      hideInTable: true, //不出现在表格列中
      renderFormItem: (item, options, form) => {
        //自定义查询表单
        return (
          <Space size="small">
            <Select placeholder="请选择">
              <Option value="a">111</Option>
            </Select>
            <Select placeholder="请选择">
              <Option value="b">111</Option>
            </Select>
          </Space>
        );
      },
    },
    {
      title: '业务类型',
      dataIndex: 'jjj',
      key: 'jjj',
      width: 100,
      align: align,
      valueType: 'select',
      valueEnum: {
        0: '111',
        1: '222',
      },
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      align: align,
      search: false,
      render: () => {
        return <Button type="link">综合部核对</Button>;
      },
    },
  ];
  return (
    <GridContent>
      <ProTable
        className={styles.proTable}
        columns={columns}
        options={false}
        bordered
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        toolBarRender={() => [
          <div>
            <Button className={styles.tableActionBtn}>综合部核对完成</Button>
            <Button className={styles.tableActionBtn}>财务核对完成</Button>
            <Button className={styles.tableActionBtn}>上传SAP</Button>
            <Button className={styles.tableActionBtn} type="primary">
              保存数据
            </Button>
            <span className={styles.remark}>
              *注意：核对完成后信息即流转到下一个环节，不可回退，请注意！
            </span>
          </div>,
          <div>
            <Button className={styles.tableActionBtn}>初始化当前结算单费用</Button>
            <Button className={styles.tableActionBtn}>包月车费用分摊</Button>
            <Button className={styles.tableActionBtn}>结算规则表查看</Button>
          </div>,
          <div>
            <Button className={styles.tableActionBtn} key="button" type="primary">
              导出
            </Button>
            <Button className={styles.tableActionBtn} key="button" type="primary">
              导入
            </Button>
          </div>,
        ]}
        rowKey="id"
        //   postData={(item) => {
        //     setLoading(false);
        //     return item;
        //   }}
        search={{
          defaultCollapsed: false,
          span: 6,
          labelWidth: 110,
        }}
        //   request={(params) => {

        //   }}
      />
    </GridContent>
  );
}
