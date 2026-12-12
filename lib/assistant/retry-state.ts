import type { AssistantMode } from "../../types/assistant";

export class AssistantRetryState<T extends { mode: AssistantMode }> {
  private snapshot: T | null = null;

  get(): T | null {
    return this.snapshot;
  }

  set(snapshot: T | null): void {
    this.snapshot = snapshot;
  }

  invalidateJob(): boolean {
    if (this.snapshot?.mode !== "job-description") return false;
    this.snapshot = null;
    return true;
  }
}
