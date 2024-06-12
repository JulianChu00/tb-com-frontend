/* 车辆管理 */
import React, { useState, useRef, useEffect } from 'react';
import moment from 'moment';
import { useModel, history } from 'umi';
import lodash from 'lodash';
import { ProList } from '@ant-design/pro-components';
import { Button, Space, Modal, message, Select, Badge, Tag, notification } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { getCompanyOrigin } from '@/services/Basic';
import {
  getCarList,
  deleteCar,
  carBindDriver,
  carUnbindDriver,
  getDriverBindInfo,
  updateCarStatus,
  updateMesCar,
} from '@/services/Basic';
import { isWeakRole } from '@/utils/utils';
import { IMAGE_PATH, PAGE_PROPS } from '@/utils/common';
import { getRole } from '@/utils/session';
import styles from './carStyle.less';
const { confirm } = Modal;
const { cloneDeep } = lodash;
const { Option } = Select;
// 格式化字典接口数据成valueEnum格式（对象格式）
function formatDictData(data: any) {
  let obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].dictValue] = data[i].dictLabel;
  }
  return obj;
}
function formatCompanyData(data: any) {
  let obj = { '': '全部' };
  for (let i = 0; i < data.length; i++) {
    obj[data[i].companyId] = data[i].company;
  }
  return obj;
}

export default function Index() {
  const ref = useRef<ActionType>();
  const { initialState } = useModel('@@initialState');
  const currentUserRole = initialState?.currentUser?.roles || [];
  const needCheckRole = isWeakRole(currentUserRole); // 需要做判断的角色(物流调度角色、大区物流经理且承运商是第三方时方可操作)

  const isAdmin = (getRole() && JSON.parse(getRole())) || false; //是否是管理员
  const [companyList, setCompanyList] = useState(''); // 所属公司==管理公司下拉
  const [carTypeList, setCarTypeList] = useState([]); // 车辆类型下拉
  const [carStatusList, setCarStatusList] = useState([]); // 车辆状态下拉
  const [carAttributeList, setCarAttributeList] = useState([]); // 车辆属性下拉
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); // 车辆用途下拉（子属性）
  const auditStatusList = {
    审核中: '审核中',
    已审核: '已审核',
    已驳回: '已驳回',
    // '1':'审核中',
    // '2':'通过',
    // '3':'驳回',
    // '4':'删除',
  };
  // const [tableData, setTableData] = useState([]) // list数据
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据key
  const [selectRowItem, setSelectRowItem] = useState([]); //选中数据
  const [isModalOpen, setIsModalOpen] = useState(false); // 选择司机弹窗
  const [currentCarId, setCurrentCarId] = useState(''); // 当前所选车辆id
  const [allDriver, setAllDriver] = useState([]); // 所有司机列表-包含车辆
  const [oldDriver, setOldDriver] = useState({}); // 原来的司机信息
  const [newDriver, setNewDriver] = useState({}); // 改后的司机信息
  const [oldDriverId, setOldDriverId] = useState(''); // 原来的司机id(点第几司机时带的参数)
  const [newDriverId, setNewDriverId] = useState(''); // 新的司机id(弹窗里的id)
  const [driverOrder, setDriverOrder] = useState(1); // 第几司机
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      const approvalPending = selectedRows.find((item: any) => {
        return item.carStateCode === 4;
      });
      if (approvalPending) {
        message.warning('无法操作审核中的数据');
      } else {
        let result = true;
        if (needCheckRole) {
          selectedRows.forEach((item: any) => {
            if (item.carAttributeCode === 2) {
              message.warning('当前用户角色无法操作天邦物流公司车辆');
              result = false;
            }
          });
        }
        if (result) {
          setSelectRowKey(selectedRowKeys);
          setSelectRowItem(selectedRows);
        }
      }
    },
    selectedRowKeys: selectRowKey,
  };
  useEffect(() => {
    // 获取字典数据
    getListByDict();
    // 获取司机列表
    getAllDriver();
    // 获取所属公司
    getCompanyList();
  }, []);

  const getCompanyList = async () => {
    const res: any = (await getCompanyOrigin()) || {};
    const data = res.data;
    setCompanyList(data);
  };

  // 获取司机列表
  function getAllDriver() {
    getDriverBindInfo('').then((res: any) => {
      if (res.code == 200) {
        const { data } = res;
        data &&
          data.forEach((item: any) => {
            item['name&idCard'] = item.driverName + ' ' + item.idCard;
          });
        setAllDriver(data);
      }
    });
  }
  // 获取所需字典
  function getListByDict() {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const {
      car_state = [],
      car_attribute = [],
      car_sub_attribute = [],
      car_type = [],
      // mange_company = [],
    } = allDicts;
    setCarStatusList(car_state);
    setCarAttributeList(car_attribute);
    setCarSubAttributeList(car_sub_attribute);
    setCarTypeList(car_type);
    // setCompanyList(mange_company);
  }
  // 新增车辆
  const addCar = () => {
    history.push('/basic/car/add');
  };
  const updateCar = () => {
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定同步食品车辆数据吗？',
      onOk() {
        updateMesCar().then((res: any) => {
          if (res.code === 200) {
            message.success('同步成功');
            ref?.current?.reload(); // 刷新表格数据
          } else {
            const data = res.data || [];
            notification.error({
              message: res.msg,
              description: (
                <>
                  {data.map((item: string) => {
                    return <div>{item}</div>;
                  })}
                </>
              ),
            });
          }
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  // 编辑
  const handleEdit = () => {
    history.push({ pathname: '/basic/car/add', query: { id: selectRowKey[0] } });
  };

  // 删除
  const showDeleteConfirm = () => {
    if (selectRowKey.length > 0) {
      const auditItem = selectRowItem.find((item) => ['审核中'].includes(item.approvalStatus));
      if (auditItem) {
        message.warning('审核中数据不能删除，请重新选择');
        return;
      }

      confirm({
        title: '确认删除？',
        icon: <ExclamationCircleOutlined />,
        content: ``,
        onOk() {
          handleDelete();
        },
      });
    }
  };

  // 删除
  const handleDelete = () => {
    const params = {
      id: selectRowKey,
    };
    deleteCar(params).then((res: any) => {
      if (res.code == 200) {
        message.success('删除成功');
        ref.current.reload();
      } else {
        const errMsg = res.msg || '删除失败';
        message.error(errMsg);
      }
    });
  };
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

  const showModal = (row: any, index: number, driverId: any, id: any) => {
    if (needCheckRole && row.carAttributeCode === 2) {
      message.warning('当前用户角色无法操作天邦物流公司车辆');
      return;
    }

    setDriverOrder(index);
    setCurrentCarId(id);
    const driver = allDriver.filter((item: any) => {
      return item.driverId == driverId;
    });
    const info = driver?.[0] || {};
    setNewDriverId(driverId); // 下拉框里的数据
    setOldDriverId(driverId); // 记录的数据
    setNewDriver(info);
    setOldDriver(info);
    setIsModalOpen(true);
  };

  const handleOk = () => {
    if (newDriverId) {
      // 绑定
      const params: object = {
        carId: currentCarId,
        driverId: newDriverId,
        driverName: newDriver.driverName,
        index: driverOrder,
      };
      carBindDriver(params).then((res: any) => {
        if (res.code == 200) {
          message.success('修改成功');
          setIsModalOpen(false);
          ref.current.reload();
        } else {
          message.error('修改失败');
        }
      });
    } else {
      // 解绑
      const params: object = {
        carId: currentCarId,
        driverId: oldDriverId,
        driverName: oldDriver.driverName,
        index: driverOrder,
      };
      carUnbindDriver(params).then((res: any) => {
        if (res.code == 200) {
          message.success('解绑成功');
          setIsModalOpen(false);
          ref.current.reload();
        } else {
          message.error('解绑失败');
        }
      });
    }
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };
  // 关闭弹出后清除弹窗数据
  const modalAfterClose = () => {
    setNewDriverId('');
    setOldDriverId('');
    setNewDriver({});
    setOldDriver({});
  };
  // 弹窗里切换司机
  const changeDriver = (value: any, option: any) => {
    setNewDriverId(value);
    setNewDriver(option);
  };
  // 置空
  const cleanDriver = () => {
    setNewDriverId('');
    setNewDriver({});
  };
  // 修改车辆状态
  const editCarStatus = (value: any, row: any) => {
    const { carStateCode } = row;
    if (carStateCode === 4) {
      message.warning('无法操作审核中的数据');
      return;
    }
    if (needCheckRole && row.carAttributeCode === 2) {
      message.warning('当前用户角色无法操作天邦物流公司车辆');
      return;
    }

    const carStateDesc = carStatusList.filter((item) => {
      return item.dictValue == value[0];
    })?.[0]?.dictLabel;
    const { id } = row;
    const params = {
      id,
      carStateCode: value[0],
      carStateDesc,
    };
    updateCarStatus(params)
      .then((res: any) => {
        if (res.code == 200) {
          message.success('修改成功');
          ref.current.reload();
        } else {
          message.success('修改失败');
        }
      })
      .catch(() => {
        message.success('修改失败');
      });
  };
  // 获取主数据
  const listenRequest = () => {
    setSelectRowKey([]);
    setSelectRowItem([]);
  };

  return (
    <>
      <ProList
        className={styles.listWarp}
        actionRef={ref}
        tableAlertRender={false}
        toolBarRender={() => {
          return [
            <Button
              key="0"
              type="primary"
              onClick={() => {
                updateCar();
              }}
            >
              同步获取食品车辆
            </Button>,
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
              disabled={
                !selectRowKey.length || ['审核中'].includes(selectRowItem[0].approvalStatus)
              }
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
          // 查询条件删除前后多余空格
          for (let key in params) {
            params[key] = typeof params[key] === 'string' ? params[key].trim() : params[key];
          }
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
        onSubmit={listenRequest}
        onReset={listenRequest}
        // dataSource={tableData}
        search={{ defaultCollapsed: false, labelWidth: 100 }}
        pagination={{ ...PAGE_PROPS }}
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
              const { id, carStateCode } = record;
              if (carStateCode === 4) {
                message.warning('无法操作审核中的数据');
              } else {
                if (needCheckRole && record.carAttributeCode === 2) {
                  message.warning('当前用户角色无法操作天邦物流公司车辆');
                  return;
                }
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
              }
            },
          };
        }}
        metas={{
          avatar: {
            dataIndex: 'carPicture',
            search: false,
            render: (_, row) => {
              const { approvalStatus, plateNumber } = row;
              if (row.carPictureFile?.id) {
                return (
                  <img
                    src={`/logistics/fileUploadBase/preview?id=${row.carPictureFile?.id}`}
                    style={{ width: 100, height: 80 }}
                  />
                );
              }
              return (
                <div>
                  <div className={styles.imgWarp}>{plateNumber}</div>
                  {approvalStatus ? (
                    <Tag
                      color={
                        approvalStatus == '已审核'
                          ? '#87d068'
                          : approvalStatus == '已驳回'
                          ? 'red'
                          : 'orange'
                      }
                      style={{ margin: '10px auto', display: 'table' }}
                    >
                      {approvalStatus}
                    </Tag>
                  ) : (
                    ''
                  )}
                </div>
              );
            },
          },
          title: {
            title: '所属公司',
            dataIndex: 'carrierId',
            valueType: 'select',
            /* request: async () => {
              const data: any = await getCompany();
              return [{ label: '全部', value: '0' }].concat(data);
            }, */
            valueEnum: formatCompanyData(companyList),
            fieldProps: {
              showSearch: true,
            },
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
                      {carAttributeDesc}
                    </span>
                    {/* 车辆属性1 */}
                    {carrierName ? <span>（所属公司【{carrierName}】）</span> : ''}
                    <span>-</span>
                    {carSubAttributeDesc ? (
                      <span className={styles[carSubAttrMap[carSubAttributeCode]]}>
                        {carSubAttributeDesc}{' '}
                      </span>
                    ) : (
                      ''
                    )}
                    {/* 车辆属性2 */}
                    <span>|</span>
                    {plateNumber ? <span>车牌号码【{plateNumber}】</span> : ''}
                    {carTypeDesc ? <span>车辆类型【{carTypeDesc}】</span> : ''}
                    {/* <div className={styles.cardItem}>未绑定油卡</div>
                    <div className={styles.cardItem}>未绑定油卡</div>
                    <div className={styles.cardItem}>未绑定油卡</div> */}
                  </Space>
                  <div className={styles.statusBox}>
                    <Badge status={carStateMap[row.carStateCode] || 'default'} />
                    <Select
                      className={styles.samllSelect}
                      value={`${row.carStateCode}`}
                      style={{ width: 100 }}
                      bordered={false}
                      disabled={row.approvalStatus != '已审核'}
                      onChange={(...args) => editCarStatus(args, row)}
                    >
                      {carStatusList.map((val: any) => {
                        return (
                          <Option
                            key={val.dictValue}
                            dictValue={val.dictValue}
                            disabled={val.dictLabel == '审核中'}
                          >
                            {val.dictLabel}
                          </Option>
                        );
                      })}
                    </Select>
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
                id,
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
                phoneNumber,
                approvalStatus,
                operatorName,
              } = row;
              return (
                <div>
                  <div>
                    <Space size="small">
                      {carCode ? <span>内部编码【{carCode}】|</span> : ''}
                      {manageCompanyDesc ? <span>管理公司【{manageCompanyDesc}】|</span> : ''}
                      {grossWeight ? <span>荷载量【{grossWeight}KG】|</span> : ''}
                      {fuel ? <span>百公里油耗【{fuel}升】|</span> : ''}
                      {tareWeight ? <span>车辆总重量【{tareWeight}KG】|</span> : ''}
                      {phoneNumber ? <span>车主电话【{phoneNumber}】|</span> : ''}
                    </Space>
                  </div>
                  <div className={styles.bindDriver}>
                    <Space size="small">
                      {frameNumber ? <span>车架号【{frameNumber}】|</span> : ''}
                      {fuelTypeDesc ? <span>燃油种类【{fuelTypeDesc}】|</span> : ''}
                      {carDimensions ? <span>车辆内部长*宽*高【{carDimensions}】|</span> : ''}
                      {createTime ? <span>加入时间【{createTime}】</span> : ''}
                    </Space>
                    <div style={{ textAlign: 'right' }}>
                      <Button
                        type="primary"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          showModal(row, 1, driverId, id);
                        }}
                      >
                        第一司机（{driverName || '待绑定'}）
                      </Button>
                      <Button
                        type="primary"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          showModal(row, 2, secondDriverId, id);
                        }}
                        style={{ marginLeft: '20px' }}
                      >
                        第二司机（{secondDriverName || '待绑定'}）
                      </Button>
                    </div>
                  </div>
                  {/* {approvalStatus ? (
                        <Tag
                          color={
                            approvalStatus == '已审核'
                              ? '#87d068'
                              : approvalStatus == '已驳回'
                              ? 'red'
                              : 'orange'
                          }
                        >
                          {approvalStatus}
                        </Tag>
                      ) : (
                        ''
                      )} */}
                  {['审核中'].includes(approvalStatus) ? (
                    <div>审核人：【{operatorName || '--'}】</div>
                  ) : (
                    ''
                  )}

                  {/* <div style={{ textAlign: 'right' }}>
                    <Button
                      type="primary"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        showModal(row, 1, driverId, id);
                      }}
                    >
                      第一司机（{driverName || '待绑定'}）
                    </Button>
                    <Button
                      type="primary"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        showModal(row, 2, secondDriverId, id);
                      }}
                      style={{ marginLeft: '20px' }}
                    >
                      第二司机（{secondDriverName || '待绑定'}）
                    </Button>
                  </div> */}
                </div>
              );
            },
          },

          manageCompanyCode: {
            dataIndex: 'manageCompanyCode',
            title: '管理公司',
            valueType: 'select',
            valueEnum: formatCompanyData(companyList),
            initialValue: '',
            fieldProps: {
              showSearch: true,
            },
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
            title: '车辆用途',
            valueType: 'select',
            valueEnum: formatDictData(carSubAttributeList),
          },
          // clzt: {
          //   dataIndex: 'clzt',
          //   // 自己扩展的字段，主要用于筛选，不在列表中显示
          //   title: '车辆状态',
          //   valueType: 'select',
          //   valueEnum: formatDictData(carStateAttributeList),
          // },
          approvalStatus: {
            dataIndex: 'approvalStatus',
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '审核状态',
            valueType: 'select',
            valueEnum: auditStatusList,
          },
        }}
      />
      <Modal
        title="选择司机"
        visible={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        className={styles.driverModal}
        afterClose={modalAfterClose}
      >
        <div className={styles.operation}>
          <div>
            <span className={styles.text}>司机</span>
            <Select
              showSearch
              value={newDriverId}
              style={{ width: 280 }}
              onChange={changeDriver}
              options={allDriver}
              fieldNames={{ label: 'name&idCard', value: 'driverId' }}
              filterOption={(input, option) => {
                return option?.['name&idCard'].toLowerCase().includes(input.toLowerCase());
              }}
            />
          </div>
          <Button onClick={cleanDriver}>置 空</Button>
        </div>
        <p>
          信息确认：
          {newDriver.driverName ? (
            <span>
              {newDriver.driverName}，{newDriver.phone}
            </span>
          ) : (
            '-'
          )}
        </p>
        <p>
          当前已绑车辆：
          {newDriver.cars?.[0]?.carId ? (
            <span>{newDriver.cars?.[0]?.plateNumber}，请确认是否绑定新车辆</span>
          ) : (
            '-'
          )}
        </p>
        <p className={styles.notice}>*注意：若存在已绑定车辆，则会自动解除关系</p>
      </Modal>
    </>
  );
}
