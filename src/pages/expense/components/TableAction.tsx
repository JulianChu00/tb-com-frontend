/*
 * @fileTile:表格操作按钮
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-18 09:48:50
 * @LastEditTime: 2022-12-01 15:19:26
 */
import React from 'react';
import { Button, Space, Modal, message } from 'antd';
import styles from '../expenseStyle.less';
import {
  carrierPigSapShare,
  carrierFeedSapShare,
  customerPigSapShare,
  customerFeedSapShare,
} from '@/services/Expense';
import { getModelFile } from '@/services/Logistics';

import styles1 from '@/pages/commonStyle.less';
import ShareTableModal from './ShareTableModal';
import { downloadUrl } from '@/utils/utils';
import { ExportDataModal } from './SettlementExportModal';

const { confirm } = Modal;
// 表格左侧节点操作
export const LeftStatusAction = (props: any) => {
  const { onSapSave, isZHBCheck, isCWBCheck } = props;
  // 确认框
  const handleShowConfirm = (key: string) => {
    confirm({
      title: '操作确认',
      content: (
        <div>
          <p>请确认是否数据已经核对完成，操作后无法回退，请知悉！！！</p>
          {/* 存在包月分摊费用 才出现以下提示 */}
          <p style={{ color: 'red' }}>*Tips:当前存在包月结算，请确认是否已分摊</p>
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
          <p style={{ color: 'red' }}>*Tips:当前存在包月结算，请确认是否已分摊</p>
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
      {isZHBCheck ? (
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
      {isCWBCheck ? (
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
      {isCWBCheck ? (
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
      {isZHBCheck || isCWBCheck ? (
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
      ) : (
        ''
      )}
      <span className={styles.remark}>
        *注意：核对完成后信息即流转到下一个环节，不可回退，请注意！
      </span>
    </div>
  );
};
// 表格右侧通用操作
export const RightNormalAction = (props: any) => {
  const {
    isCWBCheck,
    isZHBCheck,
    fromType,
    getSubmitParams,
    getQueryParams,
    exportLoading,
    onDownLoadData,
    setUploadModalVisible,
    refreshData,
    settleType
  } = props;

  // 包月分摊接口
  const sapShareFun = {
    pigCarrier: carrierPigSapShare,
    feedCarrier: carrierFeedSapShare,
    pigCustomer: customerPigSapShare,
    feedCustomer: customerFeedSapShare,
  };
  // 结算规则表下载参数
  const ruleFileFun = {
    // 承运商结算规则表下载key
    pigCarrier: 'settle.rule.carrier.fileId', //'settle.rule.fileId',
    feedCarrier: 'settle.rule.carrier.fileId',
    // 客户结算规则表下载key
    pigCustomer: 'settle.rule.customer.fileId',
    feedCustomer: 'settle.rule.customer.fileId',
  };
  // 分摊包月费用
  const handleSapShare = () => {
    Modal.confirm({
      title: '包月车费用分摊处理',
      content: (
        <div>
          当前将对查询出的结算单进行分摊处理，其中的包月车的租赁费和公里补贴费将按照结算规则进行处理，请确认，若误操作请取消！
        </div>
      ),
      onOk() {
        handleShowShareTable();
      },
      okText: '确认',
      cancelText: '取消',
    });
  };
  // 展示包月分摊列表
  const handleShowShareTable = () => {
    let data = getSubmitParams();
    // 承运商特殊规则标记
    if (['pigCarrier', 'feedCarrier'].includes(fromType)) {
      data.specialSwitch = 0;
    } else {
      delete data.specialSwitch;
    }
    sapShareFun[fromType](data).then((res: any) => {
      if (res.code === 200) {
        let data = res.data || [];
        Modal.confirm({
          title: '分摊信息提醒',
          content: (
            <div>
              <ShareTableModal dataSource={data} />
            </div>
          ),
          onOk() {},
          width: 700,

          okText: '确认',
          cancelText: '取消',
        });
        refreshData();
      } else {
        message.error(res.msg || '分摊包月费用失败');
      }
    });
  };

  // 结算规则表下载
  const downloadFile = () => {
    getModelFile({ configKey: ruleFileFun[fromType] }).then((res: any) => {
      if (res.code === 200) {
        downloadUrl(res.msg);
      } else {
        message.error(res.msg || '下载规则表失败');
      }
    });
  };
  return (
    <Space>
      {/* 结算数据导出 */}
      {isCWBCheck ? <ExportDataModal settleType={settleType} getQueryParams={getQueryParams} /> : null}
      <span className={styles1.operateText} onClick={downloadFile}>
        结算规则表查看
      </span>
      {isZHBCheck || isCWBCheck ? (
        <Button className={styles.tableActionBtn} key="pigSapShare" onClick={handleSapShare}>
          包月车费用分摊
        </Button>
      ) : (
        ''
      )}

      {isZHBCheck || isCWBCheck ? (
        <Button
          className={styles.tableActionBtn}
          loading={exportLoading}
          key="export"
          type="primary"
          onClick={onDownLoadData}
        >
          导出
        </Button>
      ) : (
        ''
      )}

      {isZHBCheck || isCWBCheck ? (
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
      ) : (
        ''
      )}
    </Space>
  );
};
