import React, { useEffect, useState } from 'react';
import type { RangePickerProps } from 'antd/es/date-picker';
import { DatePicker, Radio } from 'antd';
import Iframe from '@/components/Iframe/index';
import styles from './index.less';
import moment from 'moment';
import { iframeSrcObj } from '@/utils/iframeUrl';
import { useModel } from 'umi';
const { RangePicker } = DatePicker;
const mapList = [
  { key: '生猪运输（转运+送宰）', value: '生猪运输' },
  { key: '饲料运输', value: '饲料运输' },
  { key: '食品冷链运输', value: '冷链运输' },
];
export default function Index() {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;
  const [checkType, setCheckType] = useState('yesterday');
  const [radioValue, setRadioValue] = useState('生猪运输');
  const [dateRangeValue, setDateRangeValue] = useState<any>([]);
  const [btnValue, setBtnValue] = useState([
    '1997-01-18',
    moment().subtract(1, 'days').format('YYYY-MM-DD'),
  ]);
  const [src, setSrc] = useState('');
  const handleChange = (e: any) => {
    setRadioValue(e.target?.value);
  };
  const handleDateChange = (e: any) => {
    setCheckType(e.target?.value);
    if (e.target?.value == 'today') {
      setDateRangeValue([moment(), moment()]);
      setBtnValue([moment().format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')]);
    } else {
      setDateRangeValue([]);
      setBtnValue(['1997-01-18', moment().subtract(1, 'days').format('YYYY-MM-DD')]);
    }
  };
  const onChange: RangePickerProps['onChange'] = (dates: any, dateStrings: [string, string]) => {
    if (dateStrings[0] == moment().format('YYYY-MM-DD')) {
      setCheckType('today');
    } else {
      setCheckType('datePick');
    }
    setDateRangeValue(dates);
    setBtnValue(dateStrings);
  };
  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    return current && current > moment().endOf('day');
  };
  useEffect(() => {
    setSrc(
      iframeSrcObj[radioValue] +
        currentUser?.userName +
        '&start_time=' +
        btnValue[0] +
        '&end_time=' +
        btnValue[1],
    );
  }, [btnValue, checkType, radioValue, currentUser]);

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
          <RangePicker
            allowClear={false}
            disabledDate={disabledDate}
            value={dateRangeValue}
            ranges={{
              本月: [moment().startOf('month'), moment()],
              最近三个月: [moment().subtract(3, 'months'), moment()],
              最近半年: [moment().subtract(6, 'months'), moment()],
              今年: [moment().startOf('years'), moment()],
            }}
            onChange={onChange}
          />
        </div>
      </div>
      <Iframe extraHeight={40} src={src} />
    </div>
  );
}
