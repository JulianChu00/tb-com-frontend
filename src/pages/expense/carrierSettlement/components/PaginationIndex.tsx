/*
 * @fileTile:自定义分页组件
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-21 09:23:47
 * @LastEditTime: 2022-11-22 16:10:23
 */
import React from 'react';
import { Pagination } from 'antd';
import styles from '../indexStyle.less';

interface pageProps {
  total: number;
  current: number;
  pageSize: number;
  onChangePage: (page: number, pageSize: number) => void;
}
const PaginationIndex: React.FC<pageProps> = (props) => {
  const { total, current, pageSize, onChangePage } = props;
  return (
    <div className={styles.pageWarp} style={{ display: total ? 'block' : 'none' }}>
      <Pagination
        size="small"
        total={total}
        showSizeChanger={true}
        pageSize={pageSize}
        current={current}
        showTotal={(total) => `合计 ${total} 条`}
        onChange={(page: number, pageSize: number) => {
          onChangePage(page, pageSize);
        }}
      />
    </div>
  );
};
export default PaginationIndex;
