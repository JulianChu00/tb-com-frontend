/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-10 08:27:37
 * @LastEditTime: 2024-01-10 15:42:17
 */
import React from 'react';
import { Image } from 'antd';
interface imageProps {
  imgVisible: boolean;
  imgIds: Array<[number]>[];
  setImgVisible: (val: boolean) => void;
}
const ImagePreview: React.FC<imageProps> = (props) => {
  const { imgVisible, setImgVisible, imgIds } = props;
  const envHost = sessionStorage.getItem('host');

  return (
    <div style={{ display: 'none' }}>
      <Image.PreviewGroup
        preview={{
          visible: imgVisible,
          current: 0,
          forceRender: true,
          onVisibleChange: (vis) => setImgVisible(vis),
        }}
      >
        {imgIds?.map((val, idx) => {
          return <Image key={idx} src={`${envHost}logistics/fileUploadBase/preview?id=${val}`} />;
        })}
      </Image.PreviewGroup>
    </div>
  );
};
export default ImagePreview;
