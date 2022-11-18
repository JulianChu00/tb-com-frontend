/*
 * @fileTile:表格操作按钮
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-18 09:48:50
 * @LastEditTime: 2022-11-18 10:00:14
 */
import React from 'react';
import { Button, Space } from 'antd';
import styles from '../indexStyle.less';
import styles1 from '@/pages/commonStyle.less';

// 表格左侧节点操作
export const LeftStatusAction = (props: any) => {
  const { onCompositeSubmit, onFinanceSubmit, onSapSave, onSapSubmit } = props;
  return (
    <div>
      <Button className={styles.tableActionBtn} key="compositeSubmit" onClick={onCompositeSubmit}>
        综合部核对完成
      </Button>
      <Button className={styles.tableActionBtn} key="financeSubmit" onClick={onFinanceSubmit}>
        财务核对完成
      </Button>
      <Button className={styles.tableActionBtn} key="sapSubmit" onClick={onSapSubmit}>
        上传SAP
      </Button>
      <Button className={styles.tableActionBtn} key="sapSave" type="primary" onClick={onSapSave}>
        保存数据
      </Button>
      <span className={styles.remark}>
        *注意：核对完成后信息即流转到下一个环节，不可回退，请注意！
      </span>
    </div>
  );
};
// 表格右侧通用操作
export const RightNormalAction = (props: any) => {
  const { oncSapShare, exportLoading, onDownLoadData, setUploadModalVisible } = props;
  return (
    <Space>
      <span className={styles1.operateText}>结算规则表查看</span>
      <Button className={styles.tableActionBtn} key="pigSapShare" onClick={oncSapShare}>
        包月车费用分摊
      </Button>

      <Button
        className={styles.tableActionBtn}
        loading={exportLoading}
        key="export"
        type="primary"
        onClick={onDownLoadData}
      >
        导出
      </Button>

      <Button
        className={styles.tableActionBtn}
        key="import"
        type="primary"
        onClick={() => {
          setUploadModalVisible(true);
        }}
      >
        导入
      </Button>
    </Space>
  );
};
