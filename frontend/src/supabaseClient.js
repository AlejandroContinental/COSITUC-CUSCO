import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gqpaqnkivilamoovuikh.supabase.co';
const supabaseAnonKey = 'sb_publishable_vXQCl8f6KFTmAvT69fiuMQ_DX-rpKIp';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
