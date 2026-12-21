import type { Handler, HandlerEvent } from "@netlify/functions";

// Called server-side because TinyURL's API only allows browser requests from tinyurl.com,
// and so the API token stays out of the public JS bundle.
const TINYURL_CREATE_URL = "https://api.tinyurl.com/create";

// Synchronous Netlify functions are killed at ~10s; abort first so we can return a readable error.
const REQUEST_TIMEOUT_MS = 8000;

const json = (statusCode: number, body: unknown) => ({
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
});

type TinyUrlBody = {
    data?: { tiny_url?: string };
    code?: number;
    errors?: string[];
};

const handler: Handler = async (event: HandlerEvent) => {
    if (event.httpMethod !== "POST") {
        return json(405, { error: "Method not allowed." });
    }

    const apiToken = process.env.TINYURL_API_TOKEN;
    if (!apiToken) {
        console.error("TINYURL_API_TOKEN is not set.");
        return json(500, { error: "Link shortening is not configured." });
    }

    let longUrl: URL;
    try {
        longUrl = new URL(JSON.parse(event.body || "{}").url);
    } catch {
        return json(400, { error: "A valid url is required." });
    }

    // Only shorten links to this site's results page, so the endpoint can't be used
    // as a free shortener for arbitrary URLs on our TinyURL quota.
    const host = event.headers.host;
    if (!host || longUrl.host !== host || longUrl.pathname !== "/results") {
        return json(400, { error: "Only Pretty Tickets links can be shortened." });
    }

    let response: Response;
    try {
        response = await fetch(TINYURL_CREATE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiToken}`,
            },
            body: JSON.stringify({ url: longUrl.toString() }),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
    } catch (err) {
        console.error("TinyURL request failed:", err);
        return json(502, { error: "Couldn't create a TinyURL. Please try again." });
    }

    const data = (await response.json().catch(() => ({}))) as TinyUrlBody;
    const tinyUrl = data.data?.tiny_url;

    if (!response.ok || !tinyUrl) {
        // Full details go to the Netlify function log only.
        console.error(`TinyURL returned ${response.status}:`, JSON.stringify(data));
        return json(502, { error: "Couldn't create a TinyURL. Please try again." });
    }

    return json(200, { tinyUrl });
};

export { handler };
