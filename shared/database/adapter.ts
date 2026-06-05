import type { Province, Memory, CityAsset, AppSettings, DatabaseAdapter } from '../types';

export abstract class BaseDatabaseAdapter implements DatabaseAdapter {
  abstract getProvinces(): Promise<Province[]>;
  abstract getProvince(id: string): Promise<Province | undefined>;
  abstract updateProvince(id: string, updates: Partial<Province>): Promise<void>;

  abstract getMemories(): Promise<Memory[]>;
  abstract getMemoriesByCity(cityId: string): Promise<Memory[]>;
  abstract getMemory(id: string): Promise<Memory | undefined>;
  abstract createMemory(memory: Omit<Memory, 'id' | 'createdAt'>): Promise<Memory>;
  abstract updateMemory(id: string, updates: Partial<Memory>): Promise<void>;
  abstract deleteMemory(id: string): Promise<void>;

  abstract getCityAssets(): Promise<CityAsset[]>;
  abstract getCityAsset(cityId: string): Promise<CityAsset | undefined>;
  abstract updateCityAsset(cityId: string, asset: Partial<CityAsset>): Promise<void>;

  abstract getSettings(): Promise<AppSettings>;
  abstract updateSettings(settings: Partial<AppSettings>): Promise<void>;

  abstract exportData(): Promise<string>;
  abstract importData(data: string): Promise<void>;
  abstract clearData(): Promise<void>;
}
