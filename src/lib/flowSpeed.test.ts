import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_FLOW_SPEED,
  FLOW_SPEEDS,
  getFlowSpeed,
  setFlowSpeed,
  subscribeFlowSpeed,
} from './flowSpeed';

describe('図解の再生速度', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setFlowSpeed(DEFAULT_FLOW_SPEED);
  });

  it('細かい速度を選べる', () => {
    expect(FLOW_SPEEDS).toEqual([0.5, 0.75, 1, 1.25, 1.5, 2]);
  });

  it('変更は保存され、購読者へ通知される', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeFlowSpeed(listener);
    setFlowSpeed(1.5);
    expect(getFlowSpeed()).toBe(1.5);
    expect(window.localStorage.getItem('sv-flow-speed')).toBe('1.5');
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it('同じ速度を再指定しても通知しない', () => {
    setFlowSpeed(2);
    const listener = vi.fn();
    const unsubscribe = subscribeFlowSpeed(listener);
    setFlowSpeed(2);
    expect(listener).not.toHaveBeenCalled();
    unsubscribe();
  });

  it('保存済みの値があれば次回の読み込みで使う', async () => {
    window.localStorage.setItem('sv-flow-speed', '0.75');
    vi.resetModules();
    const fresh = await import('./flowSpeed');
    expect(fresh.getFlowSpeed()).toBe(0.75);
  });
});
