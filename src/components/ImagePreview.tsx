/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-10 08:27:37
 * @LastEditTime: 2024-08-19 18:30:46
 */
import React from 'react';
import { Image } from 'antd';
interface imageProps {
  imgVisible: boolean;
  previewUrl: string;
  imgIds: Array<[number]>[];
  setImgVisible: (val: boolean) => void;
}
const ImagePreview: React.FC<imageProps> = (props) => {
  const { imgVisible, setImgVisible, imgIds, previewUrl } = props;
  const envHost = sessionStorage.getItem('host');

  return (
    <div style={{ display: 'none', zIndex: 9999999 }}>
      <Image.PreviewGroup
        preview={{
          visible: imgVisible,
          current: 0,
          forceRender: true,
          onVisibleChange: (vis) => setImgVisible(vis),
        }}
      >
        {imgIds?.map((val, idx) => {
          const src = previewUrl
            ? `${previewUrl}?id=${val}`
            : `${envHost}logistics/fileUploadBase/preview?id=${val}`;
          return <Image key={idx} src={src} />;
        })}
      </Image.PreviewGroup>
    </div>
  );
};
export default ImagePreview;
