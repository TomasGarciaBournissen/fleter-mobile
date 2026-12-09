// Config dinámica: parte de app.json y le pone la key de Google Maps del
// entorno (EXPO_PUBLIC_GOOGLE_MAPS_API_KEY: .env.*.local en la compu, o las
// variables de EAS en los builds). Sin la variable queda la de app.json.
module.exports = ({ config }) => {
  const maps = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!maps) return config;
  return {
    ...config,
    ios: { ...config.ios, config: { ...config.ios?.config, googleMapsApiKey: maps } },
    android: {
      ...config.android,
      config: { ...config.android?.config, googleMaps: { ...config.android?.config?.googleMaps, apiKey: maps } },
    },
  };
};
