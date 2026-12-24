"use server";

import { DemoContactUndo } from "@/types/demo";
import { logDemoMessage, undoDemoMessage } from "@/services/demo-service";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function logDemoMessageAction(businessId: string, message: string, channel: "whatsapp" | "other") {
  try {
    return { success: true as const, ...(await logDemoMessage(businessId, message, channel)) };
  } catch (error: unknown) {
    return { success: false as const, error: errorMessage(error) };
  }
}

export async function undoDemoMessageAction(businessId: string, undo: DemoContactUndo) {
  try {
    await undoDemoMessage(businessId, undo);
    return { success: true as const };
  } catch (error: unknown) {
    return { success: false as const, error: errorMessage(error) };
  }
}
