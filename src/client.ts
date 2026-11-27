export const startCfBackend = (): Promise<void> => Promise.resolve();

export const client = () => ({ ready: startCfBackend() });
