/* 车辆管理 */
import React, { useState, useRef, useEffect } from 'react';
import moment from 'moment';
import { useModel, history } from 'umi';
import lodash from 'lodash';
import { ProList } from '@ant-design/pro-components';
import { Button, Space, Modal, message, Select, Badge } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { getDictByType } from '@/services/System';
import { getCompany } from '@/services/Basic';
import {
  getCarList,
  deleteCar,
  bindDriver,
  unboundDriver,
  getDriverBindInfo,
} from '@/services/Logistics';
import { IMAGE_PATH } from '@/utils/common';
import { getRole } from '@/utils/session';
import styles from './carStyle.less';
const { confirm } = Modal;
const { cloneDeep } = lodash;

// 格式化字典接口数据成valueEnum格式（对象格式）
function formatDictData(data: any) {
  let obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].dictValue] = data[i].dictLabel;
  }
  return obj;
}

export default function Index() {
  const ref = useRef<ActionType>();
  // const { initialState } = useModel('@@initialState');
  // const currentDeptList = initialState?.currentUser?.depts;
  const isAdmin = JSON.parse(getRole()); //是否是管理员
  const [companyList, setCompanyList] = useState(''); // 所属公司下拉
  const [carTypeList, setCarTypeList] = useState([]); // 车辆类型下拉
  const [carStatusList, setCarStatusList] = useState([]); // 车辆状态下拉
  const [carAttributeList, setCarAttributeList] = useState([]); // 车辆属性下拉
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); // 车辆性质下拉（子属性）

  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [isModalOpen, setIsModalOpen] = useState(false); // 选择司机弹窗
  const [allDriver, setAllDriver] = useState([]); // 所有司机列表-包含车辆
  const [currentDriver, setCurrentDriver] = useState({}) // 司机弹窗里当前司机信息
  const [currentDriverId, setCurrentDriverId] = useState('') // 当前司机id(点第几司机时带的参数)
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
    },
    selectedRowKeys: selectRowKey,
  };
  useEffect(() => {
    // 获取字典数据
    getListByDict('mange_company'); // 所属公司
    getListByDict('car_attribute'); // 车辆属性
    getListByDict('car_sub_attribute'); // 车辆子属性(车辆性质)
    getListByDict('car_state'); // 车辆状态
    getListByDict('car_type'); // 车辆类型
    // 获取司机列表
    getAllDriver();
  }, []);

  // 获取司机列表
  function getAllDriver() {
    getDriverBindInfo('').then((res: any) => {
      if (res.code == 200) {
        const { data } = res;
        data &&
          data.forEach((item: any) => {
            item['name&idCard'] = item.driverName +' '+ item.idCard;
          });
        setAllDriver(data);
      }
    });
  }
  // 获取字典
  function getListByDict(type: any) {
    getDictByType({ dictType: type }).then((res: any) => {
      if (res.code == 200) {
        const data = res.data;
        if (type === 'car_state') {
          setCarStatusList(data);
        } else if (type === 'car_attribute') {
          setCarAttributeList(data);
        } else if (type === 'car_sub_attribute') {
          setCarSubAttributeList(data);
        } else if (type === 'car_type') {
          setCarTypeList(data);
        } else if (type === 'mange_company') {
          setCompanyList(data);
        }
      }
    });
  }
  // 新增车辆
  const addCar = () => {
    history.push('/basic/car/add');
  };
  // 编辑
  const handleEdit = (id?: string) => {};

  // 删除
  const showDeleteConfirm = () => {
    confirm({
      title: '确认删除？',
      icon: <ExclamationCircleOutlined />,
      content: ``,
      onOk() {
        handleDelete();
      },
    });
  };

  // 删除
  const handleDelete = () => {};
  const carStateMap = {
    '1': 'success', // '可用',
    '2': 'warning', // '维护中',
    '3': 'processing', // '保养中',
    '4': 'error', // '审核中',
    '9': 'default', // '禁用',
  };
  const carAttributeMap = {
    1: '_blue',
    2: '_orange',
  };
  const carSubAttrMap = {
    1: '_blue',
    2: '_orange',
    3: '_red',
  };

  const showModal = (driverId: any) => {
    debugger
    const driver = allDriver.filter((item:any)=>{return item.driverId == driverId})
    setCurrentDriverId(driverId)
    setCurrentDriver(driver[0])
    console.log('driver:', driver);
    setTimeout(()=>{
      console.log(currentDriver);
      
    },100)
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };
  // 弹窗里切换司机
  const changeDriver = (value:any, option:any) => {
    console.log(value,option);
    setCurrentDriver(option)
  };
  // 置空
  const cleanDriver = () => {};

  return (
    <>
      <ProList
        className={styles.listWarp}
        actionRef={ref}
        tableAlertRender={false}
        toolBarRender={() => {
          return [
            <Button
              key="1"
              type="primary"
              onClick={() => {
                addCar();
              }}
            >
              新建
            </Button>,
            <Button
              key="2"
              disabled={!selectRowKey.length}
              onClick={() => {
                if (selectRowKey.length > 1) {
                  message.warning('只能选择一个车辆');
                  return;
                }
                handleEdit();
              }}
            >
              修改
            </Button>,
            <Button
              key="3"
              style={{ display: isAdmin ? 'block' : 'none' }}
              disabled={!selectRowKey.length}
              danger
              onClick={showDeleteConfirm}
            >
              删除
            </Button>,
          ];
        }}
        rowKey="id"
        request={async (params = {}) => {
          const { current, joinTime = [] } = params;
          const [timeStart, timeEnd] = joinTime;
          let newParams = {
            ...params,
            pageNum: current,
            timeStart,
            timeEnd,
          };
          delete newParams.joinTime;
          delete newParams.current;
          return getCarList(newParams);
        }}
        search={{ defaultCollapsed: false, labelWidth: 100 }}
        pagination={{ pageSize: 20 }}
        rowSelection={{
          ...rowSelection,
          type: 'checkbox',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
        // 点击行
        onRow={(record: any) => {
          return {
            onClick: (event) => {
              const { id } = record;
              if (selectRowKey.includes(id)) {
                const index = selectRowKey.indexOf(id);
                const copyKeys = [...selectRowKey];
                const copyItems = cloneDeep(selectRowItem);
                const filterItems = copyItems.filter((item) => {
                  return item.id !== id;
                });
                copyKeys.splice(index, 1);
                setSelectRowKey(copyKeys);
                setSelectRowItem(filterItems);
              } else {
                setSelectRowKey([...selectRowKey, record.id]);
                setSelectRowItem([...selectRowItem, record]);
              }
            },
          };
        }}
        metas={{
          avatar: {
            dataIndex: 'carPicture',
            search: false,
            render: (_, row) => {
              return (
                <img
                  src={row.carPicture ? row.carPicture : `${IMAGE_PATH}/car.webp`}
                  style={{ width: 150, height: 100 }}
                />
              );
            },
          },
          title: {
            title: '所属公司',
            dataIndex: 'carrierId',
            valueType: 'select',
            request: async () => {
              const data: any = await getCompany();
              return [{ label: '全部', value: '0' }].concat(data);
            },
            initialValue: '0',
            render: (_, row) => {
              const {
                carrierName,
                carAttributeCode,
                carAttributeDesc,
                carSubAttributeCode,
                carSubAttributeDesc,
                plateNumber,
                carTypeDesc,
              } = row;
              return (
                <div className={styles.listTitleWarp}>
                  <Space size="small">
                    <span className={styles[carAttributeMap[carAttributeCode]]}>
                      {carAttributeDesc || '-'}
                    </span>
                    {/* 车辆属性1 */}
                    <span>（所属公司【{carrierName || '-'}】）</span>
                    <span>-</span>
                    <span className={styles[carSubAttrMap[carSubAttributeCode]]}>
                      {carSubAttributeDesc}{' '}
                    </span>
                    {/* 车辆属性2 */}
                    <span>|</span>
                    <span>车牌号码【{plateNumber || '-'}】</span>
                    <span>车辆类型【{carTypeDesc || '-'}】</span>
                  </Space>
                  <div className={styles.statusBox}>
                    <Badge status={carStateMap[row.carStateCode] || 'default'} />
                    <Select
                      className={styles.samllSelect}
                      defaultValue={`${row.carStateCode}`}
                      style={{ width: 100 }}
                      bordered={false}
                      options={carStatusList}
                      fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                    />
                  </div>
                </div>
              );
            },
          },
          description: {
            dataIndex: '',
            search: false,
            render: (_, row) => {
              const {
                carCode,
                manageCompanyDesc,
                grossWeight,
                fuel,
                tareWeight,
                frameNumber,
                fuelTypeDesc,
                carDimensions,
                createTime,
                driverName,
                driverId,
                secondDriverName,
                secondDriverId,
              } = row;
              return (
                <div>
                  <div>
                    <Space size="small">
                      <span>内部编码【{carCode || '-'}】</span>|
                      <span>管理公司【{manageCompanyDesc || '-'}】</span>|
                      <span>荷载量【{grossWeight || '-'}吨】</span>|
                      <span>百公里油耗【{fuel || '-'}升】</span>|
                      <span>车辆总重量【{tareWeight || '-'}KG】</span>
                    </Space>
                  </div>
                  <div>
                    <Space size="small">
                      <span>车架号【{frameNumber || '-'}】</span>|
                      <span>燃油种类【{fuelTypeDesc || '-'}】</span>|
                      <span>车辆内部长*宽*高【{carDimensions || '-'}】</span>|
                      <span>加入时间【{createTime || '-'}】</span>
                    </Space>
                  </div>
                  <Button
                    type="primary"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      showModal(driverId);
                    }}
                  >
                    第一司机（{driverName || '待绑定'}）
                  </Button>
                  <Button
                    type="primary"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      showModal(secondDriverId);
                    }}
                    style={{ marginLeft: '20px' }}
                  >
                    第二司机（{secondDriverName || '待绑定'}）
                  </Button>
                </div>
              );
            },
          },
          manageCompanyCode: {
            dataIndex: 'manageCompanyCode',
            title: '管理公司',
            valueType: 'select',
            valueEnum: formatDictData(companyList),
          },
          driverName: {
            dataIndex: 'driverName',
            title: '司机',
            fieldProps: {
              placeholder: '输入司机姓名或手机号',
            },
          },
          joinTime: {
            dataIndex: 'joinTime',
            title: '加入时间',
            ellipsis: true,
            width: 150,
            valueType: 'dateRange',
          },
          plateNumber: {
            dataIndex: 'plateNumber',
            title: '车牌号码',
          },
          carTypeCode: {
            dataIndex: 'carTypeCode',
            title: '车辆类型',
            valueType: 'select',
            valueEnum: formatDictData(carTypeList),
          },
          carStateCode: {
            dataIndex: 'carStateCode',
            title: '车辆状态',
            valueType: 'select',
            valueEnum: formatDictData(carStatusList),
            fieldNames: { label: 'dictLabel', value: 'dictValue' },
          },
          carAttributeCode: {
            dataIndex: 'carAttributeCode',
            title: '车辆属性',
            valueType: 'select',
            valueEnum: formatDictData(carAttributeList),
          },
          carSubAttributeCode: {
            dataIndex: 'carSubAttributeCode',
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '车辆性质',
            valueType: 'select',
            valueEnum: formatDictData(carSubAttributeList),
          },
        }}
      />
      <Modal
        title="选择司机"
        visible={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        className={styles.driverModal}
      >
        <div className={styles.operation}>
          <div>
            <span className={styles.text}>司机</span>
            <Select
              defaultValue={currentDriverId}
              style={{ width: 280 }}
              onChange={changeDriver}
              options={allDriver}
              fieldNames={{ label: 'name&idCard', value: 'driverId' }}
            />
          </div>
          <Button onClick={cleanDriver}>置 空</Button>
        </div>
        <p>信息确认：{currentDriver.name ? <span>{currentDriver.name}，{}，{currentDriver.phone}</span> : '-'}</p>
        <p>当前已绑车辆：{currentDriver.carId ? <span>{currentDriver.plateNumber}，请确认是否绑定新车辆</span> : '-'}</p>
        <p className={styles.notice}>*注意：若存在已绑定车辆，则会自动解除关系</p>
      </Modal>
    </>
  );
}
