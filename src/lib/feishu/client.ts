import * as lark from "@larksuiteoapi/node-sdk";

let client: lark.Client | null = null;

export function getFeishuClient(): lark.Client {
  if (client) return client;

  const appId = process.env.FEISHU_APP_ID?.trim();
  const appSecret = process.env.FEISHU_APP_SECRET?.trim();
  if (!appId || !appSecret) {
    throw new Error("FEISHU_APP_ID and FEISHU_APP_SECRET are required");
  }

  client = new lark.Client({
    appId,
    appSecret,
    disableTokenCache: false,
  });
  return client;
}
