/**
 * @file jest.setup.ts
 * @description Shared test setup. Tests always run in mock mode and never use the network.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module jest.setup
 */

process.env.EXPO_PUBLIC_API_MODE = 'mock';
