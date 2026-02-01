/**
 * Application Version Configuration
 * Update this file to bump the version number across the application.
 */

export const APP_VERSION = "1.2.0";
export const BUILD_DATE = "2026-01-29";
export const APP_NAME = "Titanz Order App";

export const getVersionString = () => `v${APP_VERSION}`;
export const getFullVersionString = () => `v${APP_VERSION} (${BUILD_DATE})`;
