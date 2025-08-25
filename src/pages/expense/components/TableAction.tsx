/*
 * @fileTile:表格操作按钮
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-18 09:48:50
 * @LastEditTime: 2024-09-29 10:55:05
 */
import React, { useEffect, useState } from 'react';
import {
  Button,
  Space,
  Modal,
  message,
  Tooltip,
  Popconfirm,
  Transfer,
  Tree,
  Switch,
  Checkbox,
  Form,
  InputNumber,
} from 'antd';
import styles from '../expenseStyle.less';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import type { DataNode } from 'antd/es/tree';
import {
  carrierPigSapShare,
  carrierFeedSapShare,
  customerPigSapShare,
  customerFeedSapShare,
  calcGuaranteeList,
  confirmGuarantee,
} from '@/services/Expense';
import { getModelFile, showSettleRuleFile } from '@/services/Logistics';

import styles1 from '@/pages/commonStyle.less';
import ShareTableModal from './ShareTableModal';
import { downloadUrl } from '@/utils/utils';
import { ExportDataModal } from './SettlementExportModal';
import TipsTable from './TipsTable';
import CreateOA from '@/pages/regionexpense/components/CreateOA';
import { SettingOutlined } from '@ant-design/icons';
import AbnormaModal from './AbnormaModal';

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
// 表格左侧节点操作
export const LeftStatusAction = (props: any) => {
  const {
    onSapSave,
    isZHBCheck,
    isCWBCheck,
    selectedRows,
    isRegion = false,
    isOperate,
    paymentFlag,
    setPaymentFlag,
    from,
    refreshData,
    bizType,
    abnormalStatus,
    filterAbnormal,
    rentalStatus,
    filterRental,
    userInfo,
    orderTypeList,
    getSubmitParams,
    fromType,
  } = props;
  const [abnormalVisible, setAbnormalVisible] = useState(false); //处理异常单据弹窗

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
  // 是否能处理异常数据
  // 仅在自己的节点可以进行操作
  const isCanHandleAbnormal = () => {
    const ZHB = [1, 2]; //综合部可操作的节点
    const CWB = [3, 4, 5, 6]; //财务部可操作的节点
    let otherData = [];
    if (isZHBCheck) {
      otherData = selectedRows.filter((item: any) => {
        return !ZHB.find((prop) => {
          return prop == item.stateCode;
        });
      });
    } else if (isCWBCheck) {
      otherData = selectedRows.filter((item: any) => {
        return !CWB.find((prop) => {
          return prop == item.stateCode;
        });
      });
    }
    // 找出是否含有其他节点的数据
    if (otherData.length) {
      return true;
    }
    return false;
  };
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
      onCancel() {},
    });
  };
  // 保存数据二次确认框
  const handleSaveSecondShowConfirm = () => {
    let open = true;
    confirm({
      title: '确认保存修改数据',
      content: (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              backgroundColor: '#eee',
              padding: 12,
              borderRadius: 4,
              marginBottom: 10,
            }}
          >
            <div style={{ width: 200 }}>请确认是否要使用最新的计费规则对选择单据进行重新计算</div>
            <Switch
              checkedChildren="开启"
              unCheckedChildren="关闭"
              defaultChecked
              onChange={(checked: boolean) => (open = checked)}
            />
          </div>
          <p style={{ color: 'red', marginBottom: 2 }}>
            *当前默认为需要进行重新计算合计，并刷新数据。
          </p>
          <p style={{ color: 'red' }}>
            *若仅修改【账期】，【成本中心】，【管理公司】，【运费归属】，请点击【关闭】。
          </p>
        </div>
      ),
      onOk() {
        onSapSave({ buttonType: open ? 'saveData' : 'saveNoSettle' });
      },
      onCancel() {},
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
      onCancel() {},
    });
  };
  // 重新结算、再次修订弹窗
  const handleResetConfirm = (key: string) => {
    // if (key === 'resettlement' && !selectedRows?.length) {
    //   message.error('请至少选择一条数据');
    //   return;
    // }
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
      onCancel() {},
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
      onCancel() {},
    });
  };
  // 是否能重算
  const isCanReset = () => {
    const zhb = !isShowBtnByStatus(selectedRows, [1, 2]) && isZHBCheck;
    const cwb = !isShowBtnByStatus(selectedRows, [3, 4, 5, 6]) && isCWBCheck;
    if (zhb || cwb) return false;
    return true;
  };
  // 处理单据异常
  const handleAbnormalData = () => {
    setAbnormalVisible(true);
  };
  const abnormaModalProps = {
    abnormalVisible,
    setAbnormalVisible,
    orderTypeList,
    selectedRows,
    getSubmitParams,
    fromType,
    refreshData,
  };
  return (
    <div>
      {/* 处理单据异常弹窗 */}
      {abnormalVisible ? <AbnormaModal {...abnormaModalProps} /> : ''}

      {['regionCarrier', 'regionCenter'].includes(from) ? (
        <>
          <CreateOA
            style={{ marginBottom: 10 }}
            selectedRows={selectedRows}
            defaultRadioValue={paymentFlag}
            onRadioChange={(val) => setPaymentFlag(val)}
            from={from}
            confirm={refreshData}
            bizType={bizType}
            beforeSubmit={() => onSapSave({ buttonType: 'createOA' })}
          />
          <br />
        </>
      ) : null}

      {/* 综合部物流专员、管理员*/}
      {isOperate ? (
        ''
      ) : isZHBCheck ? (
        <Tooltip title="*注意：核对完成后信息即流转到下一个环节，不可回退，请注意！">
          <Button
            className={styles.tableActionBtn}
            key="compositeSubmit"
            disabled={isShowBtnByStatus(selectedRows, [1, 2])}
            onClick={() => {
              handleShowConfirm('compositeSubmit');
            }}
          >
            {isRegion ? '物流内勤核对完成' : '核对完成'}
          </Button>{' '}
        </Tooltip>
      ) : (
        ''
      )}
      {/*财务部会计角色 、管理员*/}
      {isCWBCheck && !isOperate ? (
        <Tooltip title="*注意：核对完成后信息即流转到下一个环节，不可回退，请注意！">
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
        </Tooltip>
      ) : (
        ''
      )}
      {isOperate ? (
        ''
      ) : isCWBCheck || isZHBCheck ? (
        <Button
          className={styles.tableActionBtn}
          key="resettlement"
          disabled={isCanReset()}
          // disabled={
          //   !isShowBtnByStatus(selectedRows, [1, 2, 3, 4, 5, 6])
          //     ? false
          //     : (!isShowBtnByStatus(selectedRows, [1, 2]) && isZHBCheck) ||
          //       (!isShowBtnByStatus(selectedRows, [3, 4, 5, 6]) && isCWBCheck)
          //     ? false
          //     : true
          // }
          onClick={() => {
            handleShowConfirm('resettlement');
          }}
        >
          重算
        </Button>
      ) : null}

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
      {/* 针对大区的 有操作角色权限即可操作所有节点的退回 2023-0920改 */}
      {isCWBCheck && isRegion ? (
        <Button
          className={styles.tableActionBtn}
          key="rollback"
          onClick={() => {
            handleShowConfirm('rollback');
          }}
        >
          退回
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
        <Tooltip title={rentalStatus == 2 ? '请先保存/取消合作包月分摊' : ''}>
          <Button
            className={styles.tableActionBtn}
            key="sapSave"
            type="primary"
            disabled={rentalStatus == 2}
            onClick={handleSaveSecondShowConfirm}
          >
            保存数据
          </Button>
        </Tooltip>
      ) : (
        ''
      )}
      {abnormalStatus ? (
        <Button
          className={styles.tableActionBtn}
          key="filter"
          type="primary"
          onClick={filterAbnormal}
        >
          {abnormalStatus == 1 ? '筛选异常数据' : '退出异常数据筛选'}
        </Button>
      ) : null}
      <Button
        className={styles.tableActionBtn}
        key="handle"
        type="primary"
        onClick={handleAbnormalData}
        disabled={isCanHandleAbnormal()}
      >
        处理异常单据
      </Button>
      {rentalStatus && (userInfo?.userName == 'admin' || userInfo?.dept?.deptId == 201) ? (
        rentalStatus == 1 ? (
          <Button
            className={styles.tableActionBtn}
            key="startFilterRental"
            type="primary"
            style={{ backgroundColor: '#e6a23c', borderColor: '#e6a23c' }}
            onClick={() => filterRental('start')}
          >
            合作包月分摊
          </Button>
        ) : (
          <>
            <Button
              className={styles.tableActionBtn}
              key="saveFilterRental"
              type="primary"
              style={{ backgroundColor: '#e6a23c', borderColor: '#e6a23c' }}
              onClick={() => filterRental('save')}
            >
              保存
            </Button>
            <Button
              className={styles.tableActionBtn}
              key="cancelFilterRental"
              type="primary"
              style={{ backgroundColor: '#e6a23c', borderColor: '#e6a23c' }}
              onClick={() => filterRental('cancel')}
            >
              取消
            </Button>
          </>
        )
      ) : null}
      {/* <br /> */}
      {/* <span className={styles.remark}>
        *注意：核对完成后信息即流转到下一个环节，不可回退，请注意！
      </span> */}
    </div>
  );
};

// 表格右侧通用操作
export const RightNormalAction = (props: any) => {
  const {
    isCWBCheck,
    isExportDetail,
    ExportHandleDownLoadData,
    isZHBCheck,
    fromType,
    getSubmitParams,
    getQueryParams,
    exportLoading,
    exportLoadingDetail,
    onDownLoadData,
    setUploadModalVisible,
    refreshData,
    settleType,
    isRegion,
    AHregion,
    deptId,
    isOperate,
    displayCol,
    targetKeys,
    onTransferChange,
    selectedRowKeys,
  } = props;
  const [loading, setLoading] = useState(false);
  const [sapShareloading, setSapShareloading] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [shareVisible, setShareVisible] = useState(false); //包月分摊弹窗
  const [shareBtnLoading, setShareBtnLoading] = useState(false); //包月分摊按钮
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
  // // 结算规则表下载参数
  // const ruleFileFun = {
  //   // 承运商结算规则表下载key
  //   pigCarrier: 'settle.rule.carrier.fileId', //'settle.rule.fileId',
  //   feedCarrier: 'settle.rule.carrier.fileId',
  //   // 客户结算规则表下载key
  //   pigCustomer: 'settle.rule.customer.fileId',
  //   feedCustomer: 'settle.rule.customer.fileId',
  //   // 大区结算-承运商
  //   regionPigCarrier: `settle.rule.pig.fileId.${deptId}`,
  //   regionFeedCarrier: `settle.rule.feed.fileId.${deptId}`,
  // };
  // 结算规则表下载关联菜单参数
  const ruleFileFun = {
    pigCarrier: '2',
    feedCarrier: '2',
    // 客户结算规则表下载key
    pigCustomer: '1',
    feedCustomer: '1',
    // 大区结算-承运商
    regionPigCarrier: `3`,
    regionFeedCarrier: `3`,
  };
  const confirmCalcFee = (list: any) => {
    const needList = list.filter((val: any) => val.needSubsidy);
    confirmGuarantee(needList)
      .then((res: any) => {
        setLoading(false);
        if (res.code != 200) {
          message.error(res.msg);
          return;
        }
        const result = res.data || [];
        Modal.success({
          title: '补贴成功',
          content: (
            <TipsTable
              dataSource={result}
              tip="*注：已完成查询车次达不到保底费用的运费补贴"
              highLine={false}
            />
          ),
          width: 700,
          onOk: () => {
            refreshData();
          },
        });
      })
      .catch(() => {
        setLoading(false);
      });
  };
  const handleCacelFee = () => {
    const params = getQueryParams();
    calcGuaranteeList({ ...params, carChildPropertyCodeList: 4 })
      .then((res: any) => {
        setLoading(false);
        if (res.code == 200) {
          const dataList = res.data || [];
          Modal.confirm({
            title: '计算信息提醒',
            content: (
              <TipsTable
                dataSource={dataList}
                tip="*注：如果每月总运费（不含过路费）达不到保底费将补贴至保底运费，点击确认补贴则针对表单中蓝色车辆进行运费补贴，请仔细核对"
                highLine={true}
              />
            ),
            onOk() {
              setLoading(true);
              confirmCalcFee(dataList);
            },
            onCancel() {
              setLoading(false);
              refreshData();
            },
            width: 700,
            okText: '确认补贴',
            cancelText: '取消',
            okButtonProps: { disabled: !dataList.some((val: any) => val.needSubsidy) },
          });
        } else {
          message.error(res.msg);
        }
      })
      .catch((err) => {
        message.error(err);
        setLoading(false);
      });
  };
  // 保底费用计算
  const handleGuaranteedPrice = () => {
    const confirmModal = Modal.confirm({
      title: '租赁保底费用计算',
      content: (
        <>
          <div>即将对查询出来的车辆运输结果进行月总运费计算,</div>
          <div>其中月租赁保底车的运费将按照结算规则进行处理,</div>
          <div>若需要处理点击确认，若误操作请取消！</div>
        </>
      ),
      onOk() {
        setLoading(true);
        handleCacelFee();
      },
      onCancel() {
        setLoading(false);
      },
      okText: '确认计算',
      cancelText: '取消',
    });
  };
  // 分摊包月费用
  const handleSapShare = () => {
    setShareVisible(true);
    // Modal.confirm({
    //   title: '包月车费用分摊处理',
    //   content: (
    //     <div>
    //       当前将对查询出的结算单进行分摊处理，其中的包月车的租赁费和公里补贴费将按照结算规则进行处理，请确认，若误操作请取消！
    //     </div>
    //   ),
    //   onOk() {
    //     handleShowShareTable();
    //   },
    //   okText: '确认分摊',
    //   cancelText: '取消',
    // });
  };
  // 展示包月分摊列表
  const handleShowShareTable = (values: any) => {
    const { isMultiRule, monthlyShareAmount, subsidyAmount } = values;
    let data = {
      ...getSubmitParams(),
      isMultiRule: isMultiRule ? '1' : '0',
      monthlyShareAmount,
      subsidyAmount,
    };

    // 承运商特殊规则标记
    if (['pigCarrier', 'feedCarrier', 'regionPigCarrier', 'regionFeedCarrier'].includes(fromType)) {
      data.specialSwitch = 0;
    } else {
      delete data.specialSwitch;
    }
    if (!data.plateNumberList || !data.plateNumberList.length) {
      message.warn('请选择车牌号查询后再分摊');
      return;
    }
    setSapShareloading(true);
    setShareBtnLoading(true);
    sapShareFun[fromType](data)
      .then((res: any) => {
        setLoading(false);
        if (res.code === 200) {
          setShareBtnLoading(false);
          let data = res.data || [];
          setShareVisible(false);
          Modal.info({
            title: '分摊信息提醒',
            content: (
              <div>
                <ShareTableModal dataSource={data} />
              </div>
            ),
            okText: '知道了',
            onOk() {},
            width: 700,
          });
          refreshData();
        } else {
          setShareBtnLoading(false);

          message.error(res.msg || '分摊包月费用失败');
        }
      })
      .finally(() => setSapShareloading(false));
  };

  // 结算规则表下载
  const downloadFile = () => {
    showSettleRuleFile({ relationMenu: ruleFileFun[fromType] }).then((res: any) => {
      if (res.code == 200) {
        const data = res.data || [];
        const item = data?.[0] || {};
        let fileInfo = {};
        if (['pigCarrier', 'pigCustomer', 'regionPigCarrier'].includes(fromType)) {
          fileInfo = item?.pigFilePath;
        } else if (['feedCarrier', 'feedCustomer', 'regionFeedCarrier'].includes(fromType)) {
          fileInfo = item?.feedFilePath;
        }
        downloadUrl(fileInfo);
      } else {
        message.error(res.msg || '下载规则表失败');
      }
    });
  };
  const isChecked = (selectedKeys: (string | number)[], eventKey: string | number) =>
    selectedKeys.includes(eventKey);
  const generateTree = (treeNodes: DataNode[] = [], checkedKeys: string[] = []): DataNode[] =>
    treeNodes.map(({ children, ...props }) => ({
      ...props,
      disabled: checkedKeys.includes(props.key as string),
      children: generateTree(children, checkedKeys),
    }));
  // 导入置灰控制
  const isDisabledImport = () => {
    // 饲料结算单全部置灰
    return ['feedCustomer', 'feedCarrier', 'regionFeedCarrier'].includes(fromType);
  };
  const shareModalProps = {
    shareVisible,
    shareBtnLoading,
    setShareVisible,
    handleShowShareTable,
  };
  return (
    <Space>
      {shareVisible ? <ShareModal {...shareModalProps} /> : ''}
      {/* 财务数据导出 */}
      {[
        'feedCustomer',
        'feedCarrier',
        'carrierCold',
        'regionFeedCustomer',
        'regionFeedCarrier',
      ].includes(fromType) ? (
        ''
      ) : isOperate ? (
        ''
      ) : isCWBCheck ? (
        <ExportDataModal
          settleType={settleType}
          fromType={fromType}
          getQueryParams={getQueryParams}
        />
      ) : null}
      {/* {isRegion ? (
        ''
      ) : // 大区-承运商-猪只；大区-承运商-饲料去掉规则表查看
      fromType === 'regionFeedCarrier' || fromType === 'regionPigCarrier' ? (
        ''
      ) : (
        <span className={styles1.operateText} onClick={downloadFile}>
          结算规则表查看
        </span>
      )} */}
      {/* 只有广西大区 大区-承运商-生猪结算页面才有保底费用计算按钮 */}
      {deptId == '201' && fromType === 'regionPigCarrier' ? (
        <Button
          className={styles.tableActionBtn}
          loading={loading}
          key="pigSapShare"
          onClick={handleGuaranteedPrice}
        >
          保底费用计算
        </Button>
      ) : null}
      {isOperate ? (
        ''
      ) : (isZHBCheck || isCWBCheck) && !isRegion ? (
        <Button
          className={styles.tableActionBtn}
          loading={sapShareloading}
          key="pigSapShare"
          onClick={handleSapShare}
          disabled={selectedRowKeys && selectedRowKeys.length}
        >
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
      {isExportDetail ? (
        <Button
          className={styles.tableActionBtn}
          loading={exportLoadingDetail}
          onClick={ExportHandleDownLoadData}
          key="goodsExport"
          type="primary"
        >
          导出货物明细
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
          disabled={isDisabledImport()}
          onClick={() => {
            setUploadModalVisible(true);
          }}
        >
          导入
        </Button>
      ) : (
        ''
      )}
      <Tooltip title="自定义列">
        <Popconfirm
          key="setting"
          icon={<></>}
          placement="bottomRight"
          showCancel={false}
          title={
            <Transfer
              dataSource={displayCol}
              listStyle={{ height: 470, width: 220 }}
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
    </Space>
  );
};
function ShareModal(props: any) {
  const { shareVisible, shareBtnLoading, setShareVisible, handleShowShareTable } = props;
  const [ruleCheck, setRuleCheck] = useState(false);
  const [form] = Form.useForm();
  const handleOk = (values: any) => {
    handleShowShareTable(values);
  };

  const handleCancel = () => {
    setShareVisible(false);
  };

  const onValuesChange = (changedValues: any, allValues: any) => {
    const { isMultiRule } = allValues;
    setRuleCheck(isMultiRule);
  };
  return (
    <Modal
      title="包月车费用分摊处理"
      visible={shareVisible}
      onCancel={handleCancel}
      okText="确认分摊"
      okButtonProps={{
        htmlType: 'submit',
        form: 'form',
        disabled: shareBtnLoading,
        loading: shareBtnLoading,
      }}
      // onOk={handleConfirm}
    >
      <div>
        <div>
          当前将对查询出的结算单进行分摊处理，其中的包月车的租赁费和公里补贴费将按照结算规则进行处理，请确认，若误操作请取消！
        </div>
        <div>
          <Form
            name="form"
            form={form}
            labelCol={{ span: 8 }}
            wrapperCol={{ span: 16 }}
            onFinish={handleOk}
            onValuesChange={onValuesChange}
            autoComplete="off"
          >
            <Form.Item label="" name="isMultiRule" valuePropName="checked">
              <Checkbox>多规则包月分摊</Checkbox>
            </Form.Item>
            {ruleCheck ? (
              <>
                <p style={{ color: 'red' }}>
                  Tips：当前跨大区包车分摊处理，分摊费用根据单个单据的结算里程在总结算里程占比计算，若该车辆查询的结算单中存在多个大区任务，则置灰使用设置的包月费用计算！
                </p>
                <p style={{ color: 'red' }}>
                  公里补贴费也是按照总金额在所有运输单总结算里程占比计算，若误操作，请取消【勾选】或点击【取消】按钮！
                </p>
              </>
            ) : (
              ''
            )}
            {ruleCheck ? (
              <Form.Item
                label="设置包月分摊总金额"
                name="monthlyShareAmount"
                rules={[
                  { required: true, message: '请设置包月分摊总金额' },
                  {
                    pattern: /^([+-]?[1-9]\d*|[0])(\.\d{1,2})?$/,
                    message: '保留两位小数',
                  },
                ]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="输入金额，两位小数" />
              </Form.Item>
            ) : (
              ''
            )}

            {ruleCheck ? (
              <Form.Item
                label="设置公里补贴总金额"
                name="subsidyAmount"
                rules={[
                  { required: true, message: '请设置公里补贴总金额' },
                  {
                    pattern: /^([+-]?[1-9]\d*|[0])(\.\d{1,2})?$/,
                    message: '保留两位小数',
                  },
                ]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="两位小数，可以为0" />
              </Form.Item>
            ) : (
              ''
            )}
          </Form>
        </div>
      </div>
    </Modal>
  );
}
