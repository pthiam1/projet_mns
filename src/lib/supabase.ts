import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// createClient lève une exception si la configuration est absente ou invalide, ce qui
// empêcherait tout le site de s'afficher. On utilise alors une adresse inexistante : les
// requêtes échouent normalement et les pages affichent leur contenu local de secours.
function createSupabaseClient() {
  try {
    return createClient(supabaseUrl ?? '', supabaseAnonKey ?? '');
  } catch (error) {
    console.error(
      'Supabase n’est pas configuré : vérifiez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY, puis relancez le déploiement.',
      error
    );
    return createClient('https://supabase-non-configure.invalid', 'non-configure');
  }
}

export const supabase = createSupabaseClient();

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
