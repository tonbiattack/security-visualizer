import { useSyncExternalStore } from 'react';

/** 図解の再生速度。倍率で指定する。 */
export const FLOW_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
export type FlowSpeed = (typeof FLOW_SPEEDS)[number];

export const DEFAULT_FLOW_SPEED: FlowSpeed = 1;
const STORAGE_KEY = 'sv-flow-speed';

let current: FlowSpeed = read();
const listeners = new Set<() => void>();

function isFlowSpeed(value: unknown): value is FlowSpeed {
  return (FLOW_SPEEDS as readonly number[]).includes(value as number);
}

function read(): FlowSpeed {
  try {
    const stored = Number(window.localStorage.getItem(STORAGE_KEY));
    return isFlowSpeed(stored) ? stored : DEFAULT_FLOW_SPEED;
  } catch {
    return DEFAULT_FLOW_SPEED;
  }
}

export function getFlowSpeed(): FlowSpeed {
  return current;
}

/** 速度を変更し、同じタブの全ての図解と localStorage に反映する。 */
export function setFlowSpeed(next: FlowSpeed): void {
  if (!isFlowSpeed(next) || next === current) return;
  current = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    // 保存できない環境（プライベートモード等）でも、その場の速度変更は有効にする。
  }
  for (const listener of listeners) listener();
}

/** 別タブでの変更も受け取る。 */
function onStorage(event: StorageEvent): void {
  if (event.key !== STORAGE_KEY) return;
  const next = Number(event.newValue);
  if (!isFlowSpeed(next) || next === current) return;
  current = next;
  for (const listener of listeners) listener();
}

export function subscribeFlowSpeed(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

/** 図解の再生速度を購読する。画面を移動しても選択が維持される。 */
export function useFlowSpeed(): FlowSpeed {
  return useSyncExternalStore(subscribeFlowSpeed, getFlowSpeed, () => DEFAULT_FLOW_SPEED);
}
