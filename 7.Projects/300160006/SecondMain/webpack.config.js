const webpack = require('@nativescript/webpack');

module.exports = (env) => {
  // Android's application bootstrap resolves vendor.js, including in non-HMR builds.
  webpack.init(env.android ? { ...env, commonjs: true } : env);
  const apiUrl = process.env.SECONDMAIN_API_URL || '';
  if (apiUrl && !/^https:\/\//i.test(apiUrl) && !/^http:\/\/(?:127\.0\.0\.1|localhost|10\.0\.2\.2)(?::\d+)?\/?$/i.test(apiUrl)) {
    throw new Error('SecondMain exige HTTPS hors de l’émulateur local.');
  }
  const { DefinePlugin } = require('webpack');
  const supabaseUrl = (process.env.SECONDMAIN_SUPABASE_URL || '').replace(/\/+$/, '');
  const supabaseKey = process.env.SECONDMAIN_SUPABASE_PUBLISHABLE_KEY || '';
  if ((supabaseUrl || supabaseKey) &&
      (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(supabaseUrl) || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(supabaseKey) || apiUrl)) {
    throw new Error('Utilisez une URL Supabase HTTPS et sa clé publishable, dans une compilation distincte d’Express.');
  }
  webpack.chainWebpack(config => {
    config.plugin('secondmain-api-url').use(DefinePlugin, [{
      SECONDMAIN_API_URL: JSON.stringify(apiUrl),
      SECONDMAIN_SUPABASE_URL: JSON.stringify(supabaseUrl),
      SECONDMAIN_SUPABASE_PUBLISHABLE_KEY: JSON.stringify(supabaseKey),
    }]);
  });
  return webpack.resolveConfig();
};
