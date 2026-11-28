// Expo's default Metro config already understands npm workspaces.
const { getDefaultConfig } = require('expo/metro-config');

module.exports = getDefaultConfig(__dirname);
