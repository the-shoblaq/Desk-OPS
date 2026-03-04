import { User, UserRole } from '../types/user.types';

export const API_BASE_URL = '/api';

export const PERMISSIONS: Record<UserRole, string[]> = {
  [UserRole.SUPER_ADMIN]: ['*'],
  [UserRole.ZONAL_COMMANDER]: ['view_all', 'report_gen'],
  [UserRole.COMMAND_ADMIN]: ['manage_users', 'view_command'],
  [UserRole.DUTY_OFFICER]: ['approve_ob', 'manage_incidents'],
  [UserRole.DESK_WRITER]: ['create_ob', 'manage_movements'],
  [UserRole.ARMOURY_OFFICER]: ['manage_arms'],
  [UserRole.INTELLIGENCE_OFFICER]: ['view_sensitive', 'manage_incidents'],
  [UserRole.AUDITOR]: ['view_only']
};
