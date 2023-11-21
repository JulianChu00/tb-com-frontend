import React, { useEffect, useState } from 'react';

export default function Index({ extraHeight, ...rest }: any) {
  const [height, setHeight] = useState(''); //导出loading
  useEffect(() => {
    setHeight(document.documentElement.clientHeight - (extraHeight || 0) - 94.5 + 'px');
  }, []);
  return (
    <div style={{ height: height }}>
      <iframe
        frameBorder="0"
        style={{ width: '100%', height: '100%' }}
        scrolling="auto"
        {...rest}
      />
    </div>
  );
}
