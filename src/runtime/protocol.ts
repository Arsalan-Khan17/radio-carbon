export type ValueKind = 'text' | 'string' | 'number' | 'boolean' | 'nullish' | 'object';
export type LogLevel = 'log' | 'info' | 'warn' | 'error' | 'debug';

export interface Part {
  text: string;
  kind: ValueKind;
}

export interface RunFailure {
  name: string;
  message: string;
  /** radiocarbon's stable error code, when the error is a CarbonError. */
  code?: string;
  line?: number;
}

export type WorkerRequest = {
  type: 'run';
  code: string;
  /** Side-effect modules the code imports, by specifier. null: the package has no such module. */
  modules: Record<string, string | null>;
};

export type WorkerEvent =
  | { type: 'ready' }
  | { type: 'started' }
  | { type: 'log'; level: LogLevel; parts: Part[] }
  | { type: 'truncated' }
  | { type: 'done'; ms: number; engine: string; error?: RunFailure };

/** Page to sandbox frame. */
export type HostRequest = { type: 'run'; request: WorkerRequest } | { type: 'kill' };
