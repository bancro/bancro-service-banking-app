/*
 * Extra typings definitions
 */

// Allow .json files imports
declare module '*.json';

// SystemJS module definition
declare var module: NodeModule;
interface NodeModule {
  id: string;
}

declare module 'chart.js';

declare module '@ckeditor/ckeditor5-build-classic' {
  const ClassicEditorBuild: any;

  export = ClassicEditorBuild;
}

/** Runtime deployment settings injected by env.js. */
interface Window {
  env: {
    fineractPlatformTenantId?: string;
    fineractPlatformTenantIds?: string;
    fineractApiUrls?: string;
    baseApiUrl?: string;
    fineractApiUrl?: string;
    apiProvider?: string;
    apiVersion?: string;
    defaultLanguage?: string;
    supportedLanguages?: string;
    preloadClients?: boolean;
    defaultCharDelimiter?: string;
    displayBackEndInfo?: boolean;
  };
}
