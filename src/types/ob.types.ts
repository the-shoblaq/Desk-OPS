export interface OBEntry {
  id: number;
  entry_id: string;
  type: string;
  narration: string;
  status: 'Routine' | 'Sensitive' | 'Classified';
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface CreateOBRequest {
  type: string;
  narration: string;
  status: string;
}
