/*
 * @fileTile: 横向滚动单元格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-06-29 09:34:53
 * @LastEditTime: 2022-06-29 13:56:55
 */
import React from 'react'
import { Tooltip } from 'antd'
import styles from '@/pages/commonStyle.less'
export default function ScrollColumn(props: any) {
    const { title } = props;
    return (
        <Tooltip title={title}>
            <div className={`${styles.scrollWarp}`}>
                <div className={styles.sport_son}>
                    <span>{title}</span>
                </div>
            </div>
        </Tooltip>

    )
}
