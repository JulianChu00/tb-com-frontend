/*
 * @fileTile: 统计信息卡片
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 16:12:00
 * @LastEditTime: 2022-07-12 16:42:16
 */
import React from 'react'
import { Button, Descriptions, Radio } from 'antd';
import styles from '../orderStyle.less'

const data = [{
    title: '订单信息',
    children: [{
        title: '未处理订单',
        number: 1
    }, {
        title: '待发货订单',
        number: 1
    }, {
        title: '待结算订单',
        number: 1
    }, {
        title: '已成交订单数',
        number: 1
    }, {
        title: '交易失败',
        number: 1
    }]
}, {
    title: '商品统计信息',
    children: [{
        title: '商品总数',
        number: 1
    }, {
        title: '回收站商品',
        number: 1
    }, {
        title: '上架商品',
        number: 1
    }, {
        title: '下架商品',
        number: 1
    }, {
        title: '商品评论',
        number: 1
    }]
}, {
    title: '会员登录统计信息',
    children: [{
        title: '注册会员登录',
        number: 1
    }, {
        title: '新浪会员登录',
        number: 1
    }, {
        title: '支付宝登录',
        number: 1
    }, {
        title: 'QQ会员登录',
        number: 1
    }, {
        title: '微信会员登录',
        number: 1
    }]
}]
export default function StatisticsCard() {
    return (
        <div className={styles.statisticsCardWarp}>
            {
                data.map((it) => {
                    return <Descriptions

                        size='small'
                        title={it.title}
                        bordered
                        column={1}
                        labelStyle={{ textAlign: 'right', width: '60%' }}
                        contentStyle={{ textAlign: 'left', width: '40%' }}
                        className={styles.statisticsCardItem}>
                        {
                            it.children.map((child) => {
                                return <Descriptions.Item label={child.title}>{child.number}</Descriptions.Item>
                            })
                        }
                    </Descriptions>
                })
            }
            <Descriptions
                title="最新消息"
                column={1}
                bordered
                className={styles.statisticsCardItem}
                size='small'
                labelStyle={{ textAlign: 'right', width: '20%' ,}}
                contentStyle={{ textAlign: 'left', width: '80%', }}
            >
                <Descriptions.Item label="Product">Cloud Database</Descriptions.Item>
                <Descriptions.Item label="Billing">Prepaid</Descriptions.Item>
                <Descriptions.Item label="time">18:00:00</Descriptions.Item>
                <Descriptions.Item label="Amount">$80.00</Descriptions.Item>
                <Descriptions.Item label="Discount">$20.00</Descriptions.Item>

            </Descriptions>


        </div>
    )
}
