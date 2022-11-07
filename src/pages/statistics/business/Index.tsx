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
  const [checkType, setCheckType] = useState('yesterday');
  const [radioValue, setRadioValue] = useState('生猪运输');
  const [dateValue, setDateValue] = useState<any>();
  const [btnValue, setBtnValue] = useState(moment().subtract(1, 'days').format('YYYY-MM-DD'));
  const [src, setSrc] = useState('');
  const handleChange = (e: any) => {
    setRadioValue(e.target?.value);
  };
  const handleDateChange = (e: any) => {
    setCheckType(e.target?.value);
    if (e.target?.value == 'today') {
      setDateValue(moment());
      setBtnValue(moment().format('YYYY-MM-DD'));
    } else {
      setDateValue(null);
      setBtnValue(moment().subtract(1, 'days').format('YYYY-MM-DD'));
    }
  };
  const onChange: DatePickerProps['onChange'] = (date, dateString) => {
    if (dateString == moment().format('YYYY-MM-DD')) {
      setCheckType('today');
    } else {
      setCheckType('datePick');
    }
    setDateValue(date);
    setBtnValue(dateString);
  };
  useEffect(() => {
    const type = checkType == 'yesterday' ? '2' : '1';
    setSrc(iframeSrcObj[radioValue] + '&start_time=' + btnValue + '&type=' + type);
  }, [btnValue, checkType, radioValue]);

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
            value={checkType}
            style={{ marginRight: 10 }}
            onChange={handleDateChange}
          >
            <Radio.Button value="yesterday">昨日（上线至昨天）</Radio.Button>
            <Radio.Button value="today">今日（零点至今）</Radio.Button>
          </Radio.Group>
          <DatePicker value={dateValue} showToday={false} allowClear={false} onChange={onChange} />
        </div>
      </div>
      <Iframe extraHeight={40} src={src} />
    </div>
  );
}
