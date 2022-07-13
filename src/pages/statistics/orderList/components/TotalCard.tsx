/*
 * @fileTile: 统计卡片
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 15:42:23
 * @LastEditTime: 2022-07-12 16:12:19
 */
import React from 'react'
import { BarsOutlined ,ShoppingCartOutlined,ShoppingOutlined,TagOutlined} from '@ant-design/icons'
import styles from '../orderStyle.less'
const data = [{
    number:1111,
    icon:<BarsOutlined style={{ fontSize: '60px', color: '#fff' }} />,
    title:'订单总数',
    background:'#36cfca'
},{
    number:2222,
    icon:<TagOutlined style={{ fontSize: '60px', color: '#fff' }} />,
    title:'分销记录',
    background:'#ff4d4f'
},{
    number:3333,
    icon:<ShoppingCartOutlined style={{ fontSize: '60px', color: '#fff' }} />,
    title:'商城订单',
    background:'#ffc53d'
},{
    number:'￥123876',
    icon:<ShoppingOutlined style={{ fontSize: '60px', color: '#fff' }} />,
    title:'交易记录',
    background:'#1890ff'
}]
export default function TotalCard() {
    return (
        <div className={styles.totalCardWarp}>
            {
                data.map((it:any,index) => {
                    return <div className={styles.totalCardItem} key={index}>
                        <div className={styles.totalCardItemLeft} style={{backgroundColor:it.background}}>
                            {it.icon}
                        </div>
                        <div className={styles.totalCardItemRight}>
                            <div className={styles.totalCardItemRightNum}>{it.number}</div>
                            <div>{it.title}</div>
                        </div>
                    </div>
                })
            }

        </div>
    )
}
