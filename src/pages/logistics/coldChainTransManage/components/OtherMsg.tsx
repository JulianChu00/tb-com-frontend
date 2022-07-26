import React from 'react'
import { Input, Divider } from 'antd'
import styles from '../coldTransportPageStyle.less'

export default function OtherMsg() {
    return (
        <>
            <Divider dashed>其他记录</Divider>
            <div className={styles.otherMsgWarp}>
                <Input placeholder='驾驶员或调度员上传的运输记录信息，主要是一些异常或者需要报备的事情'/>
            </div>
        </>
    )
}
