/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-26 13:24:47
 * @LastEditTime: 2022-07-29 15:48:08
 */
import React from 'react'
import { Button, Result } from 'antd';
import { useModel } from 'umi';

import { UserOutlined } from '@ant-design/icons'
import {IMAGE_PATH} from '@/utils/common'
import styles from './index.less'
export default function PageIndex() {
    const { initialState } = useModel('@@initialState');
    const currentUser= initialState?.currentUser
    return (
        <div className={styles.indexNormal}>
           <div className={styles.resultWarp}>
           <Result
                icon={<UserOutlined style={{ fontSize: 80 }} />}
                title={<div style={{ fontSize: 20 }}>
                    <div>{currentUser?.userName}</div>
                    <div>{currentUser?.nickName}</div>
                </div>}
                subTitle={<div style={{ fontSize: 32, color: '#000' }}>欢迎进入物流系统！</div>}
            />
           </div>
          <div className={styles.footerWarp}>
            <div className={styles.footerImg}>
                <img src={`${IMAGE_PATH}/logo.png`} alt="" />
            </div>
            <div>天邦食品股份有限公司</div>
            <div>版本号：V1.0.0</div>
          </div>
        </div>
    )
}
