/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-27 15:10:24
 * @LastEditTime: 2022-07-27 15:27:21
 */
import React from 'react'
import { Modal } from 'antd'
import { ArrowLeftOutlined, CheckCircleFilled } from '@ant-design/icons';
import styles from '../dispatch.less'
import { history } from 'umi';
export default function DispatchResultModal(props: any) {
    const { dispatchVisible, setDispatchVisible ,dialogObj} = props;
    const toTransportOrder = ({}) => {
        history.push({
          pathname: '/logistics/transportOrder',
          query: { from: 'orderList' },
        });
      };
    return (
        <Modal
            title=""
            visible={dispatchVisible}
            className={styles.modalStyle}
            closable={false}
            destroyOnClose={true}
            centered={true}
            cancelText="关闭"
            okText="查看运输单"
            cancelButtonProps={{
                size: 'large',
                style: {
                    backgroundColor: 'rgb(153,153,153)',
                    color: '#fff',
                    minWidth: 100,
                },
            }}
            okButtonProps={{
                size: 'large',
                type: 'primary',
                style: { marginLeft: 42, display: dialogObj.transportOrderNo ? 'block' : 'none' },
            }}
            onOk={toTransportOrder}
            onCancel={() => {
                setDispatchVisible(false);
            }}
        >
            <div className={styles.tipImg}>
                <CheckCircleFilled style={{ fontSize: 60, color: 'rgb(58, 184, 76)' }} />
                <div className={styles.text}>{dialogObj.msg}</div>
            </div>
            <div
                className={styles.mainContent}
                style={{ display: dialogObj.transportOrderNo || dialogObj.drivers ? 'block' : 'none' }}
            >
                <div
                    className={styles.lineInfo}
                    style={{ display: dialogObj.transportOrderNo ? 'block' : 'none' }}
                >
                    <CheckCircleFilled className={styles.smallIcon} />
                    <span>
                        已完成调度，运输单号为：
                        {dialogObj.transportOrderNo.split(',').map((val, idx) => {
                            return (
                                <>
                                    <a
                                        key={val}
                                        onClick={() => {
                                            // toTransportOrderDetail(val);
                                        }}
                                    >
                                        {val}
                                    </a>
                                    <span
                                        style={{
                                            display:
                                                idx == dialogObj.transportOrderNo.split(',').length - 1
                                                    ? 'none'
                                                    : 'inline',
                                        }}
                                    >
                                        ,
                                    </span>
                                </>
                            );
                        })}
                    </span>
                </div>
                <div
                    className={styles.lineInfo}
                    style={{ display: dialogObj.smsFlag == 'Y' ? 'block' : 'none' }}
                >
                    <CheckCircleFilled className={styles.smallIcon} />
                    <span>
                        已成功发送短信通知驾驶员：<a>{dialogObj.drivers}</a>
                    </span>
                </div>
            </div>
        </Modal>
    )
}
