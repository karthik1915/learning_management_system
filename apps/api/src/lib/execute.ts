export interface Judge0Config {
  baseUrl: string;
  apiKey?: string;
  apiKeyHeader?: string; // e.g. "X-Auth-Token" or "X-RapidAPI-Key"
  rapidApiHost?: string;
  pollIntervalMs?: number;
  maxPollAttempts?: number;
}

export interface Judge0SubmissionRequest {
  source_code: string;
  language_id: number;
  stdin?: string;
  expected_output?: string;
  cpu_time_limit?: number;
  wall_time_limit?: number;
  memory_limit?: number;
  callback_url?: string;
}

export interface Judge0SubmissionResult {
  token: string;
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  exit_code: number | null;
  exit_signal: number | null;
  time: string | null;
  memory: number | null;
  status: {
    id: number;
    description: string;
  };
}

export class Judge0Error extends Error {
  readonly statusCode: number;
  readonly details: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.name = "Judge0Error";
    this.statusCode = statusCode;
    this.details = details;
  }
}

function encodeBase64(value: string): string {
  return Buffer.from(value, "utf8").toString("base64");
}

function decodeBase64(value: string | null | undefined): string | null {
  if (!value) return null;
  return Buffer.from(value, "base64").toString("utf8");
}

function normalizeSubmission(
  raw: Judge0SubmissionResult,
): Judge0SubmissionResult {
  return {
    ...raw,
    stdout: decodeBase64(raw.stdout),
    stderr: decodeBase64(raw.stderr),
    compile_output: decodeBase64(raw.compile_output),
    message: decodeBase64(raw.message),
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createJudge0Client(config: Judge0Config) {
  const baseUrl = config.baseUrl.replace(/\/$/, "");
  const pollIntervalMs = config.pollIntervalMs ?? 350;
  const maxPollAttempts = config.maxPollAttempts ?? 30;

  function buildHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (config.apiKey) {
      headers[config.apiKeyHeader ?? "X-Auth-Token"] = config.apiKey;
    }
    if (config.rapidApiHost) {
      headers["X-RapidAPI-Host"] = config.rapidApiHost;
    }
    return headers;
  }

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        ...buildHeaders(),
        ...init?.headers,
      },
    });

    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }

    if (!res.ok) {
      const msg =
        typeof parsed === "object" && parsed !== null && "error" in parsed
          ? String((parsed as { error: unknown }).error)
          : text || `Judge0 request failed (${res.status})`;
      throw new Judge0Error(res.status, msg, parsed);
    }

    return parsed as T;
  }

  return {
    /** Create a submission and receive its token immediately */
    async createSubmission(
      input: Judge0SubmissionRequest,
    ): Promise<{ token: string }> {
      const payload = {
        ...input,
        source_code: encodeBase64(input.source_code),
        stdin:
          input.stdin !== undefined ? encodeBase64(input.stdin) : undefined,
        expected_output:
          input.expected_output !== undefined
            ? encodeBase64(input.expected_output)
            : undefined,
      };

      return request<{ token: string }>("/submissions?base64_encoded=true", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },

    /** Fetch a single submission by token */
    async getSubmission(token: string): Promise<Judge0SubmissionResult> {
      const params = new URLSearchParams({
        base64_encoded: "true",
        fields: [
          "token",
          "stdout",
          "stderr",
          "compile_output",
          "message",
          "exit_code",
          "exit_signal",
          "time",
          "memory",
          "status",
        ].join(","),
      });

      const raw = await request<Judge0SubmissionResult>(
        `/submissions/${encodeURIComponent(token)}?${params.toString()}`,
      );
      return normalizeSubmission(raw);
    },

    /** Poll until Judge0 finishes (status.id > 2) or max attempts is reached */
    async waitForSubmission(token: string): Promise<Judge0SubmissionResult> {
      for (let attempt = 0; attempt < maxPollAttempts; attempt++) {
        const result = await this.getSubmission(token);
        // 1 = In Queue, 2 = Processing
        if (result.status.id !== 1 && result.status.id !== 2) {
          return result;
        }
        await sleep(pollIntervalMs);
      }

      throw new Judge0Error(408, "Judge0 execution timed out while polling");
    },

    /** Convenience helper: submit and wait for final result */
    async runAndWait(
      input: Judge0SubmissionRequest,
    ): Promise<Judge0SubmissionResult> {
      const { token } = await this.createSubmission(input);
      return this.waitForSubmission(token);
    },
  };
}

// Singleton instance configured from server env
export const judge0Api = createJudge0Client({
  baseUrl: process.env.JUDGE0_URL ?? "http://localhost:2358",
  apiKey: process.env.JUDGE0_API_KEY,
  apiKeyHeader: process.env.JUDGE0_API_KEY_HEADER ?? "X-Auth-Token",
  rapidApiHost: process.env.JUDGE0_RAPIDAPI_HOST,
});

export type Judge0Client = ReturnType<typeof createJudge0Client>;
