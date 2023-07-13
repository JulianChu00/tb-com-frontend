/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-11 14:49:42
 * @LastEditTime: 2023-07-12 16:22:31
 */
import React, { useState, useRef, useEffect } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import { Button, Modal, Tooltip } from 'antd';
import ProTable, { ActionType } from '@ant-design/pro-table';
import moment from 'moment';
import { getFormatDate } from '@/utils/utils';
import { carrierPigColumns,carrierFeedColumns,customerPigColumns,customerFeedColumns } from './detailTableColumns';
// 数据状态
export const dataStatusList = {
  '0': '全部',
  1: '待提交',
  2: '已提交',
  3: '异常',
};

export default function Index(props: any) {
  const [loading, setLoading] = useState(false);
  const { detailModalVisible, setDetailModalVisible } = props; //详情弹窗

  const handleCancel = () => {
    setDetailModalVisible(false);
  };

  return (
    <Modal
      title="查看详情"
      visible={detailModalVisible}
      onCancel={handleCancel}
      width="80%"
      footer={[<Button onClick={handleCancel}>关闭</Button>]}
    >
      <GridContent>
        <ProTable
          columns={customerPigColumns}
          loading={loading}
          options={false}
          tableAlertRender={false}
          rowKey="id"
          postData={(item) => {
            setLoading(false);
            return item;
          }}
          search={false}
          dataSource={[{ id: 11 }]}
          scroll={{ x: 1200 }}
          // request={(params, sorter) => {
          //   setLoading(true);
          //   return getFileList(params);
          // }}
        ></ProTable>
      </GridContent>
    </Modal>
  );
}
