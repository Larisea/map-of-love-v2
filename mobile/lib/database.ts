import * as SQLite from 'expo-sqlite';
import * as FileSystem from 'expo-file-system';
import { BaseDatabaseAdapter } from '../../shared/database/adapter';
import type { Province, Memory, CityAsset, AppSettings, Anniversary, WeatherCity, LoginPhoto } from '../../shared/types';
import { generateId } from '../../shared/utils';

const DB_NAME = 'map_of_us.db';

export class SQLiteDatabaseAdapter extends BaseDatabaseAdapter {
  private db: SQLite.SQLiteDatabase;

  constructor() {
    super();
    this.db = SQLite.openDatabaseSync(DB_NAME);
    this.initializeDatabase();
  }

  private initializeDatabase() {
    this.db.execSync(`
      CREATE TABLE IF NOT EXISTS provinces (
        id TEXT PRIMARY KEY,
        adcode INTEGER NOT NULL,
        name TEXT NOT NULL,
        nameEn TEXT NOT NULL,
        lit INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS memories (
        id TEXT PRIMARY KEY,
        cityId TEXT NOT NULL,
        city TEXT NOT NULL,
        cityEn TEXT NOT NULL,
        date TEXT NOT NULL,
        image TEXT,
        photos TEXT,
        text TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        draft INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS city_assets (
        cityId TEXT PRIMARY KEY,
        landmark TEXT,
        dot TEXT
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS anniversaries (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS weather_cities (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        lat REAL NOT NULL,
        lon REAL NOT NULL
      );

      CREATE TABLE IF NOT EXISTS login_photos (
        id TEXT PRIMARY KEY,
        src TEXT NOT NULL,
        city TEXT,
        tag TEXT
      );
    `);
  }

  async getProvinces(): Promise<Province[]> {
    const result = this.db.getAllSync<{ id: string; adcode: number; name: string; nameEn: string; lit: number }>(
      'SELECT * FROM provinces'
    );
    return result.map(row => ({
      ...row,
      lit: Boolean(row.lit),
    }));
  }

  async getProvince(id: string): Promise<Province | undefined> {
    const result = this.db.getFirstSync<{ id: string; adcode: number; name: string; nameEn: string; lit: number }>(
      'SELECT * FROM provinces WHERE id = ?',
      [id]
    );
    if (!result) return undefined;
    return {
      ...result,
      lit: Boolean(result.lit),
    };
  }

  async updateProvince(id: string, updates: Partial<Province>): Promise<void> {
    const setClauses: string[] = [];
    const values: (string | number)[] = [];

    if (updates.lit !== undefined) {
      setClauses.push('lit = ?');
      values.push(updates.lit ? 1 : 0);
    }
    if (updates.name !== undefined) {
      setClauses.push('name = ?');
      values.push(updates.name);
    }
    if (updates.nameEn !== undefined) {
      setClauses.push('nameEn = ?');
      values.push(updates.nameEn);
    }

    if (setClauses.length === 0) return;

    values.push(id);
    this.db.runSync(
      `UPDATE provinces SET ${setClauses.join(', ')} WHERE id = ?`,
      values
    );
  }

  async getMemories(): Promise<Memory[]> {
    const result = this.db.getAllSync<{
      id: string;
      cityId: string;
      city: string;
      cityEn: string;
      date: string;
      image: string;
      photos: string;
      text: string;
      createdAt: string;
      draft: number;
    }>('SELECT * FROM memories ORDER BY createdAt DESC');

    return result.map(row => ({
      ...row,
      photos: row.photos ? JSON.parse(row.photos) : undefined,
      draft: Boolean(row.draft),
    }));
  }

  async getMemoriesByCity(cityId: string): Promise<Memory[]> {
    const result = this.db.getAllSync<{
      id: string;
      cityId: string;
      city: string;
      cityEn: string;
      date: string;
      image: string;
      photos: string;
      text: string;
      createdAt: string;
      draft: number;
    }>('SELECT * FROM memories WHERE cityId = ? ORDER BY createdAt DESC', [cityId]);

    return result.map(row => ({
      ...row,
      photos: row.photos ? JSON.parse(row.photos) : undefined,
      draft: Boolean(row.draft),
    }));
  }

  async getMemory(id: string): Promise<Memory | undefined> {
    const result = this.db.getFirstSync<{
      id: string;
      cityId: string;
      city: string;
      cityEn: string;
      date: string;
      image: string;
      photos: string;
      text: string;
      createdAt: string;
      draft: number;
    }>('SELECT * FROM memories WHERE id = ?', [id]);

    if (!result) return undefined;
    return {
      ...result,
      photos: result.photos ? JSON.parse(result.photos) : undefined,
      draft: Boolean(result.draft),
    };
  }

  async createMemory(memory: Omit<Memory, 'id' | 'createdAt'>): Promise<Memory> {
    const id = generateId();
    const now = new Date().toISOString();

    this.db.runSync(
      `INSERT INTO memories (id, cityId, city, cityEn, date, image, photos, text, createdAt, draft)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        memory.cityId,
        memory.city,
        memory.cityEn,
        memory.date,
        memory.image,
        memory.photos ? JSON.stringify(memory.photos) : null,
        memory.text,
        now,
        memory.draft ? 1 : 0,
      ]
    );

    return {
      ...memory,
      id,
      createdAt: now,
    };
  }

  async updateMemory(id: string, updates: Partial<Memory>): Promise<void> {
    const setClauses: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.cityId !== undefined) {
      setClauses.push('cityId = ?');
      values.push(updates.cityId);
    }
    if (updates.city !== undefined) {
      setClauses.push('city = ?');
      values.push(updates.city);
    }
    if (updates.cityEn !== undefined) {
      setClauses.push('cityEn = ?');
      values.push(updates.cityEn);
    }
    if (updates.date !== undefined) {
      setClauses.push('date = ?');
      values.push(updates.date);
    }
    if (updates.image !== undefined) {
      setClauses.push('image = ?');
      values.push(updates.image);
    }
    if (updates.photos !== undefined) {
      setClauses.push('photos = ?');
      values.push(JSON.stringify(updates.photos));
    }
    if (updates.text !== undefined) {
      setClauses.push('text = ?');
      values.push(updates.text);
    }
    if (updates.draft !== undefined) {
      setClauses.push('draft = ?');
      values.push(updates.draft ? 1 : 0);
    }

    if (setClauses.length === 0) return;

    values.push(id);
    this.db.runSync(
      `UPDATE memories SET ${setClauses.join(', ')} WHERE id = ?`,
      values
    );
  }

  async deleteMemory(id: string): Promise<void> {
    this.db.runSync('DELETE FROM memories WHERE id = ?', [id]);
  }

  async getCityAssets(): Promise<CityAsset[]> {
    return this.db.getAllSync<CityAsset>('SELECT * FROM city_assets');
  }

  async getCityAsset(cityId: string): Promise<CityAsset | undefined> {
    return this.db.getFirstSync<CityAsset>('SELECT * FROM city_assets WHERE cityId = ?', [cityId]) ?? undefined;
  }

  async updateCityAsset(cityId: string, asset: Partial<CityAsset>): Promise<void> {
    const existing = await this.getCityAsset(cityId);
    if (existing) {
      const setClauses: string[] = [];
      const values: (string | null)[] = [];

      if (asset.landmark !== undefined) {
        setClauses.push('landmark = ?');
        values.push(asset.landmark);
      }
      if (asset.dot !== undefined) {
        setClauses.push('dot = ?');
        values.push(asset.dot);
      }

      if (setClauses.length === 0) return;

      values.push(cityId);
      this.db.runSync(
        `UPDATE city_assets SET ${setClauses.join(', ')} WHERE cityId = ?`,
        values
      );
    } else {
      this.db.runSync(
        'INSERT INTO city_assets (cityId, landmark, dot) VALUES (?, ?, ?)',
        [cityId, asset.landmark ?? null, asset.dot ?? null]
      );
    }
  }

  async getSettings(): Promise<AppSettings> {
    const sitePassword = this.db.getFirstSync<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      ['sitePassword']
    )?.value ?? '1234';

    const adminPassword = this.db.getFirstSync<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      ['adminPassword']
    )?.value ?? 'admin1234';

    const logo = this.db.getFirstSync<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      ['logo']
    )?.value;

    const anniversaries = this.db.getAllSync<Anniversary>('SELECT * FROM anniversaries');
    const weatherCities = this.db.getAllSync<WeatherCity>('SELECT * FROM weather_cities');
    const loginPhotos = this.db.getAllSync<LoginPhoto>('SELECT * FROM login_photos');

    return {
      sitePassword,
      adminPassword,
      logo,
      anniversaries,
      weatherCities,
      loginPhotos,
    };
  }

  async updateSettings(settings: Partial<AppSettings>): Promise<void> {
    if (settings.sitePassword !== undefined) {
      this.db.runSync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        ['sitePassword', settings.sitePassword]
      );
    }
    if (settings.adminPassword !== undefined) {
      this.db.runSync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        ['adminPassword', settings.adminPassword]
      );
    }
    if (settings.logo !== undefined) {
      this.db.runSync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        ['logo', settings.logo]
      );
    }
  }

  async exportData(): Promise<string> {
    const provinces = await this.getProvinces();
    const memories = await this.getMemories();
    const cityAssets = await this.getCityAssets();
    const settings = await this.getSettings();

    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      provinces,
      memories,
      cityAssets,
      settings,
    };

    return JSON.stringify(data, null, 2);
  }

  async importData(jsonData: string): Promise<void> {
    try {
      const data = JSON.parse(jsonData);

      if (data.version !== 1) {
        throw new Error('Unsupported backup version');
      }

      // Clear existing data
      this.db.runSync('DELETE FROM memories');
      this.db.runSync('DELETE FROM city_assets');
      this.db.runSync('DELETE FROM anniversaries');
      this.db.runSync('DELETE FROM weather_cities');
      this.db.runSync('DELETE FROM login_photos');

      // Import provinces
      if (data.provinces) {
        for (const province of data.provinces) {
          this.db.runSync(
            'INSERT OR REPLACE INTO provinces (id, adcode, name, nameEn, lit) VALUES (?, ?, ?, ?, ?)',
            [province.id, province.adcode, province.name, province.nameEn, province.lit ? 1 : 0]
          );
        }
      }

      // Import memories
      if (data.memories) {
        for (const memory of data.memories) {
          this.db.runSync(
            `INSERT OR REPLACE INTO memories (id, cityId, city, cityEn, date, image, photos, text, createdAt, draft)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              memory.id,
              memory.cityId,
              memory.city,
              memory.cityEn,
              memory.date,
              memory.image,
              memory.photos ? JSON.stringify(memory.photos) : null,
              memory.text,
              memory.createdAt,
              memory.draft ? 1 : 0,
            ]
          );
        }
      }

      // Import city assets
      if (data.cityAssets) {
        for (const asset of data.cityAssets) {
          this.db.runSync(
            'INSERT OR REPLACE INTO city_assets (cityId, landmark, dot) VALUES (?, ?, ?)',
            [asset.cityId, asset.landmark ?? null, asset.dot ?? null]
          );
        }
      }

      // Import settings
      if (data.settings) {
        await this.updateSettings(data.settings);

        if (data.settings.anniversaries) {
          for (const anniversary of data.settings.anniversaries) {
            this.db.runSync(
              'INSERT OR REPLACE INTO anniversaries (id, name, date) VALUES (?, ?, ?)',
              [anniversary.id, anniversary.name, anniversary.date]
            );
          }
        }

        if (data.settings.weatherCities) {
          for (const city of data.settings.weatherCities) {
            this.db.runSync(
              'INSERT OR REPLACE INTO weather_cities (id, name, lat, lon) VALUES (?, ?, ?, ?)',
              [city.id, city.name, city.lat, city.lon]
            );
          }
        }

        if (data.settings.loginPhotos) {
          for (const photo of data.settings.loginPhotos) {
            this.db.runSync(
              'INSERT OR REPLACE INTO login_photos (id, src, city, tag) VALUES (?, ?, ?, ?)',
              [photo.id, photo.src, photo.city ?? null, photo.tag ?? null]
            );
          }
        }
      }
    } catch (error) {
      console.error('Import failed:', error);
      throw error;
    }
  }

  async clearData(): Promise<void> {
    this.db.runSync('DELETE FROM memories');
    this.db.runSync('DELETE FROM city_assets');
    this.db.runSync('DELETE FROM anniversaries');
    this.db.runSync('DELETE FROM weather_cities');
    this.db.runSync('DELETE FROM login_photos');
  }
}
