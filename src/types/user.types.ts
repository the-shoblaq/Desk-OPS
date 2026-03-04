export enum UserRole {
  SUPER_ADMIN = 'Super Admin',
  ZONAL_COMMANDER = 'Zonal Commander',
  COMMAND_ADMIN = 'Command Admin',
  DUTY_OFFICER = 'Duty Officer',
  DESK_WRITER = 'Desk Writer',
  ARMOURY_OFFICER = 'Armoury Officer',
  INTELLIGENCE_OFFICER = 'Intelligence Officer',
  AUDITOR = 'Auditor'
}

export interface User {
  id: number;
  username: string;
  role: UserRole;
  fullName: string;
  commandId: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
