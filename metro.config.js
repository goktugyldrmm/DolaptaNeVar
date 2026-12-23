// Metro (Expo'nun paketleyicisi) ayarları.
// Zustand'ın ESM sürümü web'de "import.meta" hatası verdiği için
// paketlerin CommonJS sürümlerini tercih etmesini sağlıyoruz.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.unstable_conditionNames = ['browser', 'require', 'react-native'];

module.exports = config;
