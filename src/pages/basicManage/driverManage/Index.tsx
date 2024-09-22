import React, { useState, useRef, useEffect } from 'react';
import {
  Button,
  Space,
  Modal,
  Select,
  message,
  Checkbox,
  Tag,
  Form,
  Input,
  Col,
  Row,
  Popconfirm,
  Tooltip,
  Spin,
  notification,
} from 'antd';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import type { CheckboxValueType } from 'antd/es/checkbox/Group';
import { ActionType, GridContent, ProList } from '@ant-design/pro-components';
import { busiTypeColor, IMAGE_PATH, PAGE_PROPS } from '@/utils/common';
import { getModelFile } from '@/services/Logistics';
import ModalForm from './Form';
import UploadFile from './UploadFile';
import styles from './driverManageStyle.less';

import { downloadUrl, exportData, getCurrentDate, isWeakRole } from '@/utils/utils';
import {
  delDriverList,
  examineDriver,
  getCompany,
  getDictData,
  getDriverList,
  resetPassword,
  cancelDriverList,
} from '@/services/Basic';
import { useModel } from 'umi';
import { ExclamationCircleOutlined, PhoneFilled } from '@ant-design/icons';
import moment from 'moment';
const { confirm } = Modal;
const tagColor = {
  已审核: '#87d068',
  已驳回: 'red',
  审核中: 'orange',
  未合作: 'default',
};
const isCancel = (rows: any) => {
  if (!rows.length) return true;
  const res = rows.filter((it) => it.approvalStatus !== '未合作');
  return res && res.length > 0 ? true : false;
};
export default function Index() {
  const ref = useRef<ActionType>();

  const [driverList, setDriverList] = useState([]); //司机列表
  const [selectRowKey, setSelectRowKey] = useState([]); //选中数据
  const [selectRowItem, setSelectRowItem] = useState([]); //选中项
  const [queryParams, setQueryParams] = useState({}); //查询参数
  const [indeterminate, setIndeterminate] = useState(false);
  const [checkAll, setCheckAll] = useState(false);
  const [type, setType] = useState(''); // 操作类型 add新增 update编辑

  const [companyName, setCompanyName] = useState(''); // 所属公司名称
  const [useLoading, setUseLoading] = useState(false); // 列表loading
  const [loading, setLoading] = useState(false); // 内容区loading
  const [downLoading, setDownLoading] = useState(false); //下载模板loading
  const [modalVisit, setModalVisit] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [editItem, setEditItem] = useState({}); //编辑
  const [imgPath, setImgPath] = useState(''); //图片预览地址
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [uploadFile, setUploadFile] = useState(null);

  const { initialState } = useModel('@@initialState');
  const { currentUser } = initialState;
  const currentUserRole = currentUser.roles || [];
  const needCheckRole = isWeakRole(currentUserRole); // 需要做判断的角色(物流调度角色、大区物流经理且承运商是第三方时方可操作)
  // 账户类型列表
  const drivertypesSource = currentUser?.drivertypes || [];
  const drivertypes = drivertypesSource.map((item) => {
    return {
      ...item,
      label: item.dictLabel,
      value: item.dictValue,
    };
  });
  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
      if (queryParams.approvalStatus == '已删除') return;
      setSelectRowKey(selectedRowKeys);
      setSelectRowItem(selectedRows);
      setIndeterminate(!!selectedRowKeys.length && selectedRowKeys.length < driverList.length);
      setCheckAll(selectedRowKeys.length === driverList.length);
    },
    selectedRowKeys: selectRowKey,
  };

  const queryModelFile = () => {
    getModelFile({ configKey: 'sys.app.url' }).then((res: any) => {
      if (res.code === 200) {
        setImgPath(res.msg);
      }
    });
  };

  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  // 导出
  const downLoadData = () => {
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    setExportLoading(true);
    exportData(
      '/logistics/driver/batchExport',
      { ...queryParams },
      setExportLoading,
      `司机管理数据-${getCurrentDate('MMDD')}.xlsx`,
    );
  };
  // 下载模板
  const downloadModelFile = () => {
    setDownLoading(true);
    getModelFile({ configKey: 'sys.driver.excel' })
      .then((res: any) => {
        setDownLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        downloadUrl(res.msg, '');
      })
      .catch((err) => {
        setDownLoading(false);
        message.error(err);
      });
  };

  // 全选
  const onCheckAllChange = (e: CheckboxChangeEvent) => {
    setSelectRowKey(e.target.checked ? driverList.map((val) => val.driverId) : []);
    setSelectRowItem(e.target.checked ? driverList : []);
    setIndeterminate(false);
    setCheckAll(e.target.checked);
  };

  // 取消合作
  const handleCancel = () => {
    confirm({
      title: '确认取消合作?',
      icon: <ExclamationCircleOutlined />,
      content: (
        <>
          <span>
            是否取消合作【{selectRowItem?.map((item: any) => item.name).toString() || ''}
            】，请确认！
          </span>
        </>
      ),
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      centered: true,
      onOk() {
        cancelDriverList(selectRowItem).then((res: any) => {
          if (res.code === 200) {
            message.success('取消成功');
            setSelectRowItem([]);
            setSelectRowKey([]);
            setCheckAll(false);
            setIndeterminate(false);
            refreshData();
          } else {
            message.error(res.msg || '取消失败');
          }
        });
      },
    });
  };
  // 新增司机
  const addDriver = () => {
    const filtArr = drivertypes.filter((e: any) => e.value !== '14');
    setEditItem({
      userType: filtArr.length == 1 ? filtArr[0].value : null,
      userTypeValue: filtArr.length == 1 ? filtArr[0].label : null,
    });
    setType('add');
    setModalVisit(true);
  };
  // 修改司机
  const editDriver = (row: any) => {
    setEditItem(row);
    setType('update');
    setModalVisit(true);
  };
  // 重置密码
  const resetPsw = (row: any) => {
    setLoading(true);
    resetPassword(row)
      .then((res: any) => {
        setLoading(false);
        if (res.code == 200) {
          message.success({
            content: (
              <>
                <div>密码重置成功！</div>
                <div>新密码：{res.data}</div>
              </>
            ),
          });
        } else {
          // const model = Modal.error({
          //   title: res.msg,
          //   centered: true,
          //   mask: false,
          //   wrapClassName: 'my-message',
          // });
          // setTimeout(() => {
          //   model.destroy();
          // }, 5000);
          message.error({
            content: res.msg,
            style: {
              top: '50%',
              position: 'fixed',
              left: 0,
              right: 0,
            },
          });
        }
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  };
  // 审核司机
  const approveDriver = () => {
    setLoading(true);
    examineDriver(selectRowItem)
      .then((res: any) => {
        setLoading(false);
        if (res.code == 200) {
          message.success('审核成功');
          setSelectRowItem([]);
          setSelectRowKey([]);
          setCheckAll(false);
          setIndeterminate(false);
          refreshData();
        } else {
          message.error(res.msg);
        }
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  };
  // 删除司机
  const delDriver = () => {
    setLoading(true);
    delDriverList(selectRowItem)
      .then((res: any) => {
        setLoading(false);
        if (res.code == 200) {
          message.success('删除成功');
          setSelectRowItem([]);
          setSelectRowKey([]);
          setCheckAll(false);
          setIndeterminate(false);
          refreshData();
        } else {
          message.error(res.msg);
        }
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  };
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  const showDeleteConfirm = () => {
    confirm({
      title: '确认删除?',
      icon: <ExclamationCircleOutlined />,
      content: (
        <>
          <span>
            是否删除【{selectRowItem?.map((item: any) => item.name).toString() || ''}】，请确认！
          </span>
        </>
      ),
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      centered: true,
      onOk() {
        delDriver();
      },
    });
  };
  const showApprovalConfirm = () => {
    confirm({
      title: '确认审核?',
      icon: <ExclamationCircleOutlined />,
      content: (
        <>
          <span>
            是否审核【{selectRowItem?.map((item) => item.name).toString() || ''}】，请确认！
          </span>
        </>
      ),
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      centered: true,
      onOk() {
        approveDriver();
      },
    });
  };
  const showResetConfirm = (row: any) => {
    confirm({
      title: '密码重置',
      icon: <ExclamationCircleOutlined />,
      content: (
        <>
          <div>请确认是否重置用户【{row.name}】的密码，系统随机生成？</div>
          <div>重置成功会告知新密码，请记录，系统同时发送短信告知司机！</div>
        </>
      ),
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      centered: true,
      onOk() {
        resetPsw(row);
      },
    });
  };
  useEffect(() => {
    queryModelFile();
  }, []);
  const addFormProps = {
    modalVisit,
    setModalVisit,
    refreshData,
    editItem,
    pictureData: editItem?.pictureInfo,
    drivertypes,
    type,
    imgPath,
  };
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onConfirmUpload,
    accept: '.xls, .xlsx',
  };

  return (
    <GridContent>
      <Spin spinning={loading} tip="加载中">
        {uploadModalVisible ? <UploadFile {...uploadProps} /> : ''}
        <ProList
          actionRef={ref}
          className={styles.driverWarp}
          loading={useLoading}
          tableAlertRender={false}
          rowKey="driverId"
          postData={(item) => {
            setUseLoading(false);
            return item;
          }}
          search={{
            defaultCollapsed: false,
          }}
          request={async (params) => {
            setUseLoading(true);
            if (params.relations == '0') delete params.relations;
            if (params.companyId == '0') delete params.companyId;
            params.pageNum = params.current ? params.current : 0;
            if (params.companyId) params.company = companyName;
            if (params.businessTypeList && params.businessTypeList.length)
              params.businessTypeList = params.businessTypeList.toString();
            if (params.joinTime) {
              params.timeStart = params.joinTime[0];
              params.timeEnd = params.joinTime[1];
            }
            delete params.joinTime;
            delete params.current;
            setQueryParams(params);
            try {
              const res = await getDriverList(params);
              setDriverList(res.data);
              return res;
            } catch (error) {
              message.error('查询失败');
              return [];
            }
          }}
          pagination={{ ...PAGE_PROPS }}
          rowSelection={{
            ...rowSelection,
            selectedRowKeys: selectRowKey,
            hideSelectAll: false,
            alwaysShowAlert: true,
          }}
          metas={{
            avatar: {
              search: false,
              render: (_, row) => {
                return (
                  <img
                    src={
                      row.pictureInfo
                        ? `${imgPath}logistics/fileUploadBase/preview?id=${row.pictureInfo?.id}`
                        : `${IMAGE_PATH}/avatar.jpg`
                    }
                    style={{ height: 100, width: 100, borderRadius: '50%' }}
                  />
                );
              },
            },
            title: {
              title: '所属承运商',
              dataIndex: 'companyId',
              valueType: 'select',
              request: async () => {
                const data: any = await getCompany();
                return [{ label: '全部', value: '0' }].concat(data);
              },
              fieldProps: {
                showSearch: true,
                onChange(val, option: any) {
                  setCompanyName(option?.label);
                },
              },
              initialValue: '0',
              search: true,
              render: (_, row) => {
                const {
                  name,
                  company,
                  relations,
                  phone,
                  approvalStatus,
                  regionalList,

                  carList,
                  businessTypeList,
                } = row;
                return (
                  <Space size={20} className={styles.title}>
                    <div className={styles.tag}>
                      {businessTypeList.map((val: string) => {
                        return (
                          <Tag key={val} color={busiTypeColor[val]}>
                            {val}
                          </Tag>
                        );
                      })}
                    </div>
                    <span>姓名【{name || '--'}】</span>
                    <span>|</span>
                    {/* <span>
                      所属承运商【
                      <Tooltip
                        title={regionalList && regionalList.length ? regionalList.toString() : '--'}
                      >
                        <a style={{ textDecoration: 'underline' }}>{company || '--'}</a>
                      </Tooltip>
                      】
                    </span> */}
                    <span>
                      关联车辆【
                      <Tooltip
                        title={regionalList && regionalList.length ? regionalList.toString() : '--'}
                      >
                        <a style={{ textDecoration: 'underline' }}>
                          {Array.isArray(carList)
                            ? carList.map((it) => it.plateNumber).join(',')
                            : '--'}
                        </a>
                      </Tooltip>
                      】
                    </span>
                    <span>|</span>
                    <span>隶属关系【{relations || '--'}】</span>
                    <span>|</span>
                    <span>
                      所属公司【
                      {Array.isArray(carList)
                        ? carList.map((it) => it.carrierName).join(',')
                        : '--'}
                      】
                    </span>
                    <span>|</span>
                    <span>
                      管理公司【
                      {Array.isArray(carList)
                        ? carList.map((it) => it.manageCompanyDesc).join(',')
                        : '--'}
                      】
                    </span>
                    <span>|</span>
                    <a>
                      <PhoneFilled />
                      &nbsp;
                      {phone || '--'}
                    </a>
                    {/* <Tag
                      color={
                        approvalStatus == '已审核'
                          ? '#87d068'
                          : approvalStatus == '已删除'
                          ? 'red'
                          : 'orange'
                      }
                    >
                      {approvalStatus || '待审核'}
                    </Tag> */}
                  </Space>
                );
              },
            },
            description: {
              search: false,
              render: (_, row) => {
                const {
                  birth,
                  place,
                  driverTime,
                  idCard,
                  createTime,
                  approvalStatus,
                  operatorName,
                } = row;
                return (
                  <div className={styles.lineInfo}>
                    <Space size={10}>
                      <span>出生日期【{birth || '--'}】</span>
                      <span>|</span>
                      <span>籍贯【{place || '--'}】</span>
                      <span>|</span>
                      <span>驾龄【{driverTime || '--'}】</span>
                      <span>|</span>
                      <span>身份证号【{idCard || '--'}】</span>
                      <span>|</span>
                      <span>加入日期【{moment(createTime).format('YYYY-MM-DD') || '--'}】</span>
                    </Space>
                    <div></div>
                    <Space>
                      <Tag color={tagColor[approvalStatus]}>{approvalStatus}</Tag>
                      {['审核中', '待审核'].includes(approvalStatus) ? (
                        <span>审核人：【{operatorName || '--'}】</span>
                      ) : (
                        ''
                      )}
                    </Space>
                  </div>
                );
              },
            },

            actions: {
              render: (text, row) => [
                <div key={row.id + 'edit'} className={styles.action}>
                  <Button
                    key={row.id + 'edit'}
                    size="small"
                    type="primary"
                    onClick={() => {
                      editDriver(row);
                    }}
                    disabled={
                      row.approvalStatus === '审核中' || (needCheckRole && row.carrierType === '0')
                    }
                  >
                    查看编辑
                  </Button>
                  <Button
                    key={row.id + 'reset'}
                    style={{ marginTop: '10px' }}
                    type="primary"
                    size="small"
                    disabled={row.approvalStatus == '已删除'}
                    onClick={() => {
                      showResetConfirm(row);
                    }}
                  >
                    重置密码
                  </Button>
                </div>,
              ],
              search: false,
              cardActionProps: 'extra',
            },
            name: {
              title: '司机姓名',
              width: 150,
              ellipsis: true,
            },
            phone: {
              title: '司机手机号',
              width: 150,
              ellipsis: true,
              valueType: 'text',
            },
            relations: {
              title: '隶属关系',
              valueType: 'select',
              request: async () => {
                const data: any = await getDictData({ dictType: 'driver_relations' });
                return [{ label: '全部', value: '0' }].concat(data);
              },
              initialValue: '0',
              ellipsis: true,
              width: 150,
            },
            businessTypeList: {
              title: '业务类型',
              valueType: 'select',
              fieldProps: {
                mode: 'multiple',
              },
              request: async () => getDictData({ dictType: 'business_type' }),
              width: 150,
              ellipsis: true,
            },
            approvalStatus: {
              title: '状态',
              valueType: 'select',
              // request: async () => getDictData({ dictType: 'approval_status' }),
              width: 150,
              ellipsis: true,
              valueEnum: {
                未合作: '未合作',
                审核中: '审核中',
                已审核: '已审核',
                已驳回: '已驳回',
              },
            },
            joinTime: {
              title: '加入时间',
              ellipsis: true,
              width: 150,
              valueType: 'dateRange',
            },
          }}
          // headerTitle={
          //   <Space size={10}>
          //     {currentUser.iswladmin ? (
          //       <>
          //         <Checkbox
          //           indeterminate={indeterminate}
          //           onChange={onCheckAllChange}
          //           checked={checkAll}
          //           disabled={queryParams.approvalStatus == '已删除'}
          //         >
          //           全选
          //         </Checkbox>

          //         <Button
          //           disabled={!selectRowItem || !selectRowItem.length}
          //           onClick={showApprovalConfirm}
          //         >
          //           审核
          //         </Button>
          //         <Button
          //           disabled={!selectRowItem || !selectRowItem.length}
          //           onClick={showDeleteConfirm}
          //         >
          //           删除
          //         </Button>
          //       </>
          //     ) : (
          //       <></>
          //     )}
          //   </Space>
          // }
          toolbar={{
            actions: [
              <Button type="primary" key="add" onClick={addDriver}>
                新增
              </Button>,
              <Button key="cancel" onClick={handleCancel} disabled={isCancel(selectRowItem)}>
                取消合作
              </Button>,
              <Button key="export" loading={exportLoading} onClick={downLoadData}>
                导出
              </Button>,
              <Button
                key="import"
                onClick={() => {
                  setUploadModalVisible(true);
                }}
              >
                导入
              </Button>,
              <Button key="download" loading={downLoading} onClick={downloadModelFile}>
                下载模板
              </Button>,
            ],
          }}
        />
      </Spin>
      {/* 新增，查看，编辑弹窗 */}
      {modalVisit ? <ModalForm {...addFormProps} /> : null}
      {/* 删除司机弹窗 */}
    </GridContent>
  );
}
