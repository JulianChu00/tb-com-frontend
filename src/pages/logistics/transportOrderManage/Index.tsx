/*
 * @fileTile: 承运商管理-列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:59:08
 * @LastEditTime: 2022-07-12 16:45:05
 */

import React, { useState, useRef } from 'react';
import { ActionType, ProList } from '@ant-design/pro-components';
import { Button, Space, Modal } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import styles from './carrierStyle.less';
// import AddForm from './AddForm';
const { confirm } = Modal;
export default function Index() {
  const ref = useRef<ActionType>();

  const [activeKey, setActiveKey] = useState<React.Key | undefined>('tab1');
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据
  const [selectRowItem, setSelectRowItem] = useState(null); //选中数据
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  //   const [editItem, setEditItem] = useState(null); //编辑数据
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
    setSelectRowKey([]);
  };
  // 编辑
  const handleEdit = () => {
    setEditItem(selectRowItem);
    setAddFormVisible(true);
  };
  // 删除
  const showDeleteConfirm = () => {
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定删除这条数据吗？',
      onOk() {
        console.log('OK');
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  return (
    <>
      <ProList
        actionRef={ref}
        className={styles.listWarp}
        tableAlertRender={false}
        toolBarRender={() => {
          return [
            <Button
              key="1"
              type="primary"
              onClick={() => {
                setAddFormVisible(true);
              }}
            >
              新建
            </Button>,

            <Button key="2" disabled={!selectRowKey.length} onClick={handleEdit}>
              修改
            </Button>,
            <Button key="3" disabled={!selectRowKey.length} danger onClick={showDeleteConfirm}>
              删除
            </Button>,
          ];
        }}
        rowKey="id"
        request={async (params = {}) => {
          console.log(params, 'params');
          return {
            data: [
              {
                id: 'sss',
                name: '汉世伟',
                username: '张三',
                time: '2021-02-03',
                money: 2000,
                address: '安徽省',

                avatar: 'https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg',
              },
              {
                id: 'aaa',
                name: '史记生物',
                username: '张三',
                time: '2021-02-03',
                money: 2000,
                address: '安徽省',

                avatar: 'https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg',
              },
            ],
            success: true,
          };
        }}
        search={{}}
        pagination={{
          pageSize: 5,
        }}
        rowSelection={{
          ...rowSelection,
          type: 'radio',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
        metas={{
          avatar: {
            dataIndex: 'avatar',
            search: false,
            render: (_, row) => {
              return <img src={row.avatar} style={{ width: 150, height: 100 }} />;
            },
          },
          title: {
            title: '公司名称',
            dataIndex: 'name',
            render: (_, row) => {
              const { name, username, time, money } = row;
              return (
                <Space size={0}>
                  <span>公司名称【{name}】</span>
                  <span>法人代表【{username}】</span>
                  <span>注册时间【{time}】</span>
                  <span>注册资金【{money}】</span>
                </Space>
              );
            },
          },
          description: {
            dataIndex: 'address',
            search: false,
            render: (_, row) => {
              return (
                <div>
                  <div>
                    <Space size={0}>
                      <span>公司地址【安徽省安庆市】</span>
                      <span>联系方式【17878349432】</span>
                      <span>公司资质【好公司好公司】</span>
                    </Space>
                  </div>
                  <div>
                    <Space size={0}>
                      <span>营业执照【已上传（点击查看）】</span>
                      <span>道路运输许可证【未上传（点击上传）】</span>
                    </Space>
                  </div>
                  <div>
                    <Space size={0}>
                      <span>合同有效期【2022-02-02】</span>
                    </Space>
                  </div>
                </div>
              );
            },
          },

          // actions: {
          //   render: (text, row) => [
          //     <Button>自有车辆</Button>,
          //     <Button>所属驾驶员</Button>
          //   ],
          //   search: false,
          // },
          status: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '合作状态',
            valueType: 'select',
            valueEnum: {
              all: { text: '全部' },
              open: {
                text: '合作中',
              },
              closed: {
                text: '终止合作',
              },
            },
          },
        }}
        toolbar={{
          menu: {
            activeKey,
            items: [
              {
                key: 'tab1',
                label: <span>全部实验室(99)</span>,
              },
              {
                key: 'tab2',
                label: <span>我创建的实验室(88)</span>,
              },
            ],
            onChange(key) {
              setActiveKey(key);
            },
          },
          search: {
            onSearch: (value: string) => {
              alert(value);
            },
          },
          actions: [
            <Button type="primary" key="primary">
              新建实验
            </Button>,
          ],
        }}
      />
    </>
  );
}
