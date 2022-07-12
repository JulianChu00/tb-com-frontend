/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-05-20 15:11:13
 * @LastEditTime: 2022-06-23 14:03:30
 */
import { Button, Result } from 'antd';
import React from 'react';

const AuthorizedPage: React.FC = () => (
  <Result
  status="403"
  title="403"
  subTitle="Sorry, you are not authorized to access this page."
  extra={<p>请联系管理员添加权限</p>}
  />
);

export default AuthorizedPage;
