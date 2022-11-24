/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-20 14:43:47
 * @LastEditTime: 2022-11-24 10:05:35
 */
import React, { useState } from 'react';
import { CloseCircleOutlined } from '@ant-design/icons';
import { Button, Space } from 'antd';
import styles from './upload.less';

export default function UploadError(props: any) {
  const { importFile, setIsError, handleCancel, onDownloadModelFile, value } = props;
  return (
    <div className={styles.uploadWarp}>
      <div className={styles.uploadTitle}>
        <CloseCircleOutlined className={styles.closeIcon} />
        <span>导入失败</span>
      </div>
      <div className={styles.uploadSubTitle}>
        【{importFile?.name}】导入失败,请核对并修改以下信息后，重新操作：
      </div>
      <div className={styles.uploadContent}>
        {value.code == '5000' ? (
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
                onClick={onDownloadModelFile}
              >
                立即下载导出数据进行核对修改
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
              <span className={styles.downLoadColor}>重复结算单号、为空或数据异常</span>
            </p>
          </>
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
