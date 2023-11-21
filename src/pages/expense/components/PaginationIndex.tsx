/*
 * @fileTile:自定义分页组件
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-21 09:23:47
 * @LastEditTime: 2022-11-28 13:42:37
 */
import React from 'react';
import { Pagination, Modal } from 'antd';
import styles from '../expenseStyle.less';
import { PAGE_PROPS } from '@/utils/common';

interface pageProps {
  total: number;
  current: number;
  pageSize: number;
  onChangePage: (page: number, pageSize: number) => void;
  needConfirm: boolean; // 是否需要确认提示
}
const PaginationIndex: React.FC<pageProps> = (props) => {
  const { total, current, pageSize, onChangePage, needConfirm = true } = props;

  return (
    <div className={styles.pageWarp} style={{ display: total ? 'block' : 'none' }}>
      <Pagination
        total={total}
        pageSize={pageSize}
        current={current}
        {...PAGE_PROPS}
        showTotal={(total) => `合计 ${total} 条`}
        onChange={(page: number, pageSize: number) => {
          needConfirm
            ? Modal.confirm({
                title: '提示',
                content: '请确认当前页数据已保存',
                onOk() {
                  onChangePage(page, pageSize);
                },
                onCancel() {
                  return;
                },
              })
            : onChangePage(page, pageSize);
        }}
      />
    </div>
  );
};
export default PaginationIndex;
