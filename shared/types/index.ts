export interface Province {
  id: string;
  adcode: number;
  name: string;
  nameEn: string;
  lit: boolean;
}

export interface Memory {
  id: string;
  cityId: string;
  city: string;
  cityEn: string;
  date: string;
  image: string;
  photos?: string[];
  text: string;
  createdAt?: string;
  draft?: boolean;
}

export interface CityAsset {
  cityId: string;
  landmark?: string;
  dot?: string;
}

export interface LoginPhoto {
  id: string;
  src: string;
  city?: string;
  tag?: string;
}

export interface Anniversary {
  id: string;
  name: string;
  date: string;
}

export interface WeatherCity {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface AppSettings {
  sitePassword: string;
  adminPassword: string;
  logo?: string;
  loginPhotos: LoginPhoto[];
  anniversaries: Anniversary[];
  weatherCities: WeatherCity[];
}

export type StorageMode = 'local' | 'supabase';

export interface DatabaseAdapter {
  // Province operations
  getProvinces(): Promise<Province[]>;
  getProvince(id: string): Promise<Province | undefined>;
  updateProvince(id: string, updates: Partial<Province>): Promise<void>;

  // Memory operations
  getMemories(): Promise<Memory[]>;
  getMemoriesByCity(cityId: string): Promise<Memory[]>;
  getMemory(id: string): Promise<Memory | undefined>;
  createMemory(memory: Omit<Memory, 'id' | 'createdAt'>): Promise<Memory>;
  updateMemory(id: string, updates: Partial<Memory>): Promise<void>;
  deleteMemory(id: string): Promise<void>;

  // City asset operations
  getCityAssets(): Promise<CityAsset[]>;
  getCityAsset(cityId: string): Promise<CityAsset | undefined>;
  updateCityAsset(cityId: string, asset: Partial<CityAsset>): Promise<void>;

  // Settings operations
  getSettings(): Promise<AppSettings>;
  updateSettings(settings: Partial<AppSettings>): Promise<void>;

  // Backup/Restore
  exportData(): Promise<string>;
  importData(data: string): Promise<void>;
  clearData(): Promise<void>;
}
