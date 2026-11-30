import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;
const configuredApiKey = import.meta.env.VITE_BASE44_API_KEY;

const clientConfig = {
  appId: appId || import.meta.env.VITE_BASE44_APP_ID || "",
  token,
  functionsVersion,
  serverUrl: '',
  requiresAuth: false,
  appBaseUrl,
};

if (configuredApiKey) {
  clientConfig.headers = { api_key: configuredApiKey };
}

export const base44 = createClient(clientConfig);
