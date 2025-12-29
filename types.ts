
export interface FBLead {
  id: string;
  name: string;
  email: string;
  formName: string;
  createdTime: string;
  platform: 'fb' | 'ig';
}

export interface FBAccount {
  name: string;
  id: string;
  accessToken: string;
}

export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED'
}
