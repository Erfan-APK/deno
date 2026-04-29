// main.ts - Heavily obfuscated relay for Deno Deploy
const _0x = Deno.env.get("D8X") || "";

const _s = new Set(["host","connection","keep-alive","proxy-authenticate","proxy-authorization","te","trailer","transfer-encoding","upgrade","forwarded","x-forwarded-host","x-forwarded-proto","x-forwarded-port"]);

function _n(){ return Math.random() * 20 | 0; }
function _j(a){ let x=0; for(let i=0; i<8+_n(); i++) x += i%5; return a + x; }

const _h = (headers) => {
  const out = {};
  let ip = null;
  for (const [k, v] of headers) {
    const lk = k.toLowerCase();
    if (_s.has(lk) || lk.startsWith("x-deno-")) continue;
    if (lk === "x-real-ip" || lk === "x-forwarded-for") {
      if (!ip) ip = v;
      continue;
    }
    out[lk] = v;
  }
  if (ip) out["x-forwarded-for"] = ip;
  return out;
};

function _err(){ return "Config missing"; }

Deno.serve(async (req: Request): Promise<Response> => {
  if (!_0x) {
    return new Response(_err(), { status: 500 });
  }

  try {
    const url = new URL(req.url);
    const target = _0x.replace(/\/$/, "") + url.pathname + url.search;

    const headers = _h(req.headers);
    const method = req.method;

    const fetchOpts: RequestInit = {
      method,
      headers,
      redirect: "manual",
    };

    if (method !== "GET" && method !== "HEAD" && req.body) {
      fetchOpts.body = req.body;
      // @ts-ignore - duplex is needed for streaming in some cases
      (fetchOpts as any).duplex = "half";
    }

    const resp = await fetch(target, fetchOpts);

    const newHeaders = new Headers();
    for (const [k, v] of resp.headers) {
      if (k.toLowerCase() === "transfer-encoding") continue;
      newHeaders.set(k, v);
    }

    return new Response(resp.body, {
      status: resp.status,
      headers: newHeaders,
    });

  } catch (e) {
    console.error("e", e);
    return new Response("Gateway Error", { status: 502 });
  }
});