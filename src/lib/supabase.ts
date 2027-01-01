import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  video_url: string | null;
  published_at: string;
}

export interface ProgramDomain {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  display_order: number;
  proposals: string[];
}

export interface Representative {
  id: string;
  name: string;
  role: string;
  description: string;
  image_url: string | null;
  display_order: number;
}
