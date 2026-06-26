import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config';
import type { RewardChain } from '../types';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let cachedChains: RewardChain[] | null = null;

export async function getRewardChains(forceRefresh = false): Promise<RewardChain[]> {
  if (cachedChains && !forceRefresh) {
    return cachedChains;
  }

  const { data, error } = await supabase
    .from('reward_chains')
    .select('id, name, logo_url, notes');

  if (error) {
    throw new Error(`Failed to load reward chains: ${error.message}`);
  }

  cachedChains = (data ?? []).map(row => ({
    id: row.id,
    name: row.name,
    logoUrl: row.logo_url,
    notes: row.notes,
  }));

  return cachedChains;
}
