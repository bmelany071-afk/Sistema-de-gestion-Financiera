// src/events.js
class EventBus extends EventTarget {
  emit(eventName, detail) {
    this.dispatchEvent(new CustomEvent(eventName, { detail }));
  }
  on(eventName, callback) {
    this.addEventListener(eventName, (e) => callback(e.detail));
  }
}

export const bus = new EventBus();