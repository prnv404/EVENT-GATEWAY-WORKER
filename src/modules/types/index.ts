export interface Connection {
  id: number;
  app_id: number;
  name: string;
  full_name: string;
  description: string;
  rules: any[];
  destination_id: number;
  source_id: number;
  pausedAt: string | null;
  disabledAt: string | null;
  createdAt: string;
  updatedAt: string;
  source: Source;
  destination: Destination;
}

export interface Source {
  id: number;
  uuid: string;
  app_id: number;
  name: string;
  description: string | null;
  type: 'webhook' | string;
  url: string;
  authenticated: boolean;
  config: Record<string, any>;
  disabledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Destination {
  id: number;
  uuid: string;
  app_id: number;
  name: string;
  description: string | null;
  type: 'webhook' | string;
  url: string;
  config: Record<string, any>;
  disabledAt: string | null;
  createdAt: string;
  updatedAt: string;
}
