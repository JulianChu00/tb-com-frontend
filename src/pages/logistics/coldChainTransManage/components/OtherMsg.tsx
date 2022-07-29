//其他信息
import React from 'react'
import { Input, Divider } from 'antd'
import styles from '../coldTransportPageStyle.less'

interface OtherProps {
    detailInfo: object;
  }
const OtherMsg: React.FC<OtherProps> = (props: any) => {
    const { detailInfo} = props;
    const orderInfo = detailInfo.remark || '';
    return (
        <>
            <Divider dashed style={{fontSize: '20px',fontWeight: 'bold'}}>其他记录</Divider>
            <div className={styles.otherMsgWarp}>
                <Input value={orderInfo}
                    placeholder='驾驶员或调度员上传的运输记录信息，主要是一些异常或者需要报备的事情'/>
            </div>
        </>
    )
}
OtherMsg.defaultProps = {
    detailInfo: {},
  };
  
  export default OtherMsg;