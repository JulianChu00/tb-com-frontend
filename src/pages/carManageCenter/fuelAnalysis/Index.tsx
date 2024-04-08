import React, { useEffect, useRef, useState } from 'react';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import {
  DATE_RANGE,
  fuelAnalysisDisplayColumns,
  FUELANALYSIS_EXPORT_COMMON,
  PAGE_PROPS,
  transactionTypeColor,
} from '@/utils/common';
import {
  Button,
  Popconfirm,
  Space,
  Tooltip,
  Transfer,
  Image,
  DatePicker,
  InputNumber,
  Select,
  message,
  Modal,
  Table,
} from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AddForm from './AddForm';
import ImagePreview from '@/components/ImagePreview';
import UploadModal from '../components/UploadModal';
import type { ProFormInstance } from '@ant-design/pro-form';
import {
  useCallbackState,
  getMomentDate,
  getFormatDate,
  exportData,
  getCurrentDate,
  hideColumns,
  getResidueHeightByDOMRect,
  randomString,
  limitTwoDecimal,
} from '@/utils/utils';
import moment from 'moment';
import {
  batchAutoUpdate,
  batchEditFuelAnalysis,
  fuelAnalysisImport,
  getFuelAnalysisGroup,
} from '@/services/CarCenter';
import { differenceBy, differenceWith, filter } from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import { getCarList } from '@/services/Basic';
import PaginationIndex from '@/pages/expense/components/PaginationIndex';
const { confirm } = Modal;
export default function Index() {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [targetKeys, setTargetKeys] = useState([]);
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [bindCarVisible, setBindCarVisible] = useState(false); //绑定车辆弹窗
  const [editItem, setEditItem] = useState(false);
  const [selectRowKeys, setSelectRowKeys] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [imgVisible, setImgVisible] = useState(false); //加油图片预览
  const [uploadVisible, setUploadVisible] = useState(false); //导入
  const [uploadType, setUploadType] = useState(''); //导入类型
  const [initTableData, setInitTableData] = useState<any[]>([]); //初始化获取的表格数据
  const [tableData, setTableData] = useState<any[]>([]); //表格数据
  const [totalData, setTotalData] = useState(0); //表格总数
  const [editRowkey, setEditRowkey] = useState(''); //移入行标记
  const [totalRow, setTotalRow] = useState(''); // 合计行
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const [searchLoading, setSearchLoading] = useState(false); // 所有车牌号loading
  const [carTypeOptions, setCarTypeOptions] = useState([]); // 所有车牌号loading
  const [yData, setYData] = useState(300); //table 纵向滚动距离
  const [updateLoading, setupdateLoading] = useState(false);
  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });
  const getAllCar = () => {
    setSearchLoading(true);
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 })
      .then((res: any) => {
        if (res.success) {
          const data = res.data?.filter((val: any) => val.carAttributeCode == 2);
          setAllPlateNumber(data || []);
        }
      })
      .finally(() => {
        setSearchLoading(false);
      });
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { car_type = [] } = allDicts;
    setCarTypeOptions(car_type);
  };
  // 查询展示列
  const columns = [
    {
      title: '账期区间',
      key: 'accountPeriod',
      dataIndex: 'accountPeriod',
      hideInTable: true,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
        picker: 'month',
        format: 'YYYY-MM',
      },
      width: 120,
      ellipsis: true,
      align: 'center',
    },
    {
      title: '月份',
      key: 'yearMonth',
      dataIndex: 'yearMonth',
      search: false,
      width: 80,
      ellipsis: true,
      fixed: 'left',
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'yearMonth'),
      render: (text: string, record: any) => {
        if (record.id === editRowkey) {
          return (
            <DatePicker
              picker="month"
              allowClear={false}
              value={getMomentDate(record.yearMonth)}
              style={{ width: '100%' }}
              onChange={(date: any, dateString: string) => {
                handleInputChange(dateString, 'yearMonth', record.id);
              }}
            />
          );
        }
        return <span>{record.yearMonth ? moment(record.yearMonth).format('YY-MM') : '-'}</span>;
      },
    },
    {
      title: '所属车辆',
      key: 'plateNumber',
      dataIndex: 'plateNumber',
      width: 90,
      ellipsis: true,
      fixed: 'left',
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'plateNumber'),
      valueType: 'select',
      fieldProps: {
        loading: searchLoading,
        options: allPlateNumber,
        fieldNames: { label: 'plateNumber', value: 'plateNumber' },
        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      render: (_, { plateNumber, cardList }) => {
        if (plateNumber === '小计') {
          return <span>{plateNumber}</span>;
        }
        const titleRender = () => {
          return (
            <>
              {cardList?.map(({ saleCompany, cardNo, id }) => {
                return (
                  <div key={id}>
                    <span>
                      {saleCompany}：{cardNo}
                    </span>
                    <Button
                      type="link"
                      size="small"
                      onClick={() => {
                        window.navigator.clipboard.writeText(cardNo);
                        message.success('复制成功');
                      }}
                    >
                      复制
                    </Button>
                  </div>
                );
              })}
            </>
          );
        };
        return (
          <Tooltip overlayStyle={{ maxWidth: 300 }} title={titleRender}>
            <Button style={{ textDecoration: 'underline' }} type="link" size="small">
              {plateNumber}
            </Button>
          </Tooltip>
        );
      },
    },
    {
      title: '车型',
      key: 'carTypeCode',
      dataIndex: 'carTypeDesc',
      width: 100,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'carTypeDesc'),
      valueType: 'select',
      fieldProps: {
        options: carTypeOptions,
        fieldNames: { label: 'dictLabel', value: 'dictValue' },
        showSearch: true,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
    },
    {
      title: '油箱容积',
      key: 'fuelVolume',
      dataIndex: 'fuelVolume',
      search: false,
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelVolume'),
      render: (text: string, { fuelVolume, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={fuelVolume}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'fuelVolume', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(fuelVolume ?? 0)}</span>;
      },
    },
    {
      title: '标准油耗',
      key: 'fuelConsumption',
      dataIndex: 'fuelConsumption',
      search: false,
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelConsumption'),
      render: (text: string, { fuelConsumption, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={fuelConsumption}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'fuelConsumption', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(fuelConsumption ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>月结对账</div>
          <div>累计金额</div>
        </>
      ),
      key: 'monthlyTotalBalance',
      dataIndex: 'monthlyTotalBalance',
      search: false,
      width: 100,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'monthlyTotalBalance'),
      render: (_, { monthlyTotalBalance }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(monthlyTotalBalance ?? 0)}
          </span>
        );
      },
    },
    {
      title: (
        <>
          <div>月结对账</div>
          <div>余额</div>
        </>
      ),
      key: 'monthlyBalance',
      dataIndex: 'monthlyBalance',
      search: false,
      width: 100,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'monthlyBalance'),
      render: (_, { monthlyBalance }) => {
        return (
          <span
            style={{
              color: '#1f87f5',
              fontWeight: 600,
            }}
          >
            {limitTwoDecimal(monthlyBalance ?? 0)}
          </span>
        );
      },
    },
    {
      title: '月初油量',
      key: 'fuelVolumeBegin',
      dataIndex: 'fuelVolumeBegin',
      search: false,
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelVolumeBegin'),
      render: (text: string, { fuelVolumeBegin, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={fuelVolumeBegin}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'fuelVolumeBegin', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(fuelVolumeBegin ?? 0)}</span>;
      },
    },
    {
      title: '尾气处理液数量',
      key: 'tailGasTreatmentVolume',
      dataIndex: 'tailGasTreatmentVolume',
      search: false,
      align: 'center',
      width: 90,
      hideInTable: hideColumns(displayColumns, 'tailGasTreatmentVolume'),
      render: (_, { tailGasTreatmentVolume }) => {
        return <span>{limitTwoDecimal(tailGasTreatmentVolume ?? 0)}</span>;
      },
    },

    {
      title: (
        <>
          <div>加油油量-</div>
          <div>人工导入</div>
        </>
      ),
      key: 'fuelVolumeImport',
      dataIndex: 'fuelVolumeImport',
      search: false,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelVolumeImport'),
      render: (text: string, { fuelVolumeImport, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={fuelVolumeImport}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'fuelVolumeImport', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(fuelVolumeImport ?? 0)}</span>;
      },
    },

    {
      title: (
        <>
          <div>加油油量-</div>
          <div>系统计算</div>
        </>
      ),
      key: 'fuelVolumeCalc',
      dataIndex: 'fuelVolumeCalc',
      align: 'center',
      search: false,
      width: 90,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'fuelVolumeCalc'),
      render: (_, { fuelVolumeCalc }) => {
        return <span>{limitTwoDecimal(fuelVolumeCalc ?? 0)}</span>;
      },
    },

    {
      title: '加油量差值',
      key: 'fuelVolumeDiff',
      dataIndex: 'fuelVolumeDiff',
      search: false,
      align: 'center',
      width: 90,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'fuelVolumeDiff'),
      render: (_, { fuelVolumeDiff }) => {
        return (
          <span
            style={
              fuelVolumeDiff
                ? {
                    color: fuelVolumeDiff > 0 ? 'green' : 'red',
                    fontWeight: 600,
                  }
                : undefined
            }
          >
            {limitTwoDecimal(fuelVolumeDiff ?? 0)}
          </span>
        );
      },
    },
    {
      title: (
        <>
          <div>加油油量-</div>
          <div>调整</div>
        </>
      ),
      key: 'fuelVolumeCorrect',
      dataIndex: 'fuelVolumeCorrect',
      search: false,
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelVolumeCorrect'),
      render: (text: string, { fuelVolumeCorrect, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={fuelVolumeCorrect}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'fuelVolumeCorrect', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(fuelVolumeCorrect ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>加油油量-</div>
          <div>当月消费</div>
        </>
      ),
      key: 'fuelVolumeLast',
      search: false,
      dataIndex: 'fuelVolumeLast',
      width: 90,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'fuelVolumeLast'),
      render: (_, { fuelVolumeLast }) => {
        return (
          // <span>{limitTwoDecimal(Number(fuelVolumeImport) + Number(fuelVolumeCorrect) ?? 0)}</span>
          <span>{limitTwoDecimal(Number(fuelVolumeLast))}</span>
        );
      },
    },
    {
      title: '月末油量',
      key: 'fuelVolumeEnd',
      search: false,
      dataIndex: 'fuelVolumeEnd',
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelVolumeEnd'),
      render: (text: string, { fuelVolumeEnd, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={fuelVolumeEnd}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'fuelVolumeEnd', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(fuelVolumeEnd ?? 0)}</span>;
      },
    },
    {
      title: '车管-月初公里数',
      key: 'mileageBeginCenter',
      search: false,
      dataIndex: 'mileageBeginCenter',
      width: 90,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'mileageBeginCenter'),
      render: (text: string, { mileageBeginCenter, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={mileageBeginCenter}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'mileageBeginCenter', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(mileageBeginCenter ?? 0)}</span>;
      },
    },
    {
      title: '车管-月末公里数',
      key: 'mileageEndCenter',
      search: false,
      dataIndex: 'mileageEndCenter',
      width: 90,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'mileageEndCenter'),
      render: (text: string, { mileageEndCenter, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={mileageEndCenter}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'mileageEndCenter', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(mileageEndCenter ?? 0)}</span>;
      },
    },
    {
      title: '车管-码表公里数',
      key: 'mileageCenter',
      search: false,
      dataIndex: 'mileageCenter',
      width: 90,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'mileageCenter'),
      render: (text: string, { mileageCenter, id }: any) => {
        // if (id === editRowkey) {
        //   return (
        //     <InputNumber
        //       stringMode
        //       style={{ width: '100%' }}
        //       placeholder="请输入"
        //       value={mileageCenter}
        //       controls={false}
        //       precision={2}
        //       onChange={(value) => {
        //         handleInputChange(value, 'mileageCenter', id);
        //       }}
        //     />
        //   );
        // }
        return <span>{limitTwoDecimal(mileageCenter ?? 0)}</span>;
      },
    },
    {
      title: '车管-百公里油耗',
      key: 'fuelConsumption100Center',
      search: false,
      dataIndex: 'fuelConsumption100Center',
      width: 90,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelConsumption100Center'),
      render: (text: string, { fuelConsumption100Center, id }: any) => {
        // if (id === editRowkey) {
        //   return (
        //     <InputNumber
        //       stringMode
        //       style={{ width: '100%' }}
        //       placeholder="请输入"
        //       value={fuelConsumption100Center}
        //       controls={false}
        //       precision={2}
        //       onChange={(value) => {
        //         handleInputChange(value, 'fuelConsumption100Center', id);
        //       }}
        //     />
        //   );
        // }
        return <span>{limitTwoDecimal(fuelConsumption100Center ?? 0)}</span>;
      },
    },
    {
      title: '月初公里数',
      key: 'mileageBegin',
      search: false,
      dataIndex: 'mileageBegin',
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'mileageBegin'),
      render: (text: string, { mileageBegin, id }: any) => {
        // if (id === editRowkey) {
        //   return (
        //     <InputNumber
        //       stringMode
        //       style={{ width: '100%' }}
        //       placeholder="请输入"
        //       value={mileageBegin}
        //       controls={false}
        //       precision={2}
        //       onChange={(value) => {
        //         handleInputChange(value, 'mileageBegin', id);
        //       }}
        //     />
        //   );
        // }
        return <span>{limitTwoDecimal(mileageBegin ?? 0)}</span>;
      },
    },
    {
      title: '月末公里数',
      key: 'mileageEnd',
      search: false,
      dataIndex: 'mileageEnd',
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'mileageEnd'),
      render: (text: string, { mileageEnd, id }: any) => {
        // if (id === editRowkey) {
        //   return (
        //     <InputNumber
        //       stringMode
        //       style={{ width: '100%' }}
        //       placeholder="请输入"
        //       value={mileageEnd}
        //       controls={false}
        //       precision={2}
        //       onChange={(value) => {
        //         handleInputChange(value, 'mileageEnd', id);
        //       }}
        //     />
        //   );
        // }
        return <span>{limitTwoDecimal(mileageEnd ?? 0)}</span>;
      },
    },
    {
      title: '码表公里数',
      key: 'mileage',
      search: false,
      dataIndex: 'mileage',
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'mileage'),
      render: (_, { mileageEnd, mileageBegin }) => {
        return <span>{limitTwoDecimal(Number(mileageEnd) - Number(mileageBegin) ?? 0)}</span>;
      },
    },
    {
      title: '百公里油耗',
      key: 'fuelConsumption100',
      search: false,
      dataIndex: 'fuelConsumption100',
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'fuelConsumption100'),
      render: (_, { fuelVolumeLast, mileage, fuelConsumption100 }) => {
        if (mileage > 0) {
          return <span>{+((Number(fuelVolumeLast) / Number(mileage)) * 100).toFixed(2)}</span>;
        }
        return <span>{limitTwoDecimal(fuelConsumption100 ?? 0)}</span>;
      },
    },
    {
      title: '油价(元/升)',
      key: 'fuelPrice',
      search: false,
      dataIndex: 'fuelPrice',
      width: 100,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'fuelPrice'),
      render: (_, { fuelPrice }) => {
        return <span>{limitTwoDecimal(fuelPrice ?? 0)}</span>;
      },
    },
    {
      title: '尾气处理液金额',
      key: 'tailGasTreatmentAmount',
      search: false,
      dataIndex: 'tailGasTreatmentAmount',
      width: 120,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'tailGasTreatmentAmount'),
      render: (text: string, { tailGasTreatmentAmount, id }: any) => {
        return <span>{limitTwoDecimal(tailGasTreatmentAmount ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>中石油消费金额-</div>
          <div>人工导入</div>
        </>
      ),
      key: 'petroChinaAmountImport',
      search: false,
      dataIndex: 'petroChinaAmountImport',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'petroChinaAmountImport'),
      render: (text: string, { petroChinaAmountImport, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={petroChinaAmountImport}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'petroChinaAmountImport', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(petroChinaAmountImport ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>中石油消费金额-</div>
          <div>系统计算</div>
        </>
      ),
      key: 'petroChinaAmountCalc',
      search: false,
      dataIndex: 'petroChinaAmountCalc',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'petroChinaAmountCalc'),
      render: (_, { petroChinaAmountCalc }) => {
        return <span>{limitTwoDecimal(petroChinaAmountCalc ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>中石油消费金额-</div>
          <div>调整</div>
        </>
      ),
      key: 'petroChinaAmountCorrect',
      search: false,
      dataIndex: 'petroChinaAmountCorrect',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'petroChinaAmountCorrect'),
      render: (text: string, { petroChinaAmountCorrect, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={petroChinaAmountCorrect}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'petroChinaAmountCorrect', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(petroChinaAmountCorrect ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>中石油消费金额-</div>
          <div>当月消费</div>
        </>
      ),
      key: 'petroChinaAmountLast',
      search: false,
      dataIndex: 'petroChinaAmountLast',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'petroChinaAmountLast'),
      render: (_, { petroChinaAmountImport, petroChinaAmountCorrect }) => {
        return (
          <span>
            {limitTwoDecimal(Number(petroChinaAmountImport) + Number(petroChinaAmountCorrect) ?? 0)}
          </span>
        );
      },
    },
    {
      title: (
        <>
          <div>中石化消费金额-</div>
          <div>人工导入</div>
        </>
      ),
      key: 'sinopecAmountImport',
      search: false,
      dataIndex: 'sinopecAmountImport',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'sinopecAmountImport'),
      render: (text: string, { sinopecAmountImport, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={sinopecAmountImport}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'sinopecAmountImport', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(sinopecAmountImport ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>中石化消费金额-</div>
          <div>系统计算</div>
        </>
      ),
      key: 'sinopecAmountCalc',
      search: false,
      dataIndex: 'sinopecAmountCalc',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'sinopecAmountCalc'),
      render: (_, { sinopecAmountCalc }) => {
        return <span>{limitTwoDecimal(sinopecAmountCalc ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>中石化消费金额-</div>
          <div>调整</div>
        </>
      ),
      key: 'sinopecAmountCorrect',
      search: false,
      dataIndex: 'sinopecAmountCorrect',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'sinopecAmountCorrect'),
      render: (text: string, { sinopecAmountCorrect, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={sinopecAmountCorrect}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'sinopecAmountCorrect', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(sinopecAmountCorrect ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>中石化消费金额-</div>
          <div>当月消费</div>
        </>
      ),
      key: 'sinopecAmountLast',
      search: false,
      dataIndex: 'sinopecAmountLast',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'sinopecAmountLast'),
      render: (_, { sinopecAmountImport, sinopecAmountCorrect }) => {
        return (
          <span>
            {limitTwoDecimal(Number(sinopecAmountImport) + Number(sinopecAmountCorrect) ?? 0)}
          </span>
        );
      },
    },
    {
      title: (
        <>
          <div>现金消费金额-</div>
          <div>人工导入</div>
        </>
      ),
      key: 'cashAmountImport',
      search: false,
      dataIndex: 'cashAmountImport',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'cashAmountImport'),
      render: (text: string, { cashAmountImport, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={cashAmountImport}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'cashAmountImport', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(cashAmountImport ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>现金消费金额-</div>
          <div>系统计算</div>
        </>
      ),
      key: 'cashAmountCalc',
      search: false,
      dataIndex: 'cashAmountCalc',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'cashAmountCalc'),
      render: (_, { cashAmountCalc }) => {
        return <span>{limitTwoDecimal(cashAmountCalc ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>现金消费金额-</div>
          <div>调整</div>
        </>
      ),
      key: 'cashAmountCorrect',
      search: false,
      dataIndex: 'cashAmountCorrect',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'cashAmountCorrect'),
      render: (text: string, { cashAmountCorrect, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={cashAmountCorrect}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'cashAmountCorrect', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(cashAmountCorrect ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>现金消费金额-</div>
          <div>当月消费</div>
        </>
      ),
      key: 'cashAmountLast',
      search: false,
      dataIndex: 'cashAmountLast',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'cashAmountLast'),
      render: (_, { cashAmountImport, cashAmountCorrect }) => {
        return (
          <span>{limitTwoDecimal(Number(cashAmountImport) + Number(cashAmountCorrect) ?? 0)}</span>
        );
      },
    },
    {
      title: (
        <>
          <div>积分消费金额-</div>
          <div>人工导入</div>
        </>
      ),
      key: 'pointsAmountImport',
      search: false,
      dataIndex: 'pointsAmountImport',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'pointsAmountImport'),
      render: (text: string, { pointsAmountImport, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={pointsAmountImport}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'pointsAmountImport', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(pointsAmountImport ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>积分消费金额-</div>
          <div>系统计算</div>
        </>
      ),
      key: 'pointsAmountCalc',
      search: false,
      dataIndex: 'pointsAmountCalc',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'pointsAmountCalc'),
      render: (_, { pointsAmountCalc }) => {
        return <span>{limitTwoDecimal(pointsAmountCalc ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>积分消费金额-</div>
          <div>调整</div>
        </>
      ),
      key: 'pointsAmountCorrect',
      search: false,
      dataIndex: 'pointsAmountCorrect',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'pointsAmountCorrect'),
      render: (text: string, { pointsAmountCorrect, id }: any) => {
        if (id === editRowkey) {
          return (
            <InputNumber
              stringMode
              style={{ width: '100%' }}
              placeholder="请输入"
              value={pointsAmountCorrect}
              controls={false}
              precision={2}
              onChange={(value) => {
                handleInputChange(value, 'pointsAmountCorrect', id);
              }}
            />
          );
        }
        return <span>{limitTwoDecimal(pointsAmountCorrect ?? 0)}</span>;
      },
    },
    {
      title: (
        <>
          <div>积分消费金额-</div>
          <div>当月消费</div>
        </>
      ),
      key: 'pointsAmountLast',
      search: false,
      dataIndex: 'pointsAmountLast',
      width: 120,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'pointsAmountLast'),
      render: (_, { pointsAmountImport, pointsAmountCorrect }) => {
        return (
          <span>
            {limitTwoDecimal(Number(pointsAmountImport) + Number(pointsAmountCorrect) ?? 0)}
          </span>
        );
      },
    },
    {
      title: '总消费金额',
      key: 'totalAmount',
      search: false,
      dataIndex: 'totalAmount',
      width: 90,
      ellipsis: true,
      align: 'right',
      hideInTable: hideColumns(displayColumns, 'totalAmount'),
      render: (_, { totalAmount }) => {
        return <span>{limitTwoDecimal(totalAmount ?? 0)}</span>;
      },
    },
    {
      title: '备注',
      key: 'remark',
      search: false,
      dataIndex: 'remark',
      width: 140,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'remark'),
    },
    {
      title: '创建时间',
      key: 'createTime',
      dataIndex: 'createTime',
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      width: 90,
      ellipsis: true,
      align: 'center',
      hideInTable: hideColumns(displayColumns, 'createTime'),
      render: (text: any, { createTime }: any) => {
        if (!createTime) {
          return <span>-</span>;
        }
        const date = getFormatDate(createTime).split(' ');
        return (
          <>
            <span style={{ fontSize: 12 }}>{date[0]}</span>
            <br />
            <span style={{ fontSize: 12 }}>{date[1]}</span>
          </>
        );
      },
    },
  ];
  const getDisplayCol = () => {
    listByTableName({ tableName: 't_fuel_analysis' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(fuelAnalysisDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : fuelAnalysisDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(fuelAnalysisDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  // 输入表格数据
  const handleInputChange = (val: any, name: string, id: React.Key) => {
    // 找出修改的这一行数据的初始值
    const currentRowInit: any = initTableData.find((it) => it.id === id);
    const nameList = ['yearMonth'];
    const new_tableData = tableData.map((item: any) => {
      // 修改账期、运费归属，管理公司
      if (nameList.includes(name)) {
        // 多选时 全部修改
        if (
          (selectRowKeys.length && selectRowKeys.includes(id) && selectRowKeys.includes(item.id)) ||
          item.id === id
        ) {
          return {
            ...item,
            [name]: val,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      } else {
        if (item.id === id) {
          if (name === 'transactionTypeCode') {
            // 修改管理公司 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              transactionType: val.label,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          // 加油量当月消费=加油油量人工导入-尾气处理液+月初油量-月末油量
          // 百公里油耗=加油量当月消费/码表公里数
          if (name === 'fuelVolumeImport') {
            const sumData = +(
              Number(val) -
              Number(item.tailGasTreatmentVolume) +
              Number(item.fuelVolumeBegin) -
              Number(item.fuelVolumeEnd)
            ).toFixed(2);
            return {
              ...item,
              [name]: val,
              fuelVolumeLast: sumData,
              fuelConsumption100Center: Number((sumData / item.mileageCenter).toFixed(2)),
              fuelConsumption100: item.mileage
                ? (Number(sumData) / Number(item.mileage)).toFixed(2)
                : 0,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'fuelVolumeBegin') {
            const sumData = +(
              Number(item.fuelVolumeImport) -
              Number(item.tailGasTreatmentVolume) +
              Number(val) -
              Number(item.fuelVolumeEnd)
            ).toFixed(2);
            return {
              ...item,
              [name]: val,
              fuelVolumeLast: sumData,
              fuelConsumption100Center: Number((sumData / item.mileageCenter).toFixed(2)),
              fuelConsumption100: item.mileage
                ? (Number(sumData) / Number(item.mileage)).toFixed(2)
                : 0,

              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'fuelVolumeEnd') {
            const sumData = +(
              Number(item.fuelVolumeImport) -
              Number(item.tailGasTreatmentVolume) +
              Number(item.fuelVolumeBegin) -
              Number(val)
            ).toFixed(2);
            return {
              ...item,
              [name]: val,
              fuelVolumeLast: sumData,
              fuelConsumption100Center: Number((sumData / item.mileageCenter).toFixed(2)),
              fuelConsumption100: item.mileage
                ? (Number(sumData) / Number(item.mileage)).toFixed(2)
                : 0,

              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          // 所有需要再次参与计算的项，都需要实时修改 tableData 里的值
          // 否则只需要在column里进行前端计算，不必修改tableData里的值，保存后 后端会重新计算
          // if (name === 'fuelVolumeImport') {
          //   // 修改加油油量-人工导入 实时计算加油油量-当月消费
          //   return {
          //     ...item,
          //     [name]: val,
          //     fuelVolumeLast: +(
          //       Number(val) +
          //       Number(item.fuelVolumeCorrect ?? 0) -
          //       Number(item.tailGasTreatmentVolume)
          //     ).toFixed(2),
          //     isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
          //   };
          // }
          // if (name === 'fuelVolumeCorrect') {
          //   // 修改加油油量-调整 实时计算加油油量-当月消费
          //   return {
          //     ...item,
          //     [name]: val,
          //     fuelVolumeLast: +(
          //       Number(item.fuelVolumeImport ?? 0) +
          //       Number(val) -
          //       Number(item.tailGasTreatmentVolume)
          //     ).toFixed(2),
          //     isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
          //   };
          // }
          if (name === 'mileageBegin') {
            // 修改月初公里数 实时计算码表公里数
            return {
              ...item,
              [name]: val,
              mileage: +(Number(item.mileageEnd ?? 0) - Number(val)).toFixed(2),
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'mileageEnd') {
            // 修改月末公里数 实时计算码表公里数
            return {
              ...item,
              [name]: val,
              mileage: +(Number(val) - Number(item.mileageBegin ?? 0)).toFixed(2),
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          // 车管-码表公里数=车管-月末-月初
          // 车管-百公里油耗=加油量-当月消费/车管-码表
          if (name === 'mileageBeginCenter') {
            // 修改月初公里数 实时计算码表公里数
            const sumData = +(Number(item.mileageEndCenter) - Number(val ?? 0)).toFixed(2);
            return {
              ...item,
              [name]: val,
              fuelConsumption100Center: sumData
                ? Number((item.fuelVolumeLast / sumData).toFixed(2))
                : 0,
              mileageCenter: sumData,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'mileageEndCenter') {
            const sumData = +(Number(val) - Number(item.mileageBeginCenter ?? 0)).toFixed(2);
            // 修改月末公里数 实时计算码表公里数
            return {
              ...item,
              [name]: val,
              mileageCenter: sumData,
              fuelConsumption100Center: sumData
                ? Number((item.fuelVolumeLast / sumData).toFixed(2))
                : 0,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          return {
            ...item,
            [name]: val,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      }
    });
    if (selectRowKeys.length) {
      const filteredObjs = new_tableData.filter((obj) => selectRowKeys.includes(obj.id));
      setSelectRowItem(filteredObjs);
    }
    setTableData(new_tableData);
  };
  // 组织查询、导出参数
  const getQueryParams = (pageProps?: any) => {
    const formParams = formRef?.current?.getFieldsValue() || {};
    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
    // freightAttributionIdList
    const { accountPeriod, createTime, ...restParams } = formParams;
    const { pageNum, pageSize } = pageParams;
    const newPageNum = pageProps?.pageNum;
    const newPageSize = pageProps?.pageSize;
    const queryParams = {
      ...restParams,
      pageNum: newPageNum || pageNum,
      pageSize: newPageSize || pageSize,
      yearMonthBegin: accountPeriod && moment(accountPeriod[0]).format('YYYY-MM'),
      yearMonthEnd: accountPeriod && moment(accountPeriod[1]).format('YYYY-MM'),
      createTimeBegin: createTime && moment(createTime[0]).format('YYYY-MM-DD'),
      createTimeEnd: createTime && moment(createTime[1]).format('YYYY-MM-DD'),
    };
    return queryParams;
  };
  // 查询列表
  const getList = (pageProps?: any) => {
    setLoading(true);
    const queryParams = getQueryParams(pageProps);
    getFuelAnalysisGroup({ ...queryParams })
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const sourceData = res.rows || [];
        const data = sourceData.filter((val: any) => val.plateNumber !== '总计');
        setTableData(data);
        setTotalRow(sourceData.slice(-1));
        setInitTableData(data);
        setTotalData(res.total);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };
  // 鼠标离开事件
  const handleMouseLeave = (record: any) => {
    const new_currentRow = {
      ...record,
    };
    const inputArr = [
      'fuelVolume',
      'fuelConsumption',
      'fuelVolumeBegin',
      'fuelVolumeImport',
      'fuelVolumeCorrect',
      'fuelVolumeEnd',
      'mileageBegin',
      'mileageEnd',
      'petroChinaAmountImport',
      'petroChinaAmountCorrect',
      'sinopecAmountImport',
      'sinopecAmountCorrect',
      'cashAmountImport',
      'cashAmountCorrect',
      'pointsAmountImport',
      'pointsAmountCorrect',
    ];
    for (const key of inputArr) {
      new_currentRow[key] = Number(record && record[key] ? Number(record[key]).toFixed(2) : 0);
    }
    const new_tableData = tableData.map((item: any) => {
      if (item.id === record.id) {
        return {
          ...new_currentRow,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    setTableData(new_tableData);
  };
  // 保存数据接口
  const handleSaveData = (data: any[], callback?: any) => {
    setLoading(true);
    return batchEditFuelAnalysis(data)
      .then((res: any) => {
        if (res.code === 200) {
          message.success('保存数据成功');
          // callback不是布尔类型 并且存在------函数
          if (typeof callback !== 'boolean' && callback) {
            callback();
            refreshData();
            // callback是布尔类型 并且为true
          } else if (typeof callback === 'boolean' && callback) {
            refreshData();
          }
        } else {
          const result = res.data || [];
          Modal.error({
            title: '异常提示',
            content: result.length ? result[0].calcStatus : '保存数据失败',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 保存数据完成
  const handleSave = (record: any) => {
    // 数据是否被修改过
    let isEdited = false;
    const { buttonType, ...restRecord } = record;
    // 提交参数
    let dataParams: any[] = [];
    // 保存操作当前行
    if (record && record.id) {
      // 找出当前行数据的初始数据
      const currentRowInitData: any = initTableData.find((it) => it.id === record.id);
      const { month, transactionTypeCode, transactionType, amount, estimatedBalance } =
        currentRowInitData;
      const initData = {
        month,
        transactionTypeCode,
        transactionType,
        amount,
        estimatedBalance,
      };

      const currentRow = {
        month: restRecord.month,
        transactionTypeCode: restRecord.transactionTypeCode,
        transactionType: restRecord.transactionType,
        amount: restRecord.amount,
        estimatedBalance: restRecord.estimatedBalance,
      };
      // 当前行 是否修改过
      isEdited = JSON.stringify(currentRow) !== JSON.stringify(initData);
      if (isEdited) {
        dataParams = [restRecord];
      }
    } else if (selectRowItem && selectRowItem.length) {
      // 整体数据是否被修改过
      isEdited = JSON.stringify(selectRowItem) !== JSON.stringify(initTableData);
      // 找出修改过的数据
      if (isEdited) {
        const isEditData = selectRowItem.filter((it) => it.isEdit);
        dataParams = isEditData;
      }
    } else {
      // 整体数据是否被修改过
      isEdited = JSON.stringify(tableData) !== JSON.stringify(initTableData);
      // 找出修改过的数据
      if (isEdited) {
        const isEditData = tableData.filter((it) => it.isEdit);
        dataParams = isEditData;
      }
    }

    // 点击【保存数据】按钮或【自动保存】 并且有改动数据
    if (buttonType === 'saveData') {
      // 离开页面时保存 不刷新数据
      const isRefresh = record?.isRefresh || true;
      if (dataParams.length) {
        const params = dataParams?.map((val) => {
          if (val.plateNumber === '小计' || val.plateNumber === '总计') {
            return {
              ...val,
              id: null,
            };
          }
          return val;
        });
        handleSaveData(params, isRefresh);
        return;
      }
      return;
    }
    return;
  };
  const handleUpdate = () => {
    const { yearMonthBegin } = getQueryParams();
    setupdateLoading(true);
    batchAutoUpdate({
      yearMonth: yearMonthBegin,
    })
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('更新数据成功');
        refreshData();
      })
      .catch((err) => {
        message.error(err);
      })
      .finally(() => {
        setupdateLoading(false);
      });
  };
  const updateLatestData = () => {
    confirm({
      title: '更新最新数据',
      content: '将从系统更新最新数据，请确认当前页面修改的数据已保存？',
      onOk() {
        handleUpdate();
      },
      onCancel() {},
    });
  };
  // 保存数据二次确认框
  const handleSaveSecondShowConfirm = () => {
    confirm({
      title: '确认保存修改数据',
      content: '确认保存已修改的数据吗？',
      onOk() {
        handleSave({ buttonType: 'saveData' });
      },
      onCancel() {},
    });
  };
  //   预览图片
  const handlePreview = (record: any) => {
    setImgVisible(true);
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = fuelAnalysisDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 't_fuel_analysis',
      columnList: new_displayColumns,
    };
    dynamicTableSave(params).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg);
        return;
      }
      message.success(res.msg);
    });
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      getList(data);
    });
  };
  // 刷新列表
  const refreshData = () => {
    // ref?.current?.reload(); // 刷新表格数据
    getList();
    setSelectRowKeys([]);
    setSelectRowItem([]);
  };

  const handleReset = () => {
    ref?.current?.reset();
    handlePageParams({
      pageNum: 1,
      pageSize: 20,
    });
  };
  // 查询
  const handleSubmit = () => {
    handlePageParams({
      pageNum: 1,
      pageSize: 20,
    });
  };
  useEffect(() => {
    getListByDict();
    getAllCar();
    getDisplayCol();
    getList();
    // setTimeout(() => {
    //   setYData(getResidueHeightByDOMRect());
    // }, 0);
  }, []);
  const totalRows = ({
    yearMonth,
    plateNumber,
    carTypeDesc,
    fuelVolume,
    fuelConsumption,
    monthlyTotalBalance,
    monthlyBalance,
    fuelVolumeBegin,
    fuelVolumeImport,
    fuelVolumeCalc,
    tailGasTreatmentVolume,
    fuelVolumeDiff,
    fuelVolumeCorrect,
    fuelVolumeLast,
    fuelVolumeEnd,
    mileageBegin,
    mileageEnd,
    mileage,
    fuelConsumption100,
    fuelPrice,
    tailGasTreatmentAmount,
    petroChinaAmountImport,
    petroChinaAmountCalc,
    petroChinaAmountCorrect,
    petroChinaAmountLast,
    sinopecAmountImport,
    sinopecAmountCalc,
    sinopecAmountCorrect,
    sinopecAmountLast,
    cashAmountImport,
    cashAmountCalc,
    cashAmountCorrect,
    cashAmountLast,
    pointsAmountImport,
    pointsAmountCalc,
    pointsAmountCorrect,
    pointsAmountLast,
    totalAmount,
    remark,
    createTime,
    fuelConsumption100Center,
    mileageCenter,
    mileageEndCenter,
    mileageBeginCenter,
  }: any) => {
    const totalRenderList = [
      { value: '-' },
      { value: yearMonth ?? '-', hideInTable: hideColumns(displayColumns, 'yearMonth') },
      { value: plateNumber ?? '-', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      { value: carTypeDesc ?? '-', hideInTable: hideColumns(displayColumns, 'carTypeDesc') },
      { value: fuelVolume ?? '-', hideInTable: hideColumns(displayColumns, 'fuelVolume') },
      {
        value: fuelConsumption ?? '-',
        hideInTable: hideColumns(displayColumns, 'fuelConsumption'),
      },
      {
        value: monthlyTotalBalance ?? '-',
        hideInTable: hideColumns(displayColumns, 'monthlyTotalBalance'),
      },
      {
        value: limitTwoDecimal(monthlyBalance ?? 0),
        hideInTable: hideColumns(displayColumns, 'monthlyBalance'),
      },
      {
        value: fuelVolumeBegin ?? '-',
        hideInTable: hideColumns(displayColumns, 'fuelVolumeBegin'),
      },
      {
        value: tailGasTreatmentVolume ?? '-',
        hideInTable: hideColumns(displayColumns, 'tailGasTreatmentVolume'),
      },
      {
        value: fuelVolumeImport ?? '-',
        hideInTable: hideColumns(displayColumns, 'fuelVolumeImport'),
      },
      { value: fuelVolumeCalc ?? '-', hideInTable: hideColumns(displayColumns, 'fuelVolumeCalc') },

      { value: fuelVolumeDiff ?? '-', hideInTable: hideColumns(displayColumns, 'fuelVolumeDiff') },
      {
        value: fuelVolumeCorrect ?? '-',
        hideInTable: hideColumns(displayColumns, 'fuelVolumeCorrect'),
      },
      {
        value: limitTwoDecimal(fuelVolumeLast ?? 0),
        hideInTable: hideColumns(displayColumns, 'fuelVolumeLast'),
      },
      {
        value: fuelVolumeEnd ?? '-',
        hideInTable: hideColumns(displayColumns, 'fuelVolumeEnd'),
      },
      {
        value: mileageBeginCenter ?? '-',
        hideInTable: hideColumns(displayColumns, 'mileageBeginCenter'),
      },
      {
        value: mileageEndCenter ?? '-',
        hideInTable: hideColumns(displayColumns, 'mileageEndCenter'),
      },
      {
        value: mileageCenter ?? '-',
        hideInTable: hideColumns(displayColumns, 'mileageCenter'),
      },
      {
        value: fuelConsumption100Center ?? '-',
        hideInTable: hideColumns(displayColumns, 'fuelConsumption100Center'),
      },
      {
        value: mileageBegin ?? '-',
        hideInTable: hideColumns(displayColumns, 'mileageBegin'),
      },
      {
        value: mileageEnd ?? '-',
        hideInTable: hideColumns(displayColumns, 'mileageEnd'),
      },
      {
        value: limitTwoDecimal(mileage ?? 0),
        hideInTable: hideColumns(displayColumns, 'mileage'),
      },
      {
        value: limitTwoDecimal(fuelConsumption100 ?? 0),
        hideInTable: hideColumns(displayColumns, 'fuelConsumption100'),
      },
      {
        value: limitTwoDecimal(fuelPrice ?? 0),
        hideInTable: hideColumns(displayColumns, 'fuelPrice'),
      },
      {
        value: limitTwoDecimal(tailGasTreatmentAmount ?? 0),
        hideInTable: hideColumns(displayColumns, 'tailGasTreatmentAmount'),
      },

      {
        value: limitTwoDecimal(petroChinaAmountImport ?? 0),
        hideInTable: hideColumns(displayColumns, 'petroChinaAmountImport'),
      },
      {
        value: limitTwoDecimal(petroChinaAmountCalc ?? 0),
        hideInTable: hideColumns(displayColumns, 'petroChinaAmountCalc'),
      },
      {
        value: limitTwoDecimal(petroChinaAmountCorrect ?? 0),
        hideInTable: hideColumns(displayColumns, 'petroChinaAmountCorrect'),
      },
      {
        value: limitTwoDecimal(petroChinaAmountLast ?? 0),
        hideInTable: hideColumns(displayColumns, 'petroChinaAmountLast'),
      },
      {
        value: limitTwoDecimal(sinopecAmountImport ?? 0),
        hideInTable: hideColumns(displayColumns, 'sinopecAmountImport'),
      },
      {
        value: limitTwoDecimal(sinopecAmountCalc ?? 0),
        hideInTable: hideColumns(displayColumns, 'sinopecAmountCalc'),
      },
      {
        value: limitTwoDecimal(sinopecAmountCorrect ?? 0),
        hideInTable: hideColumns(displayColumns, 'sinopecAmountCorrect'),
      },
      {
        value: limitTwoDecimal(sinopecAmountLast ?? 0),
        hideInTable: hideColumns(displayColumns, 'sinopecAmountLast'),
      },
      {
        value: limitTwoDecimal(cashAmountImport ?? 0),
        hideInTable: hideColumns(displayColumns, 'cashAmountImport'),
      },
      {
        value: limitTwoDecimal(cashAmountCalc ?? 0),
        hideInTable: hideColumns(displayColumns, 'cashAmountCalc'),
      },
      {
        value: limitTwoDecimal(cashAmountCorrect ?? 0),
        hideInTable: hideColumns(displayColumns, 'cashAmountCorrect'),
      },
      {
        value: limitTwoDecimal(cashAmountLast ?? 0),
        hideInTable: hideColumns(displayColumns, 'cashAmountLast'),
      },
      {
        value: limitTwoDecimal(pointsAmountImport ?? 0),
        hideInTable: hideColumns(displayColumns, 'pointsAmountImport'),
      },
      {
        value: limitTwoDecimal(pointsAmountCalc ?? 0),
        hideInTable: hideColumns(displayColumns, 'pointsAmountCalc'),
      },
      {
        value: limitTwoDecimal(pointsAmountCorrect ?? 0),
        hideInTable: hideColumns(displayColumns, 'pointsAmountCorrect'),
      },
      {
        value: limitTwoDecimal(pointsAmountLast ?? 0),
        hideInTable: hideColumns(displayColumns, 'pointsAmountLast'),
      },
      { value: totalAmount ?? '-', hideInTable: hideColumns(displayColumns, 'totalAmount') },
      { value: remark ?? '-', hideInTable: hideColumns(displayColumns, 'remark') },
      { value: createTime ?? '-', hideInTable: hideColumns(displayColumns, 'createTime') },
    ];

    return (
      <Table.Summary fixed>
        <Table.Summary.Row>
          {filter(totalRenderList, (o: any) => !o.hideInTable).map(({ value }, id) => (
            <Table.Summary.Cell
              align={value !== '-' && value !== '总计' ? 'right' : 'center'}
              key={id}
              index={id}
            >
              <span
                style={
                  value !== '-' && value !== '总计'
                    ? { color: '#1f87f5', fontWeight: 600 }
                    : undefined
                }
              >
                {value}
              </span>
            </Table.Summary.Cell>
          ))}
        </Table.Summary.Row>
      </Table.Summary>
    );
  };
  const downLoadData = () => {
    const targetItem = fuelAnalysisDisplayColumns.filter((val: any) =>
      targetKeys.includes(val.key),
    );
    const new_list = differenceWith(
      FUELANALYSIS_EXPORT_COMMON,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    const queryParams = getQueryParams();
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    queryParams.columnList = new_list;
    setExportLoading(true);
    let params = queryParams;
    if (selectRowKeys && selectRowKeys.length) {
      params = {
        idList: selectRowKeys,
        columnList: new_list,
      };
    }
    exportData(
      '/logistics/fuelAnalysis/exportGroup',
      { ...params },
      setExportLoading,
      `油耗分析-${getCurrentDate('MMDD')}.xlsx`,
      'post',
    );
  };
  //   导入弹窗
  const handleImport = (type: string) => {
    setUploadVisible(true);
    setUploadType(type);
  };
  const handleImportFile = (data: any) => {
    fuelAnalysisImport(data.formData).then((res: any) => {
      if (res.code === 500) {
        Modal.error({
          content: res.msg.split('\n').map((val: any, idx: number) => {
            return (
              <>
                <p key={randomString(8)}>{val}</p>
                <br key={randomString(8)} style={{ display: idx > 0 ? 'block' : 'none' }} />
              </>
            );
          }),
          centered: true,
          okText: '确认',
        });
        return;
      } else if (res.code !== 200) {
        message.error(res.msg);
        return;
      }
      message.success('导入成功');
      setUploadVisible(false);
      refreshData();
    });
  };
  const rowSelection = {
    fixed: true,
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKeys(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKeys,
    getCheckboxProps: (record: any) => ({
      disabled: record.plateNumber === '小计' || record.plateNumber === '总计',
      name: record.id,
    }),
  };

  const addFormProps = {
    addFormVisible,
    editItem,
    setEditItem,
    setAddFormVisible,
    refreshData,
  };
  const uploadProps = {
    uploadType,
    uploadVisible,
    setUploadVisible,
    hideMonth: true,
    handleImportFile,
    configKey: 'fuel_analysis_import.excel', // 导入模板的key
  };
  const imgIds = [958271, 958272, 958273];
  return (
    <>
      {uploadVisible ? <UploadModal {...uploadProps} /> : ''}
      {/* 附件左右切换预览 */}
      <ImagePreview imgIds={imgIds} imgVisible={imgVisible} setImgVisible={setImgVisible} />
      <ProTable
        bordered
        columns={columns}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={false}
        options={false}
        rowSelection={rowSelection}
        rowKey="id"
        tableAlertRender={false}
        actionRef={ref}
        formRef={formRef}
        dataSource={tableData}
        onSubmit={handleSubmit}
        onReset={handleReset}
        summary={() => {
          return totalRow?.length ? totalRows(totalRow[0]) : null;
        }}
        onRow={(record) => {
          return {
            // 鼠标移入行
            onMouseEnter: () => {
              if (record.plateNumber !== '小计' && record.plateNumber !== '总计') {
                setEditRowkey(record.id);
              }
            },
            // 鼠标移出行即保存  效果不好 暂时去掉
            onMouseLeave: () => {
              setEditRowkey('');
              handleMouseLeave(record);
            },
          };
        }}
        toolBarRender={() => [
          <Button
            key="export"
            type="primary"
            disabled={exportLoading}
            loading={exportLoading}
            onClick={downLoadData}
          >
            导出
          </Button>,
          <Tooltip title="自定义列" key="setting">
            <Popconfirm
              key="setting"
              icon={<></>}
              placement="bottomRight"
              showCancel={false}
              title={
                <Transfer
                  dataSource={fuelAnalysisDisplayColumns}
                  listStyle={{ height: 470, width: 220 }}
                  titles={['显示列', '隐藏列']}
                  targetKeys={targetKeys}
                  onChange={onTransferChange}
                  render={(item) => item.title}
                />
              }
            >
              <Button type="link" size="large" icon={<SettingOutlined />} />
            </Popconfirm>
          </Tooltip>,
        ]}
        headerTitle={
          <Space>
            {/* <Button
              key="edit"
              type="primary"
              onClick={handleImport}
            >
              导入月度分析基础数据
            </Button> */}
            <Button key="save" type="primary" onClick={handleSaveSecondShowConfirm}>
              保存数据
            </Button>
            <Button
              key="update"
              type="primary"
              loading={updateLoading}
              onClick={updateLatestData}
              //   disabled={selectRowKeys && selectRowKeys.length === 1}
            >
              更新最新分析数据
            </Button>
          </Space>
        }
      />
      <PaginationIndex
        total={totalData}
        pageSize={pageParams.pageSize}
        current={pageParams.pageNum}
        onChangePage={(page: number, pageSize: number) => {
          const obj = {
            pageNum: page,
            pageSize: pageSize,
          };
          handlePageParams(obj);
        }}
      />
    </>
  );
}
