/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-19 15:48:03
 * @LastEditTime: 2023-04-27 10:23:51
 */
import React, { useEffect, useState } from 'react';
import Iframe from '@/components/Iframe/index';
import { getOwnRoleRegionList } from '@/services/Common';
import { iframeSrcObj } from '@/utils/iframeUrl';
import { useModel } from 'umi';

export default function Index() {
  const [src, setSrc] = useState('');
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;
  const depts = initialState?.currentUser?.depts || [];

  const deptsData = depts.filter((it: any) => it.email == '3');

  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        const data = res.data.filter((it: any) => it.email == '3');
        const deptArr = data.map((it: any) => it.deptId) || [];

        const deptId = deptArr.toString();
        // 具有多个大区权限的 默认看见图表
        const iframeObj = deptsData.length >1 ? iframeSrcObj.feedChart : iframeSrcObj.feedTable;
        let src = `${iframeObj}&fine_username=${currentUser?.userName}&dept_id=${deptId}`;
        if(deptsData.length ==1){
          src = `${iframeObj}&fine_username=${currentUser?.userName}&dept_id=${deptId}&hidden_button=1`;
        }
        setSrc(src);
      }
    });
  };
  useEffect(() => {
    getUserRegionList();
  }, []);

  return <Iframe src={src} />;
}
