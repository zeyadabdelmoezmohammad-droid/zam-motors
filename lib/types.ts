export type Transmission = 'automatic' | 'manual';
export type CarStatus = 'available' | 'sold';

export interface Car {
  id: number;
  brand: string;
  name: string;
  year: number;
  price: number;
  kilometers: number;
  transmission: Transmission;
  fuel: string;
  paint: string;
  color: string;
  engine: string;
  description: string;
  notes: string;
  status: CarStatus;
  hidden: boolean;
  createdAt: number;
  images: string[];
}

export type CarInput = Omit<Car, 'id' | 'createdAt'>;

export const FUELS = ['بنزين', 'ديزل', 'هايبرد', 'كهرباء'] as const;

export const PAINT_OPTIONS = [
  'فبريكا بالكامل',
  'فبريكا دواخل',
  'رشة حزام',
  'رشة كاملة',
  'مرشوشة دواخل',
] as const;
