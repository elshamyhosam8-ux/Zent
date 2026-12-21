import type { PlatformState } from "../domain/model";
import { parseState, STORAGE_KEY } from "../domain/store";

export interface ZentApi {
  load(): Promise<PlatformState>;
  save(state: PlatformState): Promise<void>;
  export(): Promise<string>;
  import(serialized: string): Promise<PlatformState>;
}

export class LocalStorageApi implements ZentApi {
  async load(): Promise<PlatformState> {
    return parseState(globalThis.localStorage?.getItem(STORAGE_KEY) ?? null);
  }

  async save(state: PlatformState): Promise<void> {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  async export(): Promise<string> {
    return JSON.stringify(await this.load(), null, 2);
  }

  async import(serialized: string): Promise<PlatformState> {
    const state = parseState(serialized);
    await this.save(state);
    return state;
  }
}

export const api: ZentApi = new LocalStorageApi();
