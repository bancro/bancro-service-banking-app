import env from './.env';

const origin = window.location.origin;

export const environment = {
  production: false,
  version: env.mifos_x.version,
  hash: env.mifos_x.hash,
  fineractPlatformTenantId: 'bancro-local',
  fineractPlatformTenantIds: 'bancro-local',
  baseApiUrls: origin,
  baseApiUrl: origin,
  allowServerSwitch: false,
  apiProvider: '/fineract-provider/api',
  apiVersion: '/v1',
  serverUrl: `${origin}/fineract-provider/api/v1`,
  oauth: { enabled: false, serverUrl: `${origin}/fineract-provider/api` },
  defaultLanguage: 'en-US',
  supportedLanguages: 'en-US',
  preloadClients: true,
  defaultCharDelimiter: ',',
  displayBackEndInfo: true,
};
