/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-20 14:43:47
 * @LastEditTime: 2023-03-16 08:45:27
 */
import React, { useState } from 'react';
import { CloseCircleOutlined } from '@ant-design/icons';
import { Button, Space } from 'antd';
import styles from './upload.less';

export default function UploadError(props: any) {
  const { importFile, setIsError, handleCancel, downloadModelFile, isColdOrder, value } = props;
  const title =
    value.msg.indexOf('订单号已存在') > -1
      ? '订单号已存在重复，请核对并修改以下信息:'
      : '请核对并修改以下信息后，重新操作:';
  return (
    <div className={styles.uploadWarp}>
      <div className={styles.uploadTitle}>
        <CloseCircleOutlined className={styles.closeIcon} />
        <span>导入失败</span>
      </div>
      <div className={styles.uploadSubTitle}>
        【{importFile?.name}】导入失败,{title}
      </div>
      <div className={styles.uploadContent}>
        <p>
          <CloseCircleOutlined className={styles.closeIcon} /> {value.msg}
        </p>
        {/* {value.code == '5000' || (value.msg.indexOf('订单号已存在')>-1) ? (
          <p>
            <CloseCircleOutlined className={styles.closeIcon} /> {value.msg}
          </p>
        ) : (
          <>
            <p>
              <CloseCircleOutlined className={styles.closeIcon} />
              你的表格不符合规范，
              <span
                className={`${styles.downLoad} ${styles.downLoadColor}`}
                onClick={downloadModelFile}
              >
                立即下载模板
              </span>
            </p>
            <p>
              <CloseCircleOutlined className={styles.closeIcon} />
              你导入的文档不是EXCEL表格，请重新选择
            </p>
            <p>
              <CloseCircleOutlined className={styles.closeIcon} /> 网络传输失败，请检查您的网络
            </p>
            <p>
              <CloseCircleOutlined className={styles.closeIcon} />
              数据合法性校验未通过，请检查是否存在
              <span className={styles.downLoadColor}>
                重复订单编号、订单编号为空或订单命名不规范
              </span>
            </p>
          </>
        )} */}
        {isColdOrder ? (
          <p>
            <CloseCircleOutlined className={styles.closeIcon} />
            数据合法性校验未通过，请检查是否存在
            <span className={styles.downLoadColor}>
              运单号、销售单号、业务员、货物类型不能为空；销售单、业务员、客户要一一对应，并且货物名称不能重复
            </span>
          </p>
        ) : (
          ''
        )}
      </div>
      <Space className={styles.btnWarp}>
        <Button
          onClick={() => {
            handleCancel();
          }}
        >
          取消
        </Button>
        <Button
          type="primary"
          onClick={() => {
            setIsError(false);
          }}
        >
          重新导入
        </Button>
      </Space>
    </div>
  );
}
