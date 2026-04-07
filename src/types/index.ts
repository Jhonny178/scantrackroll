export type UserRole = string; // 'admin' | 'user' | 'supervisor' | 'motorista' | 'cliente'
export interface Role {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
}
export type ROLStatus = 'em_aberto' | 'expedido' | 'em_transporte' | 'recepcionado' | 'precisa_ser_coletado' | 'coletado' | 'recebido_para_lavagem';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  locationId: string;
  unitId: string;
  sectorId: string;
  createdAt: Date;
}

export interface Sector {
  id: string;
  name: string;
  createdAt: Date;
}

export interface Unit {
  id: string;
  name: string;
  locationId: string;
  category: 'PLANTA' | 'CLIENTE';
  createdAt: Date;
}

export interface Location {
  id: string;
  name: string;
  createdAt: Date;
}

export interface ClothingType {
  id: string;
  name: string;
  parentId?: string | null;
  createdAt: Date;
}

export interface PackageType {
  id: string;
  name: string;
  createdAt: Date;
}

export interface ROLItem {
  id: string;
  clothingTypeId: string;
  quantity: number;
  weight: number;
}

export interface ROLPackage {
  id: string;
  name: string;
  items: ROLItem[];
  qrCode: string; // unique identifier for QR code
}

export interface ROLStatusChange {
  status: ROLStatus;
  changedBy: string; // user id
  changedByName: string;
  changedAt: Date;
}

export interface ROL {
  id: string;
  number: string;
  date: Date;
  unitId: string;
  sectorId: string;
  packages: ROLPackage[];
  /** @deprecated Use packages instead */
  items: ROLItem[];
  weighingTime: Date;
  clientSignature?: string;
  laundrySignature?: string;
  driverSignature?: string;
  userId: string;
  userName?: string;
  status: ROLStatus;
  statusHistory: ROLStatusChange[];
  createdAt: Date;
}

export interface AutoROLConfig {
  id: string;
  unitId: string;
  sectorId: string;
  frequency: 'daily' | 'weekly';
  daysOfWeek?: number[]; // [0-6] where 0 is Sunday
  executionTime: string; // HH:mm
  lastExecution?: Date;
  isActive: boolean;
  createdAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
