/*
 * @fileTile: 承运商管理-列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:59:08
 * @LastEditTime: 2024-10-18 13:55:09
 */

import React, { useState, useRef, useEffect } from 'react';
import moment from 'moment';
import { useModel } from 'umi';

import type { ActionType } from '@ant-design/pro-components';
import { ProList } from '@ant-design/pro-components';
import { Button, Space, Modal, message, Badge, Switch, Tooltip, Popconfirm } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { getFilePath, getOwnRoleRegionList } from '@/services/Common';
// import { getAllL3DeptList } from '@/services/System';
import {
  getCarrierList,
  getCarrierById,
  deleteCarrier,
  updateCarrier,
  updateCarrierDispatcherAudit,
} from '@/services/Basic';
import styles from './carrierStyle.less';
import AddForm from './add/AddForm';
import { getMomentDate, exportFile, isWeakRole } from '@/utils/utils';
import { IMAGE_PATH, PAGE_PROPS, carrierType as carrierAttribution } from '@/utils/common';
import { getRole } from '@/utils/session';
import { LoadingG } from '@/components/Loading';
import UploadFileModal from '@/components/Upload/UploadFileModal';
import AssociatedDriver from './AssociatedDriver';
import RelationRegionModal from './RelationRegionModal';
import AddCarrierModal from './add/AddCarrierModal';
import OperateModal from './OperateModal';
import e from 'express';
const { confirm } = Modal;
function getDeptsList(data: string | any[]) {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].deptId] = data[i].deptName;
  }
  return obj;
}
export default function Index() {
  const ref = useRef<ActionType>();

  const { initialState } = useModel('@@initialState');
  const currentUser: any = initialState?.currentUser;
  const currentUserRole = currentUser.roles || [];
  const needCheckRole = isWeakRole(currentUserRole); // 需要做判断的角色(物流调度角色、大区物流经理且承运商是第三方时方可操作)
  // const currentDeptList = initialState?.currentUser?.depts;
  const isAdmin = (getRole() && JSON.parse(getRole())) || false; //是否是管理员
  const [currentDeptList, setCurrentDeptList] = useState<any>([]); //大区列表
  const [deptList, setDeptList] = useState([]); // 同上，为了最小改动，保留原来的数据定义
  const [selectRowKey, setSelectRowKey] = useState<React.Key[]>([]); //选中数据
  const [selectRowItem, setSelectRowItem] = useState<any>([]); //选中数据
  const [exportLoading, setExportLoading] = useState(false); //下载loading
  const [addFormVisible, setAddFormVisible] = useState(false); //新增/编辑弹窗
  const [driverVisible, setDriverVisible] = useState(false); //关联驾驶员弹窗
  const [relationVisible, setRelationVisible] = useState(false); //关联大区弹窗
  const [addCarrierVisible, setAddCarrierVisible] = useState(false); //新增承运商弹窗
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传弹窗
  const [editItem, setEditItem] = useState<any>({}); //编辑数据
  const [uploadType, setUploadType] = useState(''); //上传文件字段  营业执照 Or 道路运输许可证
  const [operaterVisible, setOperaterVisible] = useState(false); //配置操作员
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      const currentKey = selectedRowKeys[selectedRowKeys.length - 1];
      const currentRow = selectedRows[selectedRows.length - 1];

      // setSelectRowKey(currentKey ? [currentKey] : []);
      // setSelectRowItem(selectRowItem === currentRow ? [] : currentRow);
      const approvalPending = selectedRows.find((item: any) => {
        return item.contractStatus === '2';
      });
      if (approvalPending) {
        message.warning('无法操作审核中的数据');
      } else {
        let result = true;
        if (needCheckRole) {
          selectedRows.forEach((item: any) => {
            if (item.carrierType === '0') {
              message.warning('当前用户角色无法操作自营数据');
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

  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setCurrentDeptList(res.data);
        setDeptList(res.data);
      }
    });
  };
  useEffect(() => {
    // queryAllL3DeptList(); 用下面的接口替换
    getUserRegionList();
  }, []);
  // const queryAllL3DeptList = () => {
  //   getAllL3DeptList().then((res: any) => {
  //     if (res.code === 200) {
  //       setDeptList(res.data);
  //     } else {
  //       setDeptList([]);
  //     }
  //   });
  // };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
    setSelectRowKey([]);
  };
  // 编辑
  const handleEdit = (id?: string) => {
    getCarrierById({ id: id || selectRowKey[0] }).then((res: any) => {
      if (res.code === 200) {
        const { registrationTime, contractStatus, contractStartTime, contractEndTime } = res.data;
        const newData = {
          ...res.data,
          registrationTime: getMomentDate(registrationTime),
          contractTime: [getMomentDate(contractStartTime), getMomentDate(contractEndTime)],
          contractStatus: contractStatus === '0' ? true : false,
        };
        setEditItem(newData);
        setAddFormVisible(true);
      } else {
        message.error(res.msg || '获取承运商信息失败');
        setEditItem({});
      }
    });
  };
  // 点击上传
  const handleUpload = (id: string) => {
    handleEdit(id);
    // setUploadType(name)
    // getCarrierById({ id: id }).then((res: any) => {
    //   if (res.code === 200) {
    //     const { registrationTime, contractStatus, contractStartTime, contractEndTime } = res.data
    //     const newData = {
    //       ...res.data,
    //       registrationTime: getMomentDate(registrationTime),
    //       contractTime: contractStartTime ? [getMomentDate(contractStartTime), getMomentDate(contractEndTime)] : [],
    //       contractStatus: contractStatus === '0' ? true : false
    //     }
    //     setEditItem(newData)
    //     setUploadModalVisible(true)
    //   } else {
    //     setEditItem({})
    //   }
    // })
  };
  /**
   * @description:
   * @param {any} values 编辑保存对象
   * @param {string} type  编辑：'edit'，仅上传文件：'upload'
   * @return {*}
   * @author: zsf
   */
  const handleEditConfirm = (values: any, type: string, callback?: (val: boolean) => void) => {
    const { contractTime, registrationTime, contractStatus, ...restValues } = values;
    const { id } = editItem;
    const params = {
      ...restValues,
      id,
      registrationTime: registrationTime ? moment(registrationTime).format('YYYY-MM-DD') : '',
      contractStartTime: contractTime?.length ? moment(contractTime[0]).format('YYYY-MM-DD') : '',
      contractEndTime: contractTime?.length ? moment(contractTime[1]).format('YYYY-MM-DD') : '',
      contractStatus: contractStatus ? '0' : '1',
    };
    updateCarrier({ ...params }).then((res: any) => {
      if (res.code === 200) {
        refreshData();
        if (type === 'edit') {
          message.success('编辑成功！');
          setAddFormVisible(false);
          setEditItem({});
          callback?.(false);
        } else {
          message.success('上传成功！');
          setUploadModalVisible(false);
        }
      } else {
        callback?.(false);
        message.error(res.msg || '操作失败');
      }
    });
  };
  // 确定上传
  const confirmUpload = () => {
    handleEditConfirm(editItem, 'upload');
    setUploadModalVisible(false);
  };
  // 删除
  const handleDelete = () => {
    deleteCarrier(selectRowKey).then((res: any) => {
      if (res.code === 200) {
        message.success('删除成功');
        refreshData();
      } else {
        message.error('删除失败');
      }
    });
  };
  // 删除
  const showDeleteConfirm = () => {
    const relDriverIdArr = selectRowItem.filter((it: any) => it.relDriverId);
    const relRegionalNamesArr = selectRowItem.filter((it: any) => it.relRegionalNames);

    if (relDriverIdArr.length || relRegionalNamesArr.length) {
      const name =
        selectRowItem.length === 1
          ? `【${selectRowItem[0].carrierName}】`
          : `这【${selectRowItem.length}】家公司`;
      confirm({
        title: '确认删除？',
        icon: <ExclamationCircleOutlined />,
        content: `当前承运商存在已经关联的司机或大区数据，删除后会自动解除绑定关系，是否删除${name}，请确认`,
        onOk() {
          handleDelete();
        },
        onCancel() {
          console.log('Cancel');
        },
      });
    } else {
      confirm({
        title: '确认删除？',
        icon: <ExclamationCircleOutlined />,
        content: `确定删除这${selectRowItem.length}家公司吗？`,
        onOk() {
          handleDelete();
        },
        onCancel() {
          console.log('Cancel');
        },
      });
    }
  };
  // 关联大区
  const showRelation = () => {
    setRelationVisible(true);
  };
  // 预览文件
  const previewFile = (e: any, fileId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setExportLoading(true);
    getFilePath(fileId).then((res: any) => {
      if (res.code === 200) {
        const fileName = res.data.fileName;
        exportFile('/logistics/fileUploadBase/download', { id: fileId }, fileName);
        setExportLoading(false);
      } else {
        message.error(res.msg || '获取文件信息失败');
        setExportLoading(false);
      }
    });
  };
  // 上传后返回的对象
  const handleUploadChange = (val: any) => {
    setEditItem({
      ...editItem,
      [uploadType]: val,
    });
  };
  // 查看关联司机弹窗列表
  const isShowDriverTable = (row: any) => {
    if (!row.relRegionalNames) {
      message.warning('当前承运商需完成大区关联再绑定司机！');
      return;
    }
    setEditItem(row);
    setDriverVisible(true);
  };
  // 管理员新增承运商后 自动弹出关联大区弹窗
  const handleAddRelate = (id: React.Key) => {
    setSelectRowKey([id]);
    setRelationVisible(true);
  };
  // 配置操作员
  const setOperater = (row: any) => {
    setEditItem(row);
    setOperaterVisible(true);
  };
  // 是否开启审核
  const handleChangeAudit = (row: any, checked: boolean) => {
    const { id, dispatcherAudit } = row;
    confirm({
      title: dispatcherAudit == 1 ? '确定关闭吗？' : '确定开启吗？',
      icon: <ExclamationCircleOutlined />,
      onOk() {
        updateCarrierDispatcherAudit({ id, dispatcherAudit: checked ? 1 : 0 }).then((res: any) => {
          if (res.code === 200) {
            message.success('操作成功');
            refreshData();
          } else {
            message.error(res.msg);
          }
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  const addFormProps = {
    addFormVisible,
    editItem,
    deptList,
    currentDeptList,
    setEditItem,
    setAddFormVisible,
    refreshData,
    handleEditConfirm,
    handleAddRelate,
    isAdmin,
  };
  const uploadModalProps = {
    uploadModalVisible,
    setUploadModalVisible,
    value: editItem[uploadType],
    onChange: handleUploadChange,
    onConfirmUpload: confirmUpload,
  };
  // 关联驾驶员
  const associatedDriverProps = {
    driverVisible,
    editItem,
    setDriverVisible,
    setEditItem,
  };
  // 关联大区弹窗
  const relationProps = {
    relationVisible,
    selectRowKey,
    deptList,
    currentDeptList,
    setRelationVisible,
    refreshData,
  };
  const addProps = {
    addCarrierVisible,
    deptList,
    currentDeptList,
    refreshData,
    setAddCarrierVisible,
    isAdmin,
  };
  const operateModalProps = {
    operaterVisible,
    setOperaterVisible,
    editItem,
  };
  return (
    <>
      {addCarrierVisible ? <AddCarrierModal {...addProps} /> : ''}
      {operaterVisible ? <OperateModal {...operateModalProps} /> : ''}
      {addFormVisible ? <AddForm {...addFormProps} /> : ''}

      {driverVisible ? <AssociatedDriver {...associatedDriverProps} /> : ''}

      {relationVisible ? <RelationRegionModal {...relationProps} /> : ''}

      {uploadModalVisible ? <UploadFileModal {...uploadModalProps} /> : ''}
      <LoadingG show={exportLoading} tip="文件下载中，请稍后" />
      <ProList
        actionRef={ref}
        className={styles.listWarp}
        tableAlertRender={false}
        toolBarRender={() => {
          return [
            <Button
              key="1"
              type="primary"
              onClick={() => {
                setAddCarrierVisible(true);
                // window.open('javascript:window.name;','<script>location.replace("'+OAurl+'")<\/script>');
              }}
            >
              新建
            </Button>,

            <Button
              key="2"
              disabled={!selectRowKey.length}
              onClick={() => {
                if (selectRowKey.length > 1) {
                  message.warning('只能选择一个承运商');
                  return;
                }
                handleEdit();
              }}
            >
              查看编辑
            </Button>,
            // <Button
            //   key="3"
            //   style={{ display: isAdmin ? 'block' : 'none' }}
            //   disabled={!selectRowKey.length}
            //   danger
            //   onClick={showDeleteConfirm}
            // >
            //   删除
            // </Button>,
            <Button
              key="4"
              style={{ display: isAdmin ? 'block' : 'none' }}
              disabled={!selectRowKey.length}
              onClick={showRelation}
            >
              关联大区
            </Button>,
          ];
        }}
        rowKey="id"
        request={async (params = {}) => {
          const {
            current,
            pageSize,
            date,
            carrierName,
            contractStatus,
            regionalIds,
            address,
            carrierType,
            ...rest
          } = params;
          const newParams = {
            ...rest,
            pageNum: current,
            pageSize: pageSize,
            carrierType,
            carrierName,
            regionalIds,
            address,
            startTime: date ? date[0] : '',
            endTime: date ? date[1] : '',
            contractStatus: contractStatus === 'all' ? '' : contractStatus,
          };
          // 点击查询时 去掉勾选数据
          setSelectRowKey([]);
          setSelectRowItem([]);
          return getCarrierList(newParams);
        }}
        search={{ defaultCollapsed: false, labelWidth: 120 }}
        pagination={{ ...PAGE_PROPS }}
        rowSelection={{
          ...rowSelection,
          type: 'checkbox',
          selectedRowKeys: selectRowKey,
          hideSelectAll: true,
        }}
        onRow={(record: any) => {
          // 点击行
          return {
            onClick: () => {
              if (record.contractStatus !== '2') {
                if (needCheckRole && record.carrierType === '0') {
                  message.warning('当前用户角色无法操作自营数据');
                  return;
                }
                // 审核中的数据不算
                if (selectRowKey.includes(record.id)) {
                  const newKeyArr = selectRowKey.filter((it: any) => it !== record.id);
                  const newRowArr = selectRowItem.filter((it: any) => it.id !== record.id);
                  setSelectRowKey(newKeyArr);
                  setSelectRowItem(newRowArr);
                  return;
                }
                setSelectRowKey([...selectRowKey, record.id]);
                setSelectRowItem([...selectRowItem, record]);
              } else {
                message.warning('无法操作审核中的数据');
              }
            },
          };
        }}
        metas={{
          avatar: {
            dataIndex: 'avatar',
            search: false,
            render: (_, row) => {
              return (
                <img
                  src={row.avatar ? row.avatar : `${IMAGE_PATH}/car.webp`}
                  style={{ width: 150, height: 100 }}
                />
              );
            },
          },

          title: {
            title: '公司名称',
            dataIndex: 'carrierName',
            render: (_, row) => {
              const { carrierName, legalPerson, registrationTime, registrationMoney } = row;
              return (
                <div className={styles.listTitleWarp}>
                  <Space size="large" className={styles.leftContent}>
                    <span>公司名称【{carrierName || '-'}】</span>
                    <span>法人代表【{legalPerson || '-'}】</span>
                    <span>注册时间【{registrationTime || '-'}】</span>
                    <span>注册资金【{registrationMoney || '-'}】</span>
                    <span
                      style={{
                        fontSize: 16,
                        color: row.carrierType == '0' ? '#1890ff' : '#ffc53d',
                      }}
                    >
                      {carrierAttribution[row.carrierType]}
                    </span>
                  </Space>
                  <div className={styles.rightContent}>
                    {row.contractStatus ? (
                      <Badge
                        status={
                          row.contractStatus === '0'
                            ? 'processing'
                            : row.contractStatus === '1'
                            ? 'error'
                            : row.contractStatus === '2'
                            ? 'warning'
                            : ''
                        }
                      />
                    ) : (
                      ''
                    )}
                    <span>
                      {row.contractStatus
                        ? row.contractStatus === '0'
                          ? '进行中'
                          : row.contractStatus === '1'
                          ? '终止合作'
                          : row.contractStatus === '2'
                          ? '审核中'
                          : ''
                        : ''}
                    </span>
                  </div>
                </div>
              );
            },
          },
          description: {
            dataIndex: 'address',
            search: false,
            render: (_, row) => {
              const {
                contractStartTime,
                contractEndTime,
                address,
                phone,
                qualification,
                businessLicenseFileId,
                transportPermitFileId,
                createTime,
                relRegionalNames,
                carrierSapCode,
              } = row;
              return (
                <div className={styles.flexBox}>
                  <div className={styles.flexLeft}>
                    <div>
                      <Space size="large">
                        <span>公司地址【{address || '-'}】</span>
                        {phone ? (
                          <span>联系方式【{phone}】</span>
                        ) : (
                          <span>
                            联系方式
                            <span
                              className={styles.no_uploadText}
                              onClick={() => {
                                handleUpload(row.id);
                              }}
                            >
                              【请完善联系方式】
                            </span>
                          </span>
                        )}

                        <span>公司资质【{qualification || '-'}】</span>
                        <span>sap编码【{carrierSapCode || '-'}】</span>
                      </Space>
                    </div>
                    <div>
                      <Space size="large">
                        {businessLicenseFileId ? (
                          <span>
                            营业执照【
                            <span
                              className={styles.uploadedText}
                              onClick={(e) => {
                                previewFile(e, row.businessLicenseFileId);
                              }}
                            >
                              已上传（点击查看）
                            </span>
                            】
                          </span>
                        ) : (
                          <span>
                            营业执照【
                            <span
                              className={styles.no_uploadText}
                              onClick={() => {
                                handleUpload(row.id);
                              }}
                            >
                              未上传（点击上传）
                            </span>
                            】
                          </span>
                        )}
                        {transportPermitFileId ? (
                          <span>
                            道路运输许可证【
                            <span
                              className={styles.uploadedText}
                              onClick={(e) => {
                                previewFile(e, row.transportPermitFileId);
                              }}
                            >
                              已上传（点击查看）
                            </span>
                            】
                          </span>
                        ) : (
                          <span>
                            道路运输许可证【
                            <span
                              className={styles.no_uploadText}
                              onClick={() => {
                                handleUpload(row.id);
                              }}
                            >
                              未上传（点击上传）
                            </span>
                            】
                          </span>
                        )}
                      </Space>
                    </div>
                    <div>
                      <Space size="large">
                        <span>
                          合同有效期【{contractStartTime || '-'}~~{contractEndTime || '-'}】
                        </span>
                        <span>创建时间【{createTime}】</span>
                        {relRegionalNames ? <span>关联大区【{relRegionalNames}】</span> : ''}
                      </Space>
                    </div>
                  </div>
                  <Space>
                    {/* 关闭则必须承运商在邦运通进行初审 */}

                    <Tooltip
                      title={
                        row.dispatcherAudit == 1
                          ? '关闭则必须承运商在邦运通进行初审'
                          : '开启则允许在物流系统进行承运商初审'
                      }
                    >
                      <Switch
                        checked={row.dispatcherAudit == 1 ? true : false}
                        onChange={(checked) => {
                          handleChangeAudit(row, checked);
                        }}
                      />
                    </Tooltip>

                    <Button
                      type="primary"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOperater(row);
                      }}
                      style={{
                        background: row.operatorFlag ? '#4CCB6A' : '#2586FF',
                        borderColor: row.operatorFlag ? '#4CCB6A' : '#2586FF',
                      }}
                    >
                      {row.operatorFlag ? '查看操作员' : '配置操作员'}
                    </Button>
                    <Button
                      type="primary"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        isShowDriverTable(row);
                      }}
                    >
                      关联司机
                    </Button>
                  </Space>
                </div>
              );
            },
          },
          contractStatus: {
            // 自己扩展的字段，主要用于筛选，不在列表中显示
            title: '合作状态',
            valueType: 'select',
            valueEnum: {
              all: { text: '全部' },
              '0': {
                text: '进行中',
              },
              '1': {
                text: '终止合作',
              },
              '2': {
                text: '审核中',
              },
            },
          },
          regionalIds: {
            title: '大区',
            valueType: 'select',
            valueEnum: getDeptsList(currentDeptList),
            fieldProps: {
              showSearch: true,
              dropdownMatchSelectWidth: false,
              autoClearSearchValue: true,
              allowClear: false,
            },
            initialValue: currentDeptList.length === 1 ? currentDeptList[0].deptId.toString() : '',
          },
          // address: {
          //   title: '公司地址',
          //   search: true,
          // },

          date: {
            title: '创建时间',
            valueType: 'dateRange',
          },
          carrierType: {
            title: '承运商属性',
            valueType: 'select',
            valueEnum: carrierAttribution,
          },
          operatorInfo: {
            title: '操作员',
            search: true,
            fieldProps: {
              placeholder: '请输入配置的操作姓名或手机号模糊查询',
            },
          },
          hasConfiguredOperator: {
            title: '是否配置操作员',
            search: true,
            valueType: 'radio',
            initialValue: '0',
            valueEnum: {
              // 0:全部 1:是 2:否
              0: { text: '全部' },
              1: { text: '是' },
              2: { text: '否' },
            },
          },
        }}
      />
    </>
  );
}
