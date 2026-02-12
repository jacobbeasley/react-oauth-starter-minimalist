interface ImportMetaEnv {
  readonly VITE_OAUTH_CLIENT_ID?: string
  readonly VITE_OAUTH_AUTHORITY?: string
  readonly VITE_OAUTH_REDIRECT_URI?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
