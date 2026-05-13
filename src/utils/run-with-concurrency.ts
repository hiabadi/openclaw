export type ConcurrencyErrorMode = "continue" | "stop";

export async function runTasksWithConcurrency<T>(params: {
  tasks: Array<() => Promise<T>>;
  limit: number;
  errorMode?: ConcurrencyErrorMode;
  onTaskError?: (error: unknown, index: number) => void;
}): Promise<{ results: T[]; firstError: unknown; hasError: boolean }> {
  const { tasks, limit, onTaskError } = params;
  const errorMode = params.errorMode ?? "continue";
  if (tasks.length === 0) {
    return { results: [], firstError: undefined, hasError: false };
  }

  const resolvedLimit = Math.max(1, Math.min(limit, tasks.length));
  const results: T[] = new Array(tasks.length);
  let next = 0;
  let firstError: unknown = undefined;
  let hasError = false;

  // Optimized worker initialization (new Array + for loop is faster than Array.from)
  const workers = new Array(resolvedLimit);
  for (let i = 0; i < resolvedLimit; i++) {
    workers[i] = (async () => {
      while (true) {
        if (errorMode === "stop" && hasError) {
          return;
        }
        const index = next;
        next += 1;
        if (index >= tasks.length) {
          return;
        }
        try {
          results[index] = await tasks[index]();
        } catch (error) {
          if (!hasError) {
            firstError = error;
            hasError = true;
          }
          onTaskError?.(error, index);
          if (errorMode === "stop") {
            return;
          }
        }
      }
    })();
  }

  await Promise.allSettled(workers);
  return { results, firstError, hasError };
}
