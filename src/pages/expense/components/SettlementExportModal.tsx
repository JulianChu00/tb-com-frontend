import commonStyles from '@/pages/commonStyle.less';
import { Modal, Select, DatePicker, Space, Form, Button } from 'antd';
import React, { useState } from 'react';
import type { Moment } from 'moment';
import moment from 'moment';
import { getFormatDate, exportData, getCurrentDate } from '@/utils/utils';

const { RangePicker } = DatePicker;
type RangeValue = [Moment | null, Moment | null] | null;

export const ExportDataModal: React.FC = (props: any) => {
  const { settleType, getQueryParams, fromType } = props;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dates, setDates] = useState<RangeValue>(null);
  const [value, setValue] = useState<RangeValue>(null);
  // const [exportFn, setExportFn] = useState(Function);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [form] = Form.useForm();

  const disabledDate = (current: Moment, type) => {
    if (!dates) {
      return false;
    }
    const tooLate = dates[0]
      ? current.diff(dates[0], 'months') > 1
      : current && current > moment().endOf('day');
    const tooEarly = dates[1]
      ? dates[1].diff(current, 'months') > 1
      : current && current > moment().endOf('day');
    return !!tooEarly || !!tooLate;
  };

  const onOpenChange = (open: boolean) => {
    if (open) {
      form.setFieldsValue({ date: [null, null] });
      setDates([null, null]);
    } else {
      form.setFieldsValue({ date: value });
      setDates(null);
    }
  };
  const handleClick = () => {
    setValue([moment(), moment()]);
    setIsModalOpen(true);
  };
  const handleOk = () => {
    form.submit();
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  const onFinish = (values: any) => {
    let {
      type,
      date: [dataTimeStart, dataTimeEnd],
    } = values;
    dataTimeStart = moment(dataTimeStart).startOf('month').format('YYYY-MM-DD');
    dataTimeEnd = moment(dataTimeEnd).endOf('month').format('YYYY-MM-DD');
    const queryParams = getQueryParams();
    const params = {
      dataTimeStart,
      dataTimeEnd,
      settleType: settleType,
      // ...queryParams, 东齐说不需要
      pageSize: 99999,
    };

    const exportUrLMap = {
      1: 'monDataAllExport',
      2: 'monDataLastExport',
      3: 'monDataDiffExport',
    };
    const nameMap = {
      pigCarrier: '承运商-生猪结算单',
      feedCarrier: '承运商-饲料结算单',
      pigCustomer: '客户-生猪结算单',
      feedCustomer: '客户-饲料结算单',
      regionPigCarrier: '大区承运商-生猪结算单',
      regionFeedCarrier: '大区承运商-饲料结算单',
      regionPigCustomer: '大区中心-生猪结算单',
      regionFeedCustomer: '大区中心-饲料结算单',
    };
    const exportNameMap = {
      1: '月对账数据',
      2: '月最新对账数据',
      3: '月变动数据',
    };
    setExportLoading(true);
    exportData(
      `/logistics/settle/mon/export/${exportUrLMap[type]}`,
      { ...params },
      setExportLoading,
      `${nameMap[fromType]}-${exportNameMap[type]}-${getCurrentDate(
        'YYMM',
        dataTimeStart,
      )}-${getCurrentDate('YYMM', dataTimeEnd)}.xlsx`,
    );
  };

  /* const changeExportType = (v: any, option: any) => {
    if (v === '1') {
      setExportFn(()=>monDataAllExport);
    } else if (v === '2') {
      setExportFn(()=>monDataLastExport);
    } else if (v === '3') {
      setExportFn(()=>monDataDiffExport);
    }
  }; */
  return (
    <>
      <Modal
        title="财务数据导出"
        width={480}
        visible={isModalOpen}
        maskClosable={false}
        destroyOnClose={true}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={exportLoading}
      >
        <p>根据维度不同，导出结算数据表，请选择维度以及选择对应的月份</p>
        <Form
          layout="inline"
          form={form}
          initialValues={{ date: [moment(), moment()] }}
          name="control-hooks"
          onFinish={onFinish}
        >
          <Form.Item name="type" label="" rules={[{ required: true, message: '请选择' }]}>
            <Select
              placeholder="请选择"
              style={{ width: 180 }}
              // onChange={changeExportType}
              options={[
                {
                  value: '1',
                  label: '导出月对账数据',
                },
                {
                  value: '2',
                  label: '导出月最新对账数据',
                },
                {
                  value: '3',
                  label: '导出月变动数据',
                },
              ]}
            />
          </Form.Item>
          <Form.Item name="date" label="" rules={[{ required: true, message: '请选择' }]}>
            <RangePicker
              picker="month"
              style={{ width: 200 }}
              disabledDate={disabledDate}
              onCalendarChange={(val) => setDates(val)}
              onChange={(val) => setValue(val)}
              onOpenChange={onOpenChange}
            />
          </Form.Item>
        </Form>
      </Modal>
      <span className={commonStyles.operateText} onClick={handleClick}>
        财务数据导出
      </span>
    </>
  );
};
