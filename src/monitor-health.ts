/**
 * monitor.wagaya.org 向けの共通ヘルスチェック規格（Monitor Health Check Protocol v1）に
 * 沿ったレスポンスを返す。仕様: https://github.com/onishi/monitor/blob/main/SPEC.md#22
 *
 * - web: D1への疎通確認（動物園マスタが1件以上読めるか）
 * - batch: 毎日18:00 UTCのスクレイピングCronの園ごとの最新結果（animal_scrape_results）。
 *   last_success_at はいずれかの園で最後に成功した時刻で、Cron が止まったことは
 *   Monitor 側が expected_interval_sec と比べて検知する。
 */

import { isServerErrorMessage } from "./scraper";

interface ZooScrapeRow {
  zoo_id: string;
  scraped_at: string;
  error: string | null;
  last_success_at: string | null;
}

/** 毎日の Cron 1 回分の取りこぼしは許し、2 回続けて成功していない園を問題とみなす。 */
const STALE_AFTER_MS = 48 * 60 * 60 * 1000;

export async function checkHealth(db: D1Database): Promise<Response> {
  const now = new Date().toISOString();

  let webStatus: "ok" | "critical" = "ok";
  let webMessage = "D1への疎通に成功";
  try {
    const row = await db.prepare("SELECT COUNT(*) AS count FROM zoo_animals").first<{ count: number }>();
    if (!row) throw new Error("クエリ結果が空です");
  } catch (err) {
    webStatus = "critical";
    webMessage = `D1への疎通に失敗: ${err instanceof Error ? err.message : String(err)}`;
  }

  let batchStatus: "ok" | "warning" | "critical" = "critical";
  let batchMessage = "スクレイピング結果が見つかりません";
  let lastSuccessAt: string | undefined;
  try {
    // 結果は園ごとに 1 行（最新の回で上書き）。全園を見て判定する。
    const rows =
      (
        await db
          .prepare("SELECT zoo_id, scraped_at, error, last_success_at FROM animal_scrape_results")
          .all<ZooScrapeRow>()
      ).results ?? [];

    if (rows.length > 0) {
      const nowMs = Date.parse(now);
      const total = rows.length;
      const errored = rows.filter((row) => row.error !== null).map((row) => row.zoo_id);
      const staleRows = rows.filter(
        (row) => !row.last_success_at || nowMs - Date.parse(row.last_success_at) > STALE_AFTER_MS
      );
      const stale = staleRows.map((row) => row.zoo_id);
      const successTimes = rows.flatMap((row) => (row.last_success_at ? [Date.parse(row.last_success_at)] : []));
      if (successTimes.length > 0) {
        lastSuccessAt = new Date(Math.max(...successTimes)).toISOString();
      }

      // 取得元サーバーの 5xx はこちらでは直せないので critical にしない。
      // 全園が止まっていても、すべて 5xx なら warning に留める。
      if (stale.length === total && staleRows.some((row) => !isServerErrorMessage(row.error))) {
        batchStatus = "critical";
        batchMessage = `${total}件すべてで48時間以上成功していません`;
      } else if (stale.length > 0 || errored.length > 0) {
        batchStatus = "warning";
        const parts = [];
        if (errored.length > 0) parts.push(`直近エラー: ${errored.join(", ")}`);
        if (stale.length > 0) parts.push(`48時間以上成功なし: ${stale.join(", ")}`);
        batchMessage = `${total}件中 ${parts.join(" / ")}`;
      } else {
        batchStatus = "ok";
        batchMessage = `${total}件の動物園で成功`;
      }
    }
  } catch (err) {
    batchStatus = "critical";
    batchMessage = `スクレイピング結果の取得に失敗: ${err instanceof Error ? err.message : String(err)}`;
  }

  const statuses = [webStatus, batchStatus];
  const overall = statuses.includes("critical") ? "critical" : statuses.includes("warning") ? "warning" : "ok";

  const body = {
    protocol_version: "1.0",
    service: { id: "kinki-zoo", name: "kinki-zoo", environment: "production" },
    generated_at: now,
    status: overall,
    checks: [
      {
        id: "web-root",
        type: "web",
        name: "D1疎通確認",
        status: webStatus,
        message: webMessage,
        checked_at: now,
      },
      {
        id: "scrape-batch",
        type: "batch",
        name: "動物園スクレイピング（毎日18:00 UTC）",
        status: batchStatus,
        message: batchMessage,
        ...(lastSuccessAt ? { last_success_at: lastSuccessAt } : {}),
        expected_interval_sec: 86400,
        checked_at: now,
      },
    ],
    alert_urls: [
      {
        label: "スクレイピング状況（管理画面）",
        url: "https://kinki-zoo.wagaya.org/admin/scrape-health",
      },
      {
        label: "Cloudflare Workers ダッシュボード",
        url: "https://dash.cloudflare.com/?to=/:account/workers/services/view/kinki-zoo",
      },
      { label: "GitHub リポジトリ", url: "https://github.com/onishi/kinki-zoo" },
      { label: "Claude Code で直す", url: "https://claude.ai/code?prompt=%E7%9B%A3%E8%A6%96%E3%81%A7%E7%95%B0%E5%B8%B8%E3%81%8C%E5%87%BA%E3%81%A6%E3%81%84%E3%81%BE%E3%81%99%E3%80%82%E5%8E%9F%E5%9B%A0%E3%82%92%E8%AA%BF%E3%81%B9%E3%81%A6%E7%9B%B4%E3%81%97%E3%81%A6&repositories=onishi/kinki-zoo&environment=dev" },
    ],
  };

  return Response.json(body, { status: 200 });
}
