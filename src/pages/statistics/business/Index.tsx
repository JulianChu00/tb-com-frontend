import React, { useEffect, useState } from 'react';
import type { DatePickerProps } from 'antd';
import { DatePicker, Radio } from 'antd';
import Iframe from '@/components/Iframe/index';
import styles from './index.less';
import moment from 'moment';
import { iframeSrcObj } from '@/utils/iframeUrl';

const mapList = [
  { key: '生猪运输（转运+送宰）', value: '生猪运输' },
  { key: '饲料运输', value: '饲料运输' },
  { key: '食品冷链运输', value: '冷链运输' },
];
export default function Index() {
  const [radioValue, setRadioValue] = useState('生猪运输');
  const [dateValue, setDateValue] = useState(moment().subtract(1, 'days'));
  const [btnValue, setBtnValue] = useState(moment().subtract(1, 'days').format('YYYY-MM-DD'));
  const [src, setSrc] = useState('');
  const handleChange = (e: any) => {
    setRadioValue(e.target?.value);
  };
  const handleDateChange = (e: any) => {
    console.log(moment().subtract(1, 'days').format('YYYY-MM-DD'));
    setDateValue(moment(e.target?.value));
    setBtnValue(e.target?.value);
  };
  const onChange: DatePickerProps['onChange'] = (date, dateString) => {
    setDateValue(date);
    setBtnValue(dateString);
  };
  useEffect(() => {
    const type = moment().subtract(1, 'days').format('YYYY-MM-DD') == btnValue ? '2' : '1';
    setSrc(iframeSrcObj[radioValue] + '&start_time=' + btnValue + '&type=' + type);
  }, [btnValue, radioValue]);

  return (
    <div className={styles.bussiness}>
      <div className={styles.header}>
        <div className={styles.left}>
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
        <div className={styles.right}>
          <Radio.Group
            buttonStyle="solid"
            value={btnValue}
            style={{ marginRight: 10 }}
            onChange={handleDateChange}
          >
            <Radio.Button value={moment().subtract(1, 'days').format('YYYY-MM-DD')}>
              昨日（上线至昨天）
            </Radio.Button>
            <Radio.Button value={moment().format('YYYY-MM-DD')}>今日（零点至今）</Radio.Button>
          </Radio.Group>
          <DatePicker value={dateValue} showToday={false} allowClear={false} onChange={onChange} />
        </div>
      </div>
      <Iframe extraHeight={40} src={src} />
    </div>
  );
}
