import React, { useEffect, useState } from 'react';
import type { DatePickerProps } from 'antd';
import { DatePicker, Radio } from 'antd';
import Iframe from '@/components/Iframe/index';
import styles from './index.less';

const mapList = [
  { key: '生猪运输（转运+送宰）', value: '生猪运输' },
  { key: '饲料运输', value: '饲料运输' },
  { key: '食品冷链运输', value: '食品冷链运输' },
];
export default function Index() {
  const [radioValue, setRadioValue] = useState('生猪运输');
  const handleChange = (e: any) => {
    console.log(e);
    setRadioValue(e.target?.value);
  };
  const handleDateChange = (e: any) => {
    console.log(e);
    // setRadioValue(e.target?.value);
  };
  const onChange: DatePickerProps['onChange'] = (date, dateString) => {
    console.log(date, dateString);
  };
  return (
    <div className={styles.bussiness}>
      <div className={styles.header}>
        <div>
          <span style={{ fontWeight: 'bolder', marginRight: 10 }}>
            物流业务统计分析（{radioValue}）
          </span>
          <Radio.Group value={radioValue} buttonStyle="solid" onChange={handleChange}>
            {mapList.map((val) => (
              <Radio.Button value={val.value} key={val.value}>
                {val.key}
              </Radio.Button>
            ))}
          </Radio.Group>
        </div>
        <div>
          <Radio.Group buttonStyle="solid" style={{ marginRight: 10 }} onChange={handleDateChange}>
            <Radio.Button value="yesterday">昨日</Radio.Button>
            <Radio.Button value="today">今日</Radio.Button>
          </Radio.Group>
          <DatePicker onChange={onChange} />
        </div>
      </div>
      <Iframe src={'http://10.35.2.70:8081/#/login'} />
    </div>
  );
}
