/**
 * Cancellation token for in-flight batch optimizations.
 * Encapsulates what was previously a module-level mutable flag.
 */
class CancellationController {
  private requested = false;

  request(): void {
    this.requested = true;
  }

  reset(): void {
    this.requested = false;
  }

  isRequested(): boolean {
    return this.requested;
  }
}

export const batchCancellation = new CancellationController();
