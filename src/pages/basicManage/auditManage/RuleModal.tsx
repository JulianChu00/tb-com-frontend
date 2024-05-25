/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-05-20 09:30:54
 * @LastEditTime: 2024-05-25 15:02:43
 */
import React from 'react';
import { Row, Col, Modal } from 'antd';
import { exportData, exportFile } from '@/utils/utils';
export default function RuleModal(props: any) {
  const { ruleModalVisible, setRuleModalVisible, editItem, oldRuleItem } = props;
  const oldParamArr = oldRuleItem.param || [];
  // console.log(oldRuleItem, editItem);
  const handleCancel = () => {
    setRuleModalVisible(false);
  };
  const showData = (data: number | string) => {
    // 如果data是number类型
    if (typeof data === 'number') {
      return data == 0 ? 0 : data;
    } else {
      return data || '-';
    }
  };

  const handleDownload = (it: any) => {
    exportFile('/logistics/fileUploadBase/download', { id: it.fileId }, it.fileName);
  };
  return (
    <Modal
      title="审核内容详情"
      visible={ruleModalVisible}
      footer={null}
      onCancel={handleCancel}
      width={700}
      bodyStyle={{ maxHeight: 600, overflowY: 'auto' }}
    >
      {Array.isArray(editItem.param) && editItem.param.length ? (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontWeight: 'bold' }}>{editItem.title}</div>
          {editItem.param.map((detail: any, index: number) => {
            const oldItem = oldParamArr.find((old) => old.id === detail.id) || {};
            const {loadingFactoryName,unloadingFactoryName}=oldItem;
            return (
              <div>
                {detail.feeName === '吨位运费' ? detail.feeName : `第${index + 1}项`}：
                {detail.feeName === '吨位运费'&&loadingFactoryName&&unloadingFactoryName
                  ? `${loadingFactoryName}——${unloadingFactoryName}`
                  : ''}
                {detail.contents.map((it: any) => {
                  return (
                    <div>
                      {it.name}:【<span style={{ color: '#108ee9' }}>{showData(it.before)}</span>
                      】改为 【<span style={{ color: '#108ee9' }}>{showData(it.after)}</span>】
                    </div>
                  );
                })}
              </div>
            );
          })}

          <div>备注：{editItem.remark}</div>
          <div style={{ display: 'flex' }}>
            <span>附件：</span>
            <div>
              {editItem.files.map((it) => {
                return (
                  <div
                    onClick={() => {
                      handleDownload(it);
                    }}
                    style={{ color: '#108ee9', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    {it.fileName}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        ''
      )}
    </Modal>
  );
}
