/*
 * @fileTile:表格操作按钮
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-18 09:48:50
 * @LastEditTime: 2022-11-28 16:39:50
 */
import React from 'react';
import { Button, Space, Modal } from 'antd';
import styles from '../expenseStyle.less';

import styles1 from '@/pages/commonStyle.less';
const { confirm } = Modal;
// 表格左侧节点操作
export const LeftStatusAction = (props: any) => {
  const { onSapSave, currentUser, isCompositeSubmit } = props;
  const currentUserRole = currentUser.roles || [];
  // 确认框
  const handleShowConfirm = (key: string) => {
    confirm({
      title: '操作确认',
      content: (
        <div>
          <p>请确认是否数据已经核对完成，操作后无法回退，请知悉！！！</p>
          {/* 存在包月分摊费用 才出现以下提示 */}
          <p style={{ color: 'red' }}>*Tis:当前存在包月结算，请确认是否已分摊</p>
        </div>
      ),
      onOk() {
        handleSecondShowConfirm(key);
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  // 二次确认框
  const handleSecondShowConfirm = (key: string) => {
    confirm({
      title: '再次操作确认',
      content: (
        <div>
          <p style={{ color: 'red' }}>请确认是否数据已经核对完成，操作后无法回退，请知悉！！！</p>
          {/* 存在包月分摊费用 才出现以下提示 */}
          <p style={{ color: 'red' }}>*Tis:当前存在包月结算，请确认是否已分摊</p>
        </div>
      ),
      onOk() {
        // 综合部核对
        if (key === 'compositeSubmit') {
          onSapSave({ buttonType: 'composite' });
          return;
        }
        // 财务部核对
        if (key === 'financeSubmit') {
          onSapSave({ buttonType: 'finance' });

          return;
        }
        // 上传sap
        if (key === 'sapSubmit') {
          onSapSave({ buttonType: 'sap' });

          return;
        }
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  return (
    <div>
      {/* 综合部物流专员、管理员*/}
      {currentUserRole.includes(isCompositeSubmit) || currentUserRole.includes('admin') ? (
        <Button
          className={styles.tableActionBtn}
          key="compositeSubmit"
          onClick={() => {
            handleShowConfirm('compositeSubmit');
          }}
        >
          综合部核对完成
        </Button>
      ) : (
        ''
      )}
      {/*财务部会计角色 、管理员*/}
      {currentUserRole.includes('cwbkj') || currentUserRole.includes('admin') ? (
        <Button
          className={styles.tableActionBtn}
          key="financeSubmit"
          onClick={() => {
            handleShowConfirm('financeSubmit');
          }}
        >
          财务核对完成
        </Button>
      ) : (
        ''
      )}

      {/*财务部会计角色、管理员 */}
      {currentUserRole.includes('cwbkj') || currentUserRole.includes('admin') ? (
        <Button
          className={styles.tableActionBtn}
          key="sapSubmit"
          onClick={() => {
            handleShowConfirm('sapSubmit');
          }}
        >
          上传SAP
        </Button>
      ) : (
        ''
      )}
      <Button
        className={styles.tableActionBtn}
        key="sapSave"
        type="primary"
        onClick={() => {
          onSapSave({ buttonType: 'saveData' });
        }}
      >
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
