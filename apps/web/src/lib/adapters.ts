import {
  MockRoomClientAdapter,
  MockSoloEngineAdapter,
  type RoomClientAdapter,
  type SoloEngineAdapter,
} from "@calcarena/math-engine";

let soloAdapterSingleton: SoloEngineAdapter | null = null;
let roomAdapterSingleton: RoomClientAdapter | null = null;

/**
 * Dependency injection seam for adapters.
 * TODO: Swap MockSoloEngineAdapter / MockRoomClientAdapter for API / Socket.io / Supabase Realtime implementations.
 */
export function getSoloAdapter(): SoloEngineAdapter {
  if (!soloAdapterSingleton) {
    soloAdapterSingleton = new MockSoloEngineAdapter();
  }
  return soloAdapterSingleton;
}

export function getRoomAdapter(): RoomClientAdapter {
  if (!roomAdapterSingleton) {
    roomAdapterSingleton = new MockRoomClientAdapter();
  }
  return roomAdapterSingleton;
}

