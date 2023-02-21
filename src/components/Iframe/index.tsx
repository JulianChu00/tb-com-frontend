import React, { useEffect, useState } from 'react';

interface iframeProps {
  src: string;
  extraHeight: number;
}
export default function Index(props: iframeProps) {
  const [height, setHeight] = useState(''); //导出loading
  useEffect(() => {
    setHeight(document.documentElement.clientHeight - (props.extraHeight || 0) - 94.5 + 'px');
  }, []);
  return (
    <div style={{ height: height }}>
      <iframe
        src={props.src}
        frameBorder="0"
        style={{ width: '100%', height: '100%' }}
        scrolling="auto"
      />
    </div>
  );
}
