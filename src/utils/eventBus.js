// src/utils/eventBus.js
import mitt from 'mitt';

const emitter = mitt();

export default emitter;

// 可选：定义事件名称常量，防止写错字符串
export const EVENT_TYPES = {
  UPDATE_CONVERSATION_TITLE: 'UPDATE_CONVERSATION_TITLE'
};