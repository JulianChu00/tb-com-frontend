/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-17 17:44:54
 * @LastEditTime: 2024-01-19 10:38:51
 */
import { Button, Modal, Table } from 'antd';
import React from 'react';

export default function AbnormalModal(props: any) {
  const {
    abnormalVisible,
    abnormalData,
    setAbnormalVisible,
    handleImportFile,
    importFile,
    importLoading,
  } = props;
  const handleCancel = () => {
    setAbnormalVisible(false);
  };
  const handleOk = () => {
    handleImportFile({
      formData: importFile,
    });
  };
  const columns = [
    // {
    //   title: '位置',
    //   key: 'yearMonth',
    //   dataIndex: 'yearMonth',
    //   width: 150,
    //   ellipsis: true,
    // },
    {
      title: '异常说明',
      key: 'remark',
      dataIndex: 'remark',
      width: '100%',
      ellipsis: true,
    },
    // {
    //   title: '交易时间',
    //   key: 'yearMonth',
    //   dataIndex: 'yearMonth',
    //   width: 150,
    //   ellipsis: true,
    // },
    // {
    //   title: '车牌号',
    //   key: 'yearMonth',
    //   dataIndex: 'yearMonth',
    //   width: 150,
    //   ellipsis: true,
    // },
    // {
    //   title: '金额',
    //   key: 'yearMonth',
    //   dataIndex: 'yearMonth',
    //   width: 150,
    //   ellipsis: true,
    // },
  ];
  return (
    <Modal
      width={800}
      forceRender //关联form
      title="查看异常数据"
      destroyOnClose={true}
      visible={abnormalVisible}
      onCancel={handleCancel}
      bodyStyle={{ height: 700, overflow: 'auto' }}
      onOk={handleOk}
      okText="确认继续导入"
      okButtonProps={{
        loading: importLoading,
      }}
    >
      <div style={{ color: 'red' }}>
        *说明：一下是根据导入月度消费清单文件中数据与系统中数据校验匹配后的情况，根据提示复核后确认是否继续导入！
      </div>
      <Table dataSource={abnormalData} columns={columns} scroll={{ x: 600, y: 500 }} />
    </Modal>
  );
}
