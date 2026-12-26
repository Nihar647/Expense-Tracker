// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wnaofjryjlywvvingkyv.supabase.co';
const supabaseKey = 'sb_publishable_zdwkNA9IMLby9k_1XQSmoQ_uyilO9Sn';

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
