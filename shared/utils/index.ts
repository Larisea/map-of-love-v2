import type { Memory } from '../types';

export const memoryTime = (memory: Pick<Memory, 'date' | 'createdAt'>) => {
  if (/^\d{4}\.\d{2}\.\d{2}$/.test(memory.date)) {
    const [year, month, day] = memory.date.split('.').map(Number);
    return Date.UTC(year, month - 1, day);
  }
  return memory.createdAt ? new Date(memory.createdAt).getTime() : 0;
};

export const sortMemoriesByTime = <T extends Pick<Memory, 'date' | 'createdAt'>>(items: T[]) =>
  [...items].sort((a, b) => memoryTime(b) - memoryTime(a));

export const getLatestMemory = (memories: Memory[], cityId: string): Memory | undefined =>
  sortMemoriesByTime(memories.filter((memory) => memory.cityId === cityId && !memory.draft))[0];

export const recentMemories = (memories: Memory[], count = 3): Memory[] =>
  sortMemoriesByTime(memories.filter((memory) => !memory.draft)).slice(0, count);

export const generateId = (): string =>
  Date.now().toString(36) + Math.random().toString(36).substr(2);

export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
};

export const parseDate = (dateStr: string): Date | null => {
  if (/^\d{4}\.\d{2}\.\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('.').map(Number);
    return new Date(year, month - 1, day);
  }
  return null;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

export const debounce = <T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};
