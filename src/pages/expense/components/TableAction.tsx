/*
 * @fileTile:表格操作按钮
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-18 09:48:50
 * @LastEditTime: 2023-06-01 14:48:55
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
const confirmText = {
  resettlement: {
    title: '重新结算',
    content: '是否确认批量删除选中结算单及相关联的其他结算单？',
    tips: '请您确保选择的结算单数据准确，',
  },
  rollback: {
    title: '再次修订',
    content: '是否确认对所选数据进行再次修订的批量处理？',
    tips: '请您对所选数据仔细核对并确保选择的结算单数据准确，',
  },
};
// 查询是否按照节点状态显示按钮
const isShowBtnByStatus = (rows: any, status: any) => {
  let otherData = [];

  if (Array.isArray(status)) {
    otherData = rows.filter((item: any) => {
      return !status.find((prop) => {
        return prop == item.stateCode;
      });
    });
  } else {
    otherData = rows.filter((it: any) => it.stateCode !== status);
  }

  // 找出是否含有其他节点的数据
  if (otherData.length) {
    return true;
  }
  return false;
};
// 表格左侧节点操作
export const LeftStatusAction = (props: any) => {
  const { onSapSave, isZHBCheck, isCWBCheck, selectedRows, isRegion = false, isOperate } = props;
  // 确认框
  const handleShowConfirm = (key: string) => {
    if (['resettlement', 'rollback'].includes(key)) {
      handleResetConfirm(key);
      return;
    }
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
  // 重新结算、再次修订弹窗
  const handleResetConfirm = (key: string) => {
    confirm({
      title: `批量${confirmText[key].title}`,
      content: (
        <div>
          <p>{confirmText[key].content}</p>
          {/* 存在包月分摊费用 才出现以下提示 */}
          <p style={{ color: 'red' }}>
            {confirmText[key].tips}该操作一旦执行无法回退，请谨慎操作！
          </p>
        </div>
      ),
      onOk() {
        handleSecondResetConfirm(key);
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };

  // 重新结算、再次修订二次弹窗
  const handleSecondResetConfirm = (key: string) => {
    confirm({
      title: '再次确认',
      content: (
        <div>
          <p>请您再次确认是否需要批量{confirmText[key].title}？</p>
          {/* 存在包月分摊费用 才出现以下提示 */}
          <p style={{ color: 'red' }}>该操作一旦执行无法回退，请谨慎操作！</p>
        </div>
      ),
      onOk() {
        // 重新结算
        if (key === 'resettlement') {
          onSapSave({ buttonType: 'resettlement' });
          return;
        }
        // 再次修订
        if (key === 'rollback') {
          onSapSave({ buttonType: 'rollback' });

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
      {isOperate ? (
        ''
      ) : isZHBCheck ? (
        <Button
          className={styles.tableActionBtn}
          key="compositeSubmit"
          disabled={isShowBtnByStatus(selectedRows, [1, 2])}
          onClick={() => {
            handleShowConfirm('compositeSubmit');
          }}
        >
          {isRegion ? '物流内勤核对完成' : '综合部核对完成'}
        </Button>
      ) : (
        ''
      )}
      {/*财务部会计角色 、管理员*/}
      {isCWBCheck && !isOperate ? (
        <Button
          className={styles.tableActionBtn}
          key="financeSubmit"
          onClick={() => {
            handleShowConfirm('financeSubmit');
          }}
          disabled={isShowBtnByStatus(selectedRows, [3, 4])}
        >
          {isRegion ? '大区财务核对完成' : '财务核对完成'}
        </Button>
      ) : (
        ''
      )}
      {isOperate ? (
        ''
      ) : isCWBCheck && isZHBCheck && !isShowBtnByStatus(selectedRows, [1, 2, 3, 4, 5, 6]) ? (
        false
      ) : (!isShowBtnByStatus(selectedRows, [1, 2]) && isZHBCheck) ||
        (!isShowBtnByStatus(selectedRows, [3, 4, 5, 6]) && isCWBCheck) ? (
        false
      ) : true ? (
        ''
      ) : (
        <Button
          className={styles.tableActionBtn}
          key="resettlement"
          disabled={
            isCWBCheck && isZHBCheck && !isShowBtnByStatus(selectedRows, [1, 2, 3, 4, 5, 6])
              ? false
              : (!isShowBtnByStatus(selectedRows, [1, 2]) && isZHBCheck) ||
                (!isShowBtnByStatus(selectedRows, [3, 4, 5, 6]) && isCWBCheck)
              ? false
              : true
          }
          onClick={() => {
            handleShowConfirm('resettlement');
          }}
        >
          重新结算
        </Button>
      )}

      {isCWBCheck && !isRegion && !isOperate ? (
        <Button
          className={styles.tableActionBtn}
          key="rollback"
          disabled={isShowBtnByStatus(selectedRows, 7)}
          onClick={() => {
            handleShowConfirm('rollback');
          }}
        >
          再次修订
        </Button>
      ) : (
        ''
      )}
      {/*财务部会计角色、管理员 */}
      {isCWBCheck && !isRegion && !isOperate ? (
        <Button
          className={styles.tableActionBtn}
          key="sapSubmit"
          disabled={isShowBtnByStatus(selectedRows, [5, 6])}
          onClick={() => {
            handleShowConfirm('sapSubmit');
          }}
        >
          上传SAP
        </Button>
      ) : (
        ''
      )}
      {(isZHBCheck || isCWBCheck) && !isOperate ? (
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
      <br />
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
    settleType,
    isRegion,
    AHregion,
    isOperate,
  } = props;

  // 包月分摊接口
  const sapShareFun = {
    pigCarrier: carrierPigSapShare,
    feedCarrier: carrierFeedSapShare,
    regionPigCarrier: carrierPigSapShare,
    regionFeedCarrier: carrierFeedSapShare,
    pigCustomer: customerPigSapShare,
    feedCustomer: customerFeedSapShare,
    regionPigCustomer: customerPigSapShare,
    regionFeedCustomer: customerFeedSapShare,
  };
  // 结算规则表下载参数
  const ruleFileFun = {
    // 承运商结算规则表下载key
    pigCarrier: 'settle.rule.carrier.fileId', //'settle.rule.fileId',
    feedCarrier: 'settle.rule.carrier.fileId',
    // 客户结算规则表下载key
    pigCustomer: 'settle.rule.customer.fileId',
    feedCustomer: 'settle.rule.customer.fileId',
    // 大区结算-承运商
    regionPigCarrier:AHregion?'settle.rule.pig.fileId.202': 'settle.rule.pig.fileId.105',
    regionFeedCarrier: AHregion?'settle.rule.feed.fileId.202':'settle.rule.feed.fileId.105',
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
      okText: '确认分摊',
      cancelText: '取消',
    });
  };
  // 展示包月分摊列表
  const handleShowShareTable = () => {
    let data = getSubmitParams();
    // 承运商特殊规则标记
    if (['pigCarrier', 'feedCarrier', 'regionPigCarrier', 'regionFeedCarrier'].includes(fromType)) {
      data.specialSwitch = 0;
    } else {
      delete data.specialSwitch;
    }
    sapShareFun[fromType](data).then((res: any) => {
      if (res.code === 200) {
        let data = res.data || [];
        Modal.info({
          title: '分摊信息提醒',
          content: (
            <div>
              <ShareTableModal dataSource={data} />
            </div>
          ),
          onOk() {},
          width: 700,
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
      {/* 财务数据导出 */}
      {isOperate ? (
        ''
      ) : isCWBCheck ? (
        <ExportDataModal
          settleType={settleType}
          fromType={fromType}
          getQueryParams={getQueryParams}
        />
      ) : null}
      {isRegion ? (
        ''
      ) : (
        <span className={styles1.operateText} onClick={downloadFile}>
          结算规则表查看
        </span>
      )}
      {isOperate ? (
        ''
      ) : (isZHBCheck || isCWBCheck) && !isRegion ? (
        <Button className={styles.tableActionBtn} key="pigSapShare" onClick={handleSapShare}>
          包月车费用分摊
        </Button>
      ) : (
        ''
      )}

      {isZHBCheck || isCWBCheck || isOperate ? (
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

      {isOperate ? (
        ''
      ) : (isZHBCheck || isCWBCheck) && !isRegion ? (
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
