/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-28 14:02:52
 * @LastEditTime: 2023-09-05 15:40:50
 */
import { Button, Modal } from 'antd';
import React, { useRef, useState } from 'react';
import type { DraggableData, DraggableEvent } from 'react-draggable';
import Draggable from 'react-draggable';

interface DraggableProps {
  detailInfo: any;
  draggableOpen: boolean;
  setDraggableOpen: (v: boolean) => void;
}
const App: React.FC<DraggableProps> = ({ detailInfo, draggableOpen, setDraggableOpen }) => {
  const changeInfo = detailInfo?.proOrderChange || [];
  // const [draggableOpen, setDraggableOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [bounds, setBounds] = useState({ left: 0, top: 0, bottom: 0, right: 0 });
  const draggleRef = useRef<HTMLDivElement>(null);

  const handleCancel = () => {
    setDraggableOpen(false);
  };

  const onStart = (_event: DraggableEvent, uiData: DraggableData) => {
    const { clientWidth, clientHeight } = window.document.documentElement;
    const targetRect = draggleRef.current?.getBoundingClientRect();
    if (!targetRect) {
      return;
    }
    setBounds({
      left: -targetRect.left + uiData.x,
      right: clientWidth - (targetRect.right - uiData.x),
      top: -targetRect.top + uiData.y,
      bottom: clientHeight - (targetRect.bottom - uiData.y),
    });
  };

  return (
    <Modal
      title={
        <div
          style={{
            width: '100%',
            cursor: 'move',
          }}
          onMouseOver={() => {
            if (disabled) {
              setDisabled(false);
            }
          }}
          onMouseOut={() => {
            setDisabled(true);
          }}
        >
          变动信息
        </div>
      }
      width={800}
      visible={draggableOpen}
      mask={false}
      maskClosable={false}
      footer={null}
      onCancel={handleCancel}
      modalRender={(modal) => (
        <Draggable
          disabled={disabled}
          bounds={bounds}
          onStart={(event, uiData) => onStart(event, uiData)}
        >
          <div ref={draggleRef}>{modal}</div>
        </Draggable>
      )}
    >
      {changeInfo?.map((val: any, idx: number) => {
        return (
          <p key={idx} style={{ display: 'flex' }}>
            <span style={{ width: 138, whiteSpace: 'nowrap' }}>【{val.createTime}】</span>
            <span>
              {val.content
                ?.split(';')
                ?.filter((val) => val)
                ?.map((ite: any, index: number) => (
                  <span key={index}>
                    <span>{ite + ';'}</span>
                    <br />
                  </span>
                ))}
            </span>
          </p>
        );
      }) || null}
    </Modal>
  );
};

export default App;
