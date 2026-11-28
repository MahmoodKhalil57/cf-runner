import { startMockBackend } from "mock-runner/client";

export const startCfBackend = (): Promise<void> => startMockBackend();

export const client = () => ({ ready: startCfBackend() });
