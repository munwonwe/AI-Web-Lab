import { useEffect, useState } from "react";
import { data } from "../content.ts";
import type { PublicContent } from "../../shared/contracts.ts";

export const apiMode = import.meta.env.MODE === "fullstack";

export async function api<Response>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<Response> {
  const { body, ...request } = options;
  const response = await fetch(import.meta.env.BASE_URL + "api" + path, {
    ...request,
    credentials: "same-origin",
    cache: "no-store",
    ...(body === undefined
      ? {}
      : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error?.message ?? "서버 요청에 실패했습니다.");
  }
  return response.status === 204 ? (undefined as Response) : response.json();
}

const pending: PublicContent = {
  profile: data.profile,
  settings: data.settings as PublicContent["settings"],
  posts: [],
  categories: [],
};

export function useSiteContent() {
  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState(
    apiMode ? pending : (data as PublicContent),
  );
  const [state, setState] = useState<"loading" | "ready" | "error">(
    apiMode ? "loading" : "ready",
  );
  useEffect(() => {
    if (!apiMode) return;
    const controller = new AbortController();
    api<PublicContent>("/content", { signal: controller.signal }).then(
      (content) => {
        if (controller.signal.aborted) return;
        setSnapshot(content);
        setState("ready");
      },
      () => {
        if (controller.signal.aborted) return;
        setSnapshot(pending);
        setState("error");
      },
    );
    return () => controller.abort();
  }, [revision]);

  return {
    ...snapshot,
    contentState: state,
    reloadContent: () => {
      setState("loading");
      setRevision((value) => value + 1);
    },
  };
}
