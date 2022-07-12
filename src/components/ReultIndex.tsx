/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-05-25 14:05:40
 * @LastEditTime: 2022-05-25 14:26:10
 */
import { Button, Result } from 'antd';
import {FileExclamationOutlined } from '@ant-design/icons'
const ReultIndex = () => (
  <Result
    title={<span style={{color:'#b0b0b0'}}>暂无数据</span>}
    icon={<FileExclamationOutlined style={{color:'#b0b0b0'}}/>}
  />
);

export default ReultIndex;