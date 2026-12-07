import { inspect } from "node:util";
import { HttpResponse, http } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loginUser } from "@/common/utils/urlUtils";
import { testServer } from "@/mocks/testServer";
import { trackLoginRedirect } from "@/observability/browser";
import { FetchNetworkError, FetchResponseParseError } from "./errors";
import { get, post } from "./index";

vi.mock("@/common/utils/urlUtils", () => ({ loginUser: vi.fn() }));
vi.mock("@/observability/browser", () => ({ trackLoginRedirect: vi.fn() }));

const leaderId = "leader_ref_9KLMNOP";
const endpoint = `/syk/dialogmoter/api/arbeidsgiver/${leaderId}?fnr=01017012345`;
const normalizedEndpoint =
  "/syk/dialogmoter/api/arbeidsgiver/{narmestelederid}";

describe("safe fetch errors", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("kaster HTTP-feil uten rå URL, statusText eller responsbody", async () => {
    const responseBody = "backend body ola-nordmann 975289753";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(responseBody, {
          status: 500,
          statusText: "Secret upstream detail",
        }),
      ),
    );

    const error = await get(endpoint).catch((caught) => caught as Error);

    expect(error).toBeInstanceOf(Error);
    if (!(error instanceof Error)) throw new Error("Expected Error");
    expect(error.message).toBe(
      `Request failed: method=GET endpoint=${normalizedEndpoint} status=500`,
    );
    expect(error.message).not.toMatch(
      /leader_ref|01017012345|ola-nordmann|975289753|Secret upstream detail/,
    );
  });

  it("kaster en normalisert nettverksfeil", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error(`Failed for ${leaderId}`)),
    );

    const error = await get(endpoint).catch((caught: unknown) => caught);
    expect(error).not.toHaveProperty("cause");
    expect(inspect(error, { depth: 10 })).not.toContain(leaderId);
    expect(error).toEqual(
      expect.objectContaining({
        failureReason: "network",
        name: new FetchNetworkError().name,
        message: `Network request failed: method=GET endpoint=${normalizedEndpoint}`,
      }),
    );
  });

  it("bevarer AbortError uten å gjøre den om til en nettverksfeil", async () => {
    const abortError = new DOMException(
      `Request avbrutt for ${leaderId}`,
      "AbortError",
    );
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortError));

    const error = await get(endpoint).catch((caught) => caught);

    expect(error).toBe(abortError);
    expect(error).toEqual(
      expect.objectContaining({
        name: "AbortError",
      }),
    );
  });

  it("sender AbortSignal videre til fetch", async () => {
    const signal = new AbortController().signal;
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await post("/syk/dialogmoter/api/tiltakspakker/vurdering", undefined, {
      signal,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/syk/dialogmoter/api/tiltakspakker/vurdering",
      expect.objectContaining({ signal }),
    );
  });

  it("does not follow a redirect when the request forbids redirects", async () => {
    const requestPaths: string[] = [];
    testServer.use(
      http.post("*/redirect", ({ request }) => {
        requestPaths.push(new URL(request.url).pathname);
        return HttpResponse.redirect(new URL("/target", request.url), 307);
      }),
      http.post("*/target", ({ request }) => {
        requestPaths.push(new URL(request.url).pathname);
        return HttpResponse.json({});
      }),
    );

    await expect(
      post("/redirect", { orgnumre: ["123456789"] }, { redirect: "error" }),
    ).rejects.toMatchObject({ name: "FetchNetworkError" });
    expect(requestPaths).toEqual(["/redirect"]);
  });

  it("kaster en normalisert parsefeil uten responsinnhold", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response("ola-nordmann 01017012345", { status: 200 }),
        ),
    );

    const error = await get(endpoint).catch((caught: unknown) => caught);
    expect(error).not.toHaveProperty("cause");
    expect(inspect(error, { depth: 10 })).not.toMatch(
      /ola-nordmann|01017012345/,
    );
    expect(error).toEqual(
      expect.objectContaining({
        failureReason: "invalid_json",
        name: new FetchResponseParseError().name,
        message: `Response parsing failed: method=GET endpoint=${normalizedEndpoint}`,
      }),
    );
  });

  it.each(["json", "arraybuffer"] as const)(
    "skiller %s body-read-feil fra ugyldig JSON uten rå feildetaljer",
    async (responseType) => {
      const response = new Response(undefined, { status: 200 });
      vi.spyOn(
        response,
        responseType === "json" ? "text" : "arrayBuffer",
      ).mockRejectedValue(
        new Error(`Kunne ikke lese ola-nordmann 01017012345 fra ${endpoint}`),
      );
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));

      const error = await get(endpoint, { responseType }).catch(
        (caught: unknown) => caught,
      );

      expect(error).not.toHaveProperty("cause");
      expect(inspect(error, { depth: 10 })).not.toMatch(
        /leader_ref|01017012345|ola-nordmann/,
      );
      expect(error).toEqual(
        expect.objectContaining({
          failureReason: "body_read",
          name: new FetchResponseParseError().name,
          message: `Response parsing failed: method=GET endpoint=${normalizedEndpoint}`,
        }),
      );
      expect(JSON.stringify(error)).not.toMatch(
        /leader_ref|01017012345|ola-nordmann/,
      );
    },
  );

  it("bevarer AbortError som oppstår under lesing av responsbody", async () => {
    const abortError = new DOMException(
      `Lesing avbrutt for ola-nordmann 01017012345`,
      "AbortError",
    );
    const response = new Response(undefined, { status: 200 });
    vi.spyOn(response, "text").mockRejectedValue(abortError);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));

    const error = await get(endpoint).catch((caught) => caught);

    expect(error).toBe(abortError);
  });

  it("sender til innlogging og holder forespørselen ventende ved 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(undefined, { status: 401 })),
    );

    const outcome = await Promise.race([
      get(endpoint).then(
        () => "resolved",
        () => "rejected",
      ),
      new Promise((resolve) => setTimeout(() => resolve("pending"), 0)),
    ]);

    expect(outcome).toBe("pending");
    expect(loginUser).toHaveBeenCalledOnce();
    expect(trackLoginRedirect).toHaveBeenCalledWith(endpoint);
  });
});
