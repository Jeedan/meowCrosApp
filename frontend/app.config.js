module.exports = ({ config }) => {
  const profile = process.env.EAS_BUILD_PROFILE;

  const isDevelopment = profile === "development";
  const isPreview = profile === "preview";

  return {
    ...config,
    plugins: [...(config.plugins ?? []), "expo-sqlite", "expo-secure-store", "expo-notifications"],
    name: isDevelopment ? "Meowcros Dev" : isPreview ? "Meowcros Preview" : config.name,
    android: {
      ...config.android,
      package: isDevelopment
        ? "com.jeedan.meowcros.dev"
        : isPreview
          ? "com.jeedan.meowcros.preview"
          : config.android.package,
    },
  };
};
