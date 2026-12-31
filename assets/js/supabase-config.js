(() => {
  'use strict';
  const config = Object.freeze({
    url: 'https://jehmqvuynolptqcipcgl.supabase.co',
    publishableKey: 'sb_publishable_yGijAvbtRwXInyNfcSylRA_X_d6ZlYK',
    projectRef: 'jehmqvuynolptqcipcgl',
    functionsUrl: 'https://jehmqvuynolptqcipcgl.supabase.co/functions/v1'
  });
  window.ADOM_SUPABASE_CONFIG = config;
  if (window.supabase?.createClient) {
    window.adomSupabase = window.supabase.createClient(config.url, config.publishableKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storageKey: 'adom-agency-auth'
      },
      realtime: { params: { eventsPerSecond: 5 } },
      global: { headers: { 'x-application-name': 'adom-agency-static-v0.7.62' } }
    });
  }
})();
