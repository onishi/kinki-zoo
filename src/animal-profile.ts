// 種ごとのプロフィール（数値データ・日本語解説・保全状況）。
// 設計は docs/animal-profile-design.md を参照。

export type MeasurementMetric =
  | "head_body_length"
  | "tail_length"
  | "shoulder_height"
  | "height"
  | "total_length"
  | "wingspan"
  | "carapace_length"
  | "weight"
  | "lifespan"
  | "gestation_period"
  | "incubation_period"
  | "litter_size";

export type MeasurementUnit = "cm" | "kg" | "year" | "day" | "count";
export type MeasurementSex = "any" | "male" | "female";
export type MeasurementContext = "any" | "wild" | "captive";
export type DietType = "carnivore" | "herbivore" | "omnivore" | "insectivore" | "piscivore" | "other";
export type ActivityPattern = "diurnal" | "nocturnal" | "crepuscular" | "cathemeral";
export type SocialStructure = "solitary" | "pair" | "group" | "colony";
export type IucnStatus = "EX" | "EW" | "CR" | "EN" | "VU" | "NT" | "LC" | "DD" | "NE";
export type CitesAppendix = "I" | "II" | "III";
export type AnimalProfileStatus = "draft" | "reviewed" | "published" | "rejected";
export type AiReviewVerdict = "approve" | "hold";

export interface AnimalMeasurement {
  metric: MeasurementMetric;
  sex: MeasurementSex;
  context: MeasurementContext;
  min: number | null;
  max: number | null;
  unit: MeasurementUnit;
  note?: string;
}

export interface AnimalProfileSource {
  title?: string;
  url: string;
  publisher?: string;
}

export interface AnimalProfileContent {
  scientificName?: string;
  englishName?: string;
  summary?: string;
  description?: string;
  habitat?: string;
  distributionRegions: DistributionRegion[];
  diet?: string;
  dietType?: DietType;
  activityPattern?: ActivityPattern;
  socialStructure?: SocialStructure;
  viewingTips?: string;
  trivia?: string;
  iucnStatus?: IucnStatus;
  iucnAssessedYear?: number;
  moeRedlistCategory?: string;
  citesAppendix?: CitesAppendix;
  measurements: AnimalMeasurement[];
  sources: AnimalProfileSource[];
}

export interface AnimalProfileAiReview {
  verdict: AiReviewVerdict;
  issues: string[];
  model?: string;
  reviewedAt?: string;
}

export interface AnimalProfile extends AnimalProfileContent {
  animalId: string;
  status: AnimalProfileStatus;
  model?: string;
  generatedAt?: string;
  reviewedAt?: string;
  aiReview?: AnimalProfileAiReview;
  /** 作り直す前の AI レビューの error の指摘。次のレビューで直ったか確かめる。 */
  previousReviewIssues: string[];
  aiFixAttempts: number;
  updatedAt: string;
}

export interface MetricDefinition {
  label: string;
  unit: MeasurementUnit;
}

// 表示順はこの定義順。
export const METRIC_DEFINITIONS: Record<MeasurementMetric, MetricDefinition> = {
  head_body_length: { label: "頭胴長", unit: "cm" },
  tail_length: { label: "尾長", unit: "cm" },
  shoulder_height: { label: "肩高", unit: "cm" },
  height: { label: "体高・身長", unit: "cm" },
  total_length: { label: "全長", unit: "cm" },
  wingspan: { label: "翼開長", unit: "cm" },
  carapace_length: { label: "甲長", unit: "cm" },
  weight: { label: "体重", unit: "kg" },
  lifespan: { label: "寿命", unit: "year" },
  gestation_period: { label: "妊娠期間", unit: "day" },
  incubation_period: { label: "抱卵期間", unit: "day" },
  litter_size: { label: "産子数・産卵数", unit: "count" },
};

export const MEASUREMENT_METRICS = Object.keys(METRIC_DEFINITIONS) as MeasurementMetric[];

export const SEX_LABELS: Record<MeasurementSex, string> = { any: "", male: "オス", female: "メス" };
export const CONTEXT_LABELS: Record<MeasurementContext, string> = { any: "", wild: "野生", captive: "飼育下" };

export const DIET_TYPE_LABELS: Record<DietType, string> = {
  carnivore: "肉食",
  herbivore: "草食",
  omnivore: "雑食",
  insectivore: "昆虫食",
  piscivore: "魚食",
  other: "その他",
};

export const ACTIVITY_PATTERN_LABELS: Record<ActivityPattern, string> = {
  diurnal: "昼行性",
  nocturnal: "夜行性",
  crepuscular: "薄明薄暮性",
  cathemeral: "昼夜とも活動",
};

export const SOCIAL_STRUCTURE_LABELS: Record<SocialStructure, string> = {
  solitary: "単独",
  pair: "ペア",
  group: "群れ",
  colony: "コロニー",
};

export const IUCN_STATUS_LABELS: Record<IucnStatus, string> = {
  EX: "絶滅",
  EW: "野生絶滅",
  CR: "深刻な危機",
  EN: "危機",
  VU: "危急",
  NT: "準絶滅危惧",
  LC: "低懸念",
  DD: "情報不足",
  NE: "未評価",
};

export const DISTRIBUTION_REGION_LABELS = {
  japan: "日本",
  asia: "アジア",
  europe: "ヨーロッパ",
  africa: "アフリカ",
  north_america: "北アメリカ",
  south_america: "南アメリカ",
  oceania: "オセアニア",
  antarctica: "南極",
  ocean: "海洋",
  domestic: "家畜・飼育品種",
} as const;

export type DistributionRegion = keyof typeof DISTRIBUTION_REGION_LABELS;

export const PROFILE_STATUS_LABELS: Record<AnimalProfileStatus, string> = {
  draft: "下書き",
  reviewed: "確認済み",
  published: "公開",
  rejected: "却下",
};

function pickEnum<T extends string>(value: unknown, labels: Record<T, unknown>): T | undefined {
  return typeof value === "string" && value in labels ? (value as T) : undefined;
}

function cleanText(value: unknown, maxLength = 2000): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : undefined;
}

// 検索グラウンディングの出典番号（「〜である [1, 3]。」の [1, 3]）。出典は sources に別に持つので本文からは消す。
const CITATION_MARKER = /\s*\[\d+(?:\s*,\s*\d+)*\]/g;

/** 解説などの文章。出典番号を除いてから cleanText する。 */
function cleanProse(value: unknown, maxLength = 2000): string | undefined {
  return cleanText(typeof value === "string" ? value.replace(CITATION_MARKER, "") : value, maxLength);
}

function cleanNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number(String(value).replace(/,/g, ""));
  return Number.isFinite(num) && num > 0 ? num : null;
}

function cleanUrl(value: unknown): string | undefined {
  const text = cleanText(value, 1000);
  if (!text) return undefined;
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

// 「成体」だけの注記は情報がない（成体の値だけを入れるよう指示したら、全行に付けてくることがある）。
const ADULT_ONLY_NOTE = /^(?:一般的な)?成体(?:の(?:体重|甲長|体長|全長|頭胴長|体高|肩高|尾長|翼開長))?\s*(?:[（(](?:cm|kg)[)）])?$/;

function cleanMeasurementNote(value: unknown): string | undefined {
  const note = cleanProse(value, 200);
  return note && ADULT_ONLY_NOTE.test(note) ? undefined : note;
}

export function sanitizeMeasurements(values: unknown): AnimalMeasurement[] {
  if (!Array.isArray(values)) return [];
  const byKey = new Map<string, AnimalMeasurement>();
  for (const value of values) {
    if (!value || typeof value !== "object") continue;
    const item = value as Record<string, unknown>;
    const metric = pickEnum(item.metric, METRIC_DEFINITIONS);
    if (!metric) continue;
    let min = cleanNumber(item.min);
    let max = cleanNumber(item.max);
    if (min === null && max === null) continue;
    if (min !== null && max !== null && min > max) [min, max] = [max, min];
    const measurement: AnimalMeasurement = {
      metric,
      sex: pickEnum(item.sex, SEX_LABELS) ?? "any",
      context: pickEnum(item.context, CONTEXT_LABELS) ?? "any",
      min,
      max,
      // 単位は metric ごとに固定。入力値の unit は信用しない。
      unit: METRIC_DEFINITIONS[metric].unit,
      note: cleanMeasurementNote(item.note),
    };
    byKey.set(`${measurement.metric}|${measurement.sex}|${measurement.context}`, measurement);
  }
  return sortMeasurements([...byKey.values()]);
}

export function sortMeasurements(measurements: AnimalMeasurement[]): AnimalMeasurement[] {
  const sexOrder: MeasurementSex[] = ["any", "male", "female"];
  const contextOrder: MeasurementContext[] = ["any", "wild", "captive"];
  return [...measurements].sort(
    (a, b) =>
      MEASUREMENT_METRICS.indexOf(a.metric) - MEASUREMENT_METRICS.indexOf(b.metric) ||
      contextOrder.indexOf(a.context) - contextOrder.indexOf(b.context) ||
      sexOrder.indexOf(a.sex) - sexOrder.indexOf(b.sex)
  );
}

export function sanitizeSources(values: unknown): AnimalProfileSource[] {
  if (!Array.isArray(values)) return [];
  const byUrl = new Map<string, AnimalProfileSource>();
  for (const value of values) {
    if (!value || typeof value !== "object") continue;
    const item = value as Record<string, unknown>;
    const url = cleanUrl(item.url);
    if (!url) continue;
    byUrl.set(url, { url, title: cleanText(item.title, 300), publisher: cleanText(item.publisher, 100) });
  }
  return [...byUrl.values()].slice(0, 20);
}

export function sanitizeProfileContent(value: unknown): AnimalProfileContent {
  const item = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const year = cleanNumber(item.iucnAssessedYear);
  const regions = Array.isArray(item.distributionRegions)
    ? [...new Set(item.distributionRegions.filter((region): region is DistributionRegion =>
        typeof region === "string" && region in DISTRIBUTION_REGION_LABELS
      ))]
    : [];
  return {
    scientificName: cleanText(item.scientificName, 200),
    englishName: cleanText(item.englishName, 200),
    summary: cleanProse(item.summary, 300),
    description: cleanProse(item.description, 2000),
    habitat: cleanProse(item.habitat, 500),
    distributionRegions: regions,
    diet: cleanProse(item.diet, 500),
    dietType: pickEnum(item.dietType, DIET_TYPE_LABELS),
    activityPattern: pickEnum(item.activityPattern, ACTIVITY_PATTERN_LABELS),
    socialStructure: pickEnum(item.socialStructure, SOCIAL_STRUCTURE_LABELS),
    viewingTips: cleanProse(item.viewingTips, 500),
    trivia: cleanProse(item.trivia, 500),
    iucnStatus: pickEnum(item.iucnStatus, IUCN_STATUS_LABELS),
    iucnAssessedYear: year && year >= 1960 && year <= 2100 ? Math.floor(year) : undefined,
    moeRedlistCategory: cleanText(item.moeRedlistCategory, 50),
    citesAppendix: pickEnum(item.citesAppendix, { I: "I", II: "II", III: "III" }),
    measurements: sanitizeMeasurements(item.measurements),
    sources: sanitizeSources(item.sources),
  };
}

// ---------- D1 ----------

interface AnimalProfileRow {
  animal_id: string;
  scientific_name: string | null;
  english_name: string | null;
  summary: string | null;
  description: string | null;
  habitat: string | null;
  distribution_regions: string | null;
  diet: string | null;
  diet_type: string | null;
  activity_pattern: string | null;
  social_structure: string | null;
  viewing_tips: string | null;
  trivia: string | null;
  iucn_status: string | null;
  iucn_assessed_year: number | null;
  moe_redlist_category: string | null;
  cites_appendix: string | null;
  status: AnimalProfileStatus;
  model: string | null;
  generated_at: string | null;
  reviewed_at: string | null;
  ai_review_verdict: AiReviewVerdict | null;
  ai_review_issues: string | null;
  ai_review_model: string | null;
  ai_reviewed_at: string | null;
  ai_fix_attempts: number;
  updated_at: string;
}

interface AnimalMeasurementRow {
  animal_id: string;
  metric: string;
  sex: string;
  context: string;
  min_value: number | null;
  max_value: number | null;
  note: string | null;
}

interface AnimalProfileSourceRow {
  animal_id: string;
  title: string | null;
  url: string;
  publisher: string | null;
}

function parseJsonArray(value: string | null): unknown[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function rowToProfile(
  row: AnimalProfileRow,
  measurementRows: AnimalMeasurementRow[],
  sourceRows: AnimalProfileSourceRow[]
): AnimalProfile {
  const content = sanitizeProfileContent({
    scientificName: row.scientific_name,
    englishName: row.english_name,
    summary: row.summary,
    description: row.description,
    habitat: row.habitat,
    distributionRegions: parseJsonArray(row.distribution_regions),
    diet: row.diet,
    dietType: row.diet_type,
    activityPattern: row.activity_pattern,
    socialStructure: row.social_structure,
    viewingTips: row.viewing_tips,
    trivia: row.trivia,
    iucnStatus: row.iucn_status,
    iucnAssessedYear: row.iucn_assessed_year,
    moeRedlistCategory: row.moe_redlist_category,
    citesAppendix: row.cites_appendix,
    measurements: measurementRows.map((m) => ({
      metric: m.metric,
      sex: m.sex,
      context: m.context,
      min: m.min_value,
      max: m.max_value,
      note: m.note,
    })),
    sources: sourceRows,
  });
  const reviewIssues = parseJsonArray(row.ai_review_issues).filter((issue): issue is string => typeof issue === "string");
  return {
    ...content,
    animalId: row.animal_id,
    status: row.status,
    model: row.model ?? undefined,
    generatedAt: row.generated_at ?? undefined,
    reviewedAt: row.reviewed_at ?? undefined,
    aiReview: row.ai_review_verdict
      ? {
          verdict: row.ai_review_verdict,
          issues: reviewIssues,
          model: row.ai_review_model ?? undefined,
          reviewedAt: row.ai_reviewed_at ?? undefined,
        }
      : undefined,
    // 作り直すと判定は消えるが指摘は残している（saveAnimalProfile）。
    previousReviewIssues: row.ai_review_verdict ? [] : reviewIssues.filter((issue) => !isMinorIssue(issue)),
    aiFixAttempts: row.ai_fix_attempts,
    updatedAt: row.updated_at,
  };
}

const PROFILE_COLUMNS = `animal_id, scientific_name, english_name, summary, description, habitat,
  distribution_regions, diet, diet_type, activity_pattern, social_structure, viewing_tips, trivia,
  iucn_status, iucn_assessed_year, moe_redlist_category, cites_appendix, status, model,
  generated_at, reviewed_at, ai_review_verdict, ai_review_issues, ai_review_model, ai_reviewed_at, ai_fix_attempts, updated_at`;

async function loadProfilesByIds(
  db: D1Database,
  animalIds: string[],
  publishedOnly: boolean
): Promise<Map<string, AnimalProfile>> {
  const profiles = new Map<string, AnimalProfile>();
  if (animalIds.length === 0) return profiles;
  const placeholders = animalIds.map(() => "?").join(", ");
  const statusFilter = publishedOnly ? "AND status = 'published'" : "";
  const [profileResult, measurementResult, sourceResult] = await db.batch([
    db
      .prepare(`SELECT ${PROFILE_COLUMNS} FROM animal_profiles WHERE animal_id IN (${placeholders}) ${statusFilter}`)
      .bind(...animalIds),
    db
      .prepare(
        `SELECT animal_id, metric, sex, context, min_value, max_value, note
         FROM animal_measurements
         WHERE animal_id IN (${placeholders})
         ORDER BY sort_order, id`
      )
      .bind(...animalIds),
    db
      .prepare(
        `SELECT animal_id, title, url, publisher
         FROM animal_profile_sources
         WHERE animal_id IN (${placeholders})
         ORDER BY id`
      )
      .bind(...animalIds),
  ]);
  const measurementRows = (measurementResult.results ?? []) as unknown as AnimalMeasurementRow[];
  const sourceRows = (sourceResult.results ?? []) as unknown as AnimalProfileSourceRow[];
  for (const row of (profileResult.results ?? []) as unknown as AnimalProfileRow[]) {
    profiles.set(
      row.animal_id,
      rowToProfile(
        row,
        measurementRows.filter((m) => m.animal_id === row.animal_id),
        sourceRows.filter((s) => s.animal_id === row.animal_id)
      )
    );
  }
  return profiles;
}

/**
 * プロフィールのテーブルがまだない（マイグレーション 0021 の適用前にデプロイされた）場合の判定。
 * 公開ページはプロフィールなしとして表示を続けられるよう、この場合だけ握りつぶす。
 */
function isMissingProfileTableError(error: unknown): boolean {
  return error instanceof Error && /no such table: animal_(profiles|measurements|profile_sources)/.test(error.message);
}

export async function loadAnimalProfile(
  db: D1Database,
  animalId: string,
  options: { publishedOnly: boolean }
): Promise<AnimalProfile | null> {
  try {
    const profiles = await loadProfilesByIds(db, [animalId], options.publishedOnly);
    return profiles.get(animalId) ?? null;
  } catch (error) {
    if (!options.publishedOnly || !isMissingProfileTableError(error)) throw error;
    console.warn("[profile] animal_profiles table is missing; apply migration 0021");
    return null;
  }
}

export async function saveAnimalProfile(
  db: D1Database,
  animalId: string,
  content: AnimalProfileContent,
  meta: { status: AnimalProfileStatus; model?: string | null; generatedAt?: string | null; aiFixAttempts?: number }
): Promise<void> {
  const now = new Date().toISOString();
  const reviewedAt = meta.status === "reviewed" || meta.status === "published" ? now : null;
  const statements = [
    db
      .prepare(
        `INSERT INTO animal_profiles (
           animal_id, scientific_name, english_name, summary, description, habitat,
           distribution_regions, diet, diet_type, activity_pattern, social_structure, viewing_tips, trivia,
           iucn_status, iucn_assessed_year, moe_redlist_category, cites_appendix, status, model,
           generated_at, reviewed_at, ai_fix_attempts, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (animal_id) DO UPDATE SET
           scientific_name = excluded.scientific_name,
           english_name = excluded.english_name,
           summary = excluded.summary,
           description = excluded.description,
           habitat = excluded.habitat,
           distribution_regions = excluded.distribution_regions,
           diet = excluded.diet,
           diet_type = excluded.diet_type,
           activity_pattern = excluded.activity_pattern,
           social_structure = excluded.social_structure,
           viewing_tips = excluded.viewing_tips,
           trivia = excluded.trivia,
           iucn_status = excluded.iucn_status,
           iucn_assessed_year = excluded.iucn_assessed_year,
           moe_redlist_category = excluded.moe_redlist_category,
           cites_appendix = excluded.cites_appendix,
           status = excluded.status,
           model = COALESCE(excluded.model, animal_profiles.model),
           generated_at = COALESCE(excluded.generated_at, animal_profiles.generated_at),
           reviewed_at = COALESCE(excluded.reviewed_at, animal_profiles.reviewed_at),
           -- 作り直した下書きは AI レビューをやり直す
           ai_review_verdict = CASE WHEN excluded.generated_at IS NULL THEN animal_profiles.ai_review_verdict END,
           -- 指摘は残し、次のレビューで直ったか確かめる（判定が空なら前回の指摘として扱う）
           ai_review_model = CASE WHEN excluded.generated_at IS NULL THEN animal_profiles.ai_review_model END,
           ai_reviewed_at = CASE WHEN excluded.generated_at IS NULL THEN animal_profiles.ai_reviewed_at END,
           ai_fix_attempts = CASE WHEN excluded.generated_at IS NULL THEN animal_profiles.ai_fix_attempts ELSE excluded.ai_fix_attempts END,
           updated_at = excluded.updated_at`
      )
      .bind(
        animalId,
        content.scientificName ?? null,
        content.englishName ?? null,
        content.summary ?? null,
        content.description ?? null,
        content.habitat ?? null,
        JSON.stringify(content.distributionRegions),
        content.diet ?? null,
        content.dietType ?? null,
        content.activityPattern ?? null,
        content.socialStructure ?? null,
        content.viewingTips ?? null,
        content.trivia ?? null,
        content.iucnStatus ?? null,
        content.iucnAssessedYear ?? null,
        content.moeRedlistCategory ?? null,
        content.citesAppendix ?? null,
        meta.status,
        meta.model ?? null,
        meta.generatedAt ?? null,
        reviewedAt,
        meta.aiFixAttempts ?? 0,
        now,
        now
      ),
    db.prepare(`DELETE FROM animal_measurements WHERE animal_id = ?`).bind(animalId),
    db.prepare(`DELETE FROM animal_profile_sources WHERE animal_id = ?`).bind(animalId),
    ...sortMeasurements(content.measurements).map((m, index) =>
      db
        .prepare(
          `INSERT INTO animal_measurements (animal_id, metric, sex, context, min_value, max_value, unit, note, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(animalId, m.metric, m.sex, m.context, m.min, m.max, m.unit, m.note ?? null, index)
    ),
    ...content.sources.map((source) =>
      db
        .prepare(
          `INSERT INTO animal_profile_sources (animal_id, title, url, publisher, accessed_at)
           VALUES (?, ?, ?, ?, ?)`
        )
        .bind(animalId, source.title ?? null, source.url, source.publisher ?? null, now)
    ),
  ];
  await db.batch(statements);
}

export async function updateAnimalProfileStatus(
  db: D1Database,
  animalId: string,
  status: AnimalProfileStatus
): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE animal_profiles
       SET status = ?,
           reviewed_at = CASE WHEN ? IN ('reviewed', 'published') THEN ? ELSE reviewed_at END,
           updated_at = ?
       WHERE animal_id = ?`
    )
    .bind(status, status, now, now, animalId)
    .run();
}

/** AI レビュー待ち（下書きのうち未レビュー）を古い順に返す。 */
export async function loadProfilesForAiReview(db: D1Database, limit: number): Promise<AnimalProfile[]> {
  const result = await db
    .prepare(
      `SELECT animal_id FROM animal_profiles
       WHERE status = 'draft' AND ai_reviewed_at IS NULL
       ORDER BY COALESCE(generated_at, updated_at)
       LIMIT ?`
    )
    .bind(limit)
    .all<{ animal_id: string }>();
  const animalIds = (result.results ?? []).map((row) => row.animal_id);
  const profiles = await loadProfilesByIds(db, animalIds, false);
  return animalIds.flatMap((id) => profiles.get(id) ?? []);
}

/**
 * AI レビューの結果を保存し、approve なら公開する。
 * レビュー中に人が編集・状態変更した場合（updated_at が変わった場合）は何もしない。
 */
export async function saveAiReview(
  db: D1Database,
  profile: Pick<AnimalProfile, "animalId" | "updatedAt">,
  review: { verdict: AiReviewVerdict; issues: string[]; model: string; iucnAssessedYear?: number | null }
): Promise<boolean> {
  const now = new Date().toISOString();
  const publish = review.verdict === "approve";
  // 評価年はレビューで確認できた値で公開する（確認できなければ空にする）。保留時は人が見るので触らない。
  const replaceYear = publish && review.iucnAssessedYear !== undefined;
  const result = await db
    .prepare(
      `UPDATE animal_profiles
       SET ai_review_verdict = ?,
           ai_review_issues = ?,
           ai_review_model = ?,
           ai_reviewed_at = ?,
           status = CASE WHEN ? THEN 'published' ELSE status END,
           reviewed_at = CASE WHEN ? THEN ? ELSE reviewed_at END,
           iucn_assessed_year = CASE WHEN ? THEN ? ELSE iucn_assessed_year END,
           updated_at = ?
       WHERE animal_id = ? AND status = 'draft' AND updated_at = ?`
    )
    .bind(
      review.verdict,
      JSON.stringify(review.issues),
      review.model,
      now,
      publish ? 1 : 0,
      publish ? 1 : 0,
      now,
      replaceYear ? 1 : 0,
      review.iucnAssessedYear ?? null,
      now,
      profile.animalId,
      profile.updatedAt
    )
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export interface ProfileFixTarget {
  profile: AnimalProfile;
  attempts: number;
}

/**
 * AI レビューで保留になり、まだ自動修正の上限に達していない下書きを返す。
 * レビュー後に人が編集したもの（updated_at が ai_reviewed_at と異なるもの）は人に任せて除く。
 */
export async function loadProfilesForAiFix(
  db: D1Database,
  limit: number,
  maxAttempts: number
): Promise<ProfileFixTarget[]> {
  const result = await db
    .prepare(
      `SELECT animal_id, ai_fix_attempts FROM animal_profiles
       WHERE status = 'draft' AND ai_review_verdict = 'hold'
         AND ai_fix_attempts < ? AND updated_at = ai_reviewed_at
       ORDER BY ai_reviewed_at
       LIMIT ?`
    )
    .bind(maxAttempts, limit)
    .all<{ animal_id: string; ai_fix_attempts: number }>();
  const rows = result.results ?? [];
  const profiles = await loadProfilesByIds(db, rows.map((row) => row.animal_id), false);
  return rows.flatMap((row) => {
    const profile = profiles.get(row.animal_id);
    return profile ? [{ profile, attempts: row.ai_fix_attempts }] : [];
  });
}

// Gemini の検索グラウンディングが返す出典 URL は一時的な転送リンクで、時間がたつと 404 になる。
const GROUNDING_REDIRECT_PREFIX = "https://vertexaisearch.cloud.google.com/grounding-api-redirect/";

/**
 * 出典の転送リンクを転送先の URL に置き換える。転送先が同じ種の出典にすでにあれば重複として消し、
 * 転送リンクが切れていれば（404）消す。それ以外の失敗は次の回に回す。
 */
export async function resolveRedirectedProfileSources(
  db: D1Database,
  limit: number
): Promise<{ resolved: number; removed: number; failed: number }> {
  const result = await db
    .prepare(`SELECT id, url FROM animal_profile_sources WHERE substr(url, 1, ?) = ? ORDER BY id LIMIT ?`)
    .bind(GROUNDING_REDIRECT_PREFIX.length, GROUNDING_REDIRECT_PREFIX, limit)
    .all<{ id: number; url: string }>();
  const counts = { resolved: 0, removed: 0, failed: 0 };
  for (const row of result.results ?? []) {
    let location: string | undefined;
    try {
      const response = await fetch(row.url, { redirect: "manual", signal: AbortSignal.timeout(10_000) });
      if (response.status === 404) {
        await db.prepare(`DELETE FROM animal_profile_sources WHERE id = ?`).bind(row.id).run();
        counts.removed++;
        continue;
      }
      location = cleanUrl(response.status >= 300 && response.status < 400 ? response.headers.get("location") : null);
    } catch {
      // タイムアウトなどは次の回に回す
    }
    if (!location || location.startsWith(GROUNDING_REDIRECT_PREFIX)) {
      counts.failed++;
      continue;
    }
    // 同じ種に同じ URL があれば UNIQUE (animal_id, url) で更新されないので、そのときは転送リンクの行を消す。
    await db.batch([
      db.prepare(`UPDATE OR IGNORE animal_profile_sources SET url = ? WHERE id = ?`).bind(location, row.id),
      db.prepare(`DELETE FROM animal_profile_sources WHERE id = ? AND url = ?`).bind(row.id, row.url),
    ]);
    counts.resolved++;
  }
  return counts;
}

/** AI に渡す前の機械的なチェック。公開に必要な項目の欠けや明らかな数値の誤りがあれば理由を返す。 */
export function findMissingProfileFields(profile: AnimalProfileContent, animal?: ProfileTargetAnimal): string[] {
  const issues: string[] = [];
  if (!profile.summary) issues.push("一言紹介がありません");
  if (!profile.description) issues.push("詳細解説がありません");
  if (!profile.scientificName) issues.push("学名がありません");
  if (profile.sources.length === 0) issues.push("出典がありません");
  const weightIssue = findImplausibleWeight(profile.measurements);
  if (weightIssue) issues.push(weightIssue);
  const juvenileIssue = findJuvenileMeasurements(profile.measurements);
  if (juvenileIssue) issues.push(juvenileIssue);
  if (animal) {
    const speciesIssue = findScientificNameMismatch(profile, animal);
    if (speciesIssue) issues.push(speciesIssue);
    issues.push(...findOversizedMeasurements(profile.measurements, animal));
  }
  return issues;
}

// 翼開長と尾長は胴体の大きさを表さないので除く。
const BODY_SIZE_METRICS: MeasurementMetric[] = [
  "head_body_length",
  "total_length",
  "height",
  "shoulder_height",
  "carapace_length",
];

/**
 * g の値をそのまま kg 欄に入れる誤りを見つける。
 * 体の一番長い寸法を一辺とする立方体を水で満たした重さを超える体重はありえないとみなす。
 */
function findImplausibleWeight(measurements: AnimalMeasurement[]): string | null {
  const largest = (metrics: MeasurementMetric[]) =>
    Math.max(
      0,
      ...measurements.filter((m) => metrics.includes(m.metric)).map((m) => m.max ?? m.min ?? 0)
    );
  const weightKg = largest(["weight"]);
  const lengthCm = largest(BODY_SIZE_METRICS);
  if (weightKg === 0 || lengthCm === 0) return null;
  const limitKg = (lengthCm / 100) ** 3 * 1000;
  if (weightKg <= limitKg) return null;
  return `measurements の weight（体重）が ${weightKg} kg で、体長 ${lengthCm} cm に対して重すぎます。weight の単位は kg 固定です。g の値なら 1000 で割って kg に換算してください（例: 450 g → 0.45）。`;
}

// 体の大きさ・体重は成体の値だけを載せる（出生時の値だけが入り、成体の体重がない下書きがあった）。
const JUVENILE_NOTE = /出生|新生|生まれ|孵化|幼体|幼獣|幼鳥|ヒナ|雛/;
const ADULT_ONLY_METRICS: MeasurementMetric[] = [...BODY_SIZE_METRICS, "tail_length", "wingspan", "weight"];

function findJuvenileMeasurements(measurements: AnimalMeasurement[]): string | null {
  const labels = measurements
    .filter((m) => ADULT_ONLY_METRICS.includes(m.metric) && m.note && JUVENILE_NOTE.test(m.note))
    .map((m) => METRIC_DEFINITIONS[m.metric].label);
  if (labels.length === 0) return null;
  return `measurements の「${[...new Set(labels)].join("・")}」の注記に出生時・幼体の値があります。体の大きさ・体重は成体の値だけにし、出生時・幼体の値は measurements にも note にも入れないでください（書くなら解説や豆知識に）。`;
}

/**
 * 種小名の語幹。属の移動（Pecari tajacu → Dicotyles tajacu）や語尾の性の一致（nasuta → nasutus）では
 * 別種扱いにしないよう、属名は見ずに種小名の先頭 5 文字で比べる。
 */
function epithetStem(name: string): string {
  return (name.trim().split(/\s+/)[1] ?? "").toLowerCase().slice(0, 5);
}

function findScientificNameMismatch(profile: AnimalProfileContent, animal: ProfileTargetAnimal): string | null {
  if (!animal.scientificName || !profile.scientificName) return null;
  if (epithetStem(profile.scientificName) === epithetStem(animal.scientificName)) return null;
  return `学名が ${profile.scientificName} になっていますが、${animal.canonicalName}の学名は ${animal.scientificName} です。別の種と取り違えていないか確かめ、すべての項目を ${animal.scientificName} について書いてください。`;
}

// 目ごとの体の大きさの上限（cm）。単位の換算漏れ（mm の値を cm 欄に入れる）を見つける。
// 無尾目は最大のゴライアスガエルでも頭胴長 32cm 程度、カメ目は最大のオサガメでも甲長 2m 程度。
const ORDER_SIZE_LIMITS_CM: Record<string, Partial<Record<MeasurementMetric, number>>> = {
  無尾目: { head_body_length: 35, total_length: 35 },
  カメ目: { carapace_length: 250 },
};

function findOversizedMeasurements(measurements: AnimalMeasurement[], animal: ProfileTargetAnimal): string[] {
  const limits = ORDER_SIZE_LIMITS_CM[animal.orderName];
  if (!limits) return [];
  return measurements.flatMap((m) => {
    const limit = limits[m.metric];
    const value = m.max ?? m.min;
    if (limit === undefined || value === null || value <= limit) return [];
    return [
      `measurements の ${m.metric}（${METRIC_DEFINITIONS[m.metric].label}）が ${value} cm で、${animal.orderName}としては大きすぎます。単位は cm 固定です。mm の値なら 10 で割って cm に換算してください（例: 45 mm → 4.5）。`,
    ];
  });
}

export interface ProfileTargetAnimal {
  id: string;
  canonicalName: string;
  className: string;
  orderName: string;
  familyName: string;
  genusName: string;
  speciesName: string;
  /** 種のマスタの学名。あれば生成・レビューで対象の種をこれで特定する。 */
  scientificName?: string;
}

interface ProfileTargetRow {
  id: string;
  canonical_name: string;
  class_name: string;
  order_name: string;
  family_name: string;
  genus_name: string;
  species_name: string;
  scientific_name: string | null;
}

function toTarget(row: ProfileTargetRow): ProfileTargetAnimal {
  return {
    id: row.id,
    canonicalName: row.canonical_name,
    className: row.class_name,
    orderName: row.order_name,
    familyName: row.family_name,
    genusName: row.genus_name,
    speciesName: row.species_name,
    scientificName: row.scientific_name ?? undefined,
  };
}

/**
 * 下書き生成の対象を返す。animalIds 指定時はそれを対象にし、確認済み・公開済みは除く。
 * 未指定時は実際に施設で見られる種のうち、プロフィール未作成のものを返す。
 */
export async function loadProfileTargets(
  db: D1Database,
  limit: number,
  animalIds: string[] = []
): Promise<ProfileTargetAnimal[]> {
  if (animalIds.length > 0) {
    const result = await db
      .prepare(
        `SELECT a.id, a.canonical_name, a.class_name, a.order_name, a.family_name, a.genus_name, a.species_name, a.scientific_name
         FROM animals a
         LEFT JOIN animal_profiles p ON p.animal_id = a.id
         WHERE a.id IN (${animalIds.map(() => "?").join(", ")})
           AND (p.status IS NULL OR p.status IN ('draft', 'rejected'))
         LIMIT ?`
      )
      .bind(...animalIds, limit)
      .all<ProfileTargetRow>();
    return (result.results ?? []).map(toTarget);
  }
  const result = await db
    .prepare(
      `SELECT a.id, a.canonical_name, a.class_name, a.order_name, a.family_name, a.genus_name, a.species_name, a.scientific_name
       FROM animals a
       LEFT JOIN animal_profiles p ON p.animal_id = a.id
       WHERE p.animal_id IS NULL
         AND EXISTS (SELECT 1 FROM zoo_animals za WHERE za.animal_id = a.id)
       ORDER BY (SELECT COUNT(DISTINCT za.zoo_id) FROM zoo_animals za WHERE za.animal_id = a.id) DESC,
                COALESCE(a.sort_key, a.canonical_name)
       LIMIT ?`
    )
    .bind(limit)
    .all<ProfileTargetRow>();
  return (result.results ?? []).map(toTarget);
}

export interface ProfileAdminRow {
  animalId: string;
  canonicalName: string;
  className: string;
  displayName: string | null;
  zooCount: number;
  status: AnimalProfileStatus | null;
  aiReviewVerdict: AiReviewVerdict | null;
  summary: string | null;
  measurementCount: number;
  updatedAt: string | null;
}

export async function loadProfileAdminRows(
  db: D1Database,
  status: AnimalProfileStatus | "none" | null,
  query: string | null
): Promise<ProfileAdminRow[]> {
  const conditions: string[] = ["EXISTS (SELECT 1 FROM zoo_animals za WHERE za.animal_id = a.id)"];
  const binds: unknown[] = [];
  if (status === "none") conditions.push("p.animal_id IS NULL");
  else if (status) {
    conditions.push("p.status = ?");
    binds.push(status);
  }
  if (query) {
    conditions.push("(a.canonical_name LIKE ? OR a.species_name LIKE ? OR p.scientific_name LIKE ?)");
    binds.push(`%${query}%`, `%${query}%`, `%${query}%`);
  }
  const result = await db
    .prepare(
      `SELECT
         a.id AS animal_id,
         a.canonical_name,
         a.class_name,
         (SELECT MIN(za.display_name) FROM zoo_animals za WHERE za.animal_id = a.id) AS display_name,
         (SELECT COUNT(DISTINCT za.zoo_id) FROM zoo_animals za WHERE za.animal_id = a.id) AS zoo_count,
         p.status,
         p.ai_review_verdict,
         p.summary,
         (SELECT COUNT(*) FROM animal_measurements m WHERE m.animal_id = a.id) AS measurement_count,
         p.updated_at
       FROM animals a
       LEFT JOIN animal_profiles p ON p.animal_id = a.id
       WHERE ${conditions.join(" AND ")}
       ORDER BY zoo_count DESC, COALESCE(a.sort_key, a.canonical_name)`
    )
    .bind(...binds)
    .all<{
      animal_id: string;
      canonical_name: string;
      class_name: string;
      display_name: string | null;
      zoo_count: number;
      status: AnimalProfileStatus | null;
      ai_review_verdict: AiReviewVerdict | null;
      summary: string | null;
      measurement_count: number;
      updated_at: string | null;
    }>();
  return (result.results ?? []).map((row) => ({
    animalId: row.animal_id,
    canonicalName: row.canonical_name,
    className: row.class_name,
    displayName: row.display_name,
    zooCount: row.zoo_count,
    status: row.status,
    aiReviewVerdict: row.ai_review_verdict,
    summary: row.summary,
    measurementCount: row.measurement_count,
    updatedAt: row.updated_at,
  }));
}

export async function loadProfileStatusCounts(db: D1Database): Promise<Record<AnimalProfileStatus | "none", number>> {
  const result = await db
    .prepare(
      `SELECT COALESCE(p.status, 'none') AS status, COUNT(*) AS count
       FROM animals a
       LEFT JOIN animal_profiles p ON p.animal_id = a.id
       WHERE EXISTS (SELECT 1 FROM zoo_animals za WHERE za.animal_id = a.id)
       GROUP BY COALESCE(p.status, 'none')`
    )
    .all<{ status: AnimalProfileStatus | "none"; count: number }>();
  const counts = { none: 0, draft: 0, reviewed: 0, published: 0, rejected: 0 };
  for (const row of result.results ?? []) counts[row.status] = row.count;
  return counts;
}

// ---------- Gemini ----------

// コスト優先で Flash-Lite を使う。2.5 系は検索グラウンディングが 1 日 1,500 回まで無料（Flash と共有）。
export const GEMINI_PROFILE_MODEL = "gemini-2.5-flash-lite";

function describeTargetAnimal(animal: ProfileTargetAnimal): string {
  return `対象の種:
- 和名: ${animal.canonicalName}
- 分類: ${animal.className} / ${animal.orderName} / ${animal.familyName} / ${animal.genusName} / ${animal.speciesName}${
    animal.scientificName
      ? `
- 学名: ${animal.scientificName}（この学名の種について書く。似た和名の種や同属の別種と取り違えない）`
      : `
（和名が似た別の種や同属の別種と取り違えないよう、学名を確かめてから書く）`
  }`;
}

export function buildProfilePrompt(animal: ProfileTargetAnimal): string {
  const metricLines = MEASUREMENT_METRICS.map(
    (metric) => `  - ${metric}: ${METRIC_DEFINITIONS[metric].label}（単位 ${METRIC_DEFINITIONS[metric].unit}）`
  ).join("\n");
  return `日本の動物園サイトに掲載する動物プロフィールを作成してください。
Google検索で信頼できる情報源（IUCN レッドリスト、環境省、大学・博物館、動物園・水族館の公式サイト、学術文献、Wikipedia など）を確認し、確認できた事実だけを書いてください。

${describeTargetAnimal(animal)}

出力は次の JSON オブジェクト1つだけにしてください。説明文やコードフェンスは不要です。
わからない項目は null、数値データは確認できたものだけ measurements に入れてください。

{
  "scientificName": "学名（イタリックなし、例: Panthera uncia）",
  "englishName": "英名",
  "summary": "一言紹介。日本語60字程度。です・ます調にしない",
  "description": "詳細解説。日本語200〜400字。形態・生態・人との関わりなど。です・ます調にしない",
  "habitat": "生息地・生息環境の説明（日本語）",
  "distributionRegions": ["japan" | "asia" | "europe" | "africa" | "north_america" | "south_america" | "oceania" | "antarctica" | "ocean" | "domestic"],
  "diet": "食性の説明（日本語）",
  "dietType": "carnivore" | "herbivore" | "omnivore" | "insectivore" | "piscivore" | "other",
  "activityPattern": "diurnal" | "nocturnal" | "crepuscular" | "cathemeral",
  "socialStructure": "solitary" | "pair" | "group" | "colony",
  "viewingTips": "動物園で観察するときの見どころ（日本語、1〜2文）",
  "trivia": "豆知識（日本語、1〜2文）",
  "iucnStatus": "EX" | "EW" | "CR" | "EN" | "VU" | "NT" | "LC" | "DD" | "NE",
  "iucnAssessedYear": IUCN の評価年（数値）| null,
  "moeRedlistCategory": "環境省レッドリストのカテゴリ（日本の在来種で該当する場合のみ。例: 絶滅危惧IB類）",
  "citesAppendix": "I" | "II" | "III" | null,
  "measurements": [
    { "metric": "weight", "sex": "any" | "male" | "female", "context": "any" | "wild" | "captive", "min": 最小値（数値）| null, "max": 最大値（数値）| null, "note": "補足（任意）" }
  ],
  "sources": [{ "title": "ページタイトル", "url": "https://...", "publisher": "発行元" }]
}

measurements の metric は次のいずれか。単位は固定なので換算して数値だけ入れる（g は kg に、m は cm に、月は日や年に換算）。
${metricLines}

単位の換算に特に注意する:
- weight は必ず kg。情報源が g なら 1000 で割る（例: 体重 300〜450 g → min 0.3, max 0.45。小鳥の 30 g → 0.03）。
- 長さは必ず cm。mm なら 10 で割り、m なら 100 を掛ける（例: 45 mm → 4.5、1.2 m → 120）。
- 出力前に、数値が単位に照らして現実的か確かめる（インコやトカゲが数百 kg になっていないか）。

measurements のルール:
- 分類群に合った指標を選ぶ（哺乳類は頭胴長・尾長・肩高、鳥類は全長・翼開長、カメは甲長、ヘビ・魚は全長など）。
- 雌雄で大きく異なる場合は sex を male / female に分けて書く。
- 寿命は野生（wild）と飼育下（captive）を区別できる場合は分ける。
- 数値は必ずその種について情報源で確認した値を入れる。形式の例から数値を写さない。
- 単一の値しかない場合は min と max に同じ値を入れる。最大値しかわからない場合は min を null にする。
- 家畜・品種差の大きい動物は無理に数値を入れず、note で補足するか省略する。
- 体の大きさ・体重は成体の値を入れる。出生時・孵化直後・幼体の値は measurements にも note にも入れない（書くなら解説や豆知識に）。成体の値であることは note に書かなくてよい。

文章（summary・description・habitat・diet・viewingTips・trivia・note）に [1] や [2, 5] のような出典番号を書かない。出典は sources にまとめる。`;
}

/** AI レビューの指摘を渡して下書きを作り直させる。 */
export function buildProfileRevisionPrompt(
  animal: ProfileTargetAnimal,
  previous: AnimalProfileContent,
  issues: string[]
): string {
  return `${buildProfilePrompt(animal)}

前回作成した下書きに対して、ファクトチェックで次の指摘がありました。
指摘された箇所を情報源で確認して修正し、修正後の JSON 全体を出力してください。指摘以外の項目も、誤りに気づけば直してください。
情報源で確認できない数値や区分は推測で埋めず null にするか、measurements から外してください。

指摘:
${issues.map((issue) => `- ${issue}`).join("\n")}

前回の下書き:
${JSON.stringify({ ...previous, sources: undefined }, null, 2)}`;
}

export function parseProfileResponse(jsonText: string): AnimalProfileContent {
  return sanitizeProfileContent(JSON.parse(jsonText) as unknown);
}

// 生成とは別のモデルで検証する（同じモデルだと同じ誤りを見逃しやすい）。
export const GEMINI_PROFILE_REVIEW_MODEL = "gemini-2.5-flash";

export function buildProfileReviewPrompt(
  animal: ProfileTargetAnimal,
  profile: AnimalProfileContent,
  previousIssues: string[] = []
): string {
  const draft = {
    scientificName: profile.scientificName,
    englishName: profile.englishName,
    summary: profile.summary,
    description: profile.description,
    habitat: profile.habitat,
    distributionRegions: profile.distributionRegions,
    diet: profile.diet,
    dietType: profile.dietType,
    activityPattern: profile.activityPattern,
    socialStructure: profile.socialStructure,
    viewingTips: profile.viewingTips,
    trivia: profile.trivia,
    iucnStatus: profile.iucnStatus,
    iucnAssessedYear: profile.iucnAssessedYear,
    moeRedlistCategory: profile.moeRedlistCategory,
    citesAppendix: profile.citesAppendix,
    measurements: profile.measurements.map((m) => ({
      metric: `${m.metric}（${METRIC_DEFINITIONS[m.metric].label}）`,
      sex: m.sex,
      context: m.context,
      min: m.min,
      max: m.max,
      unit: m.unit,
      note: m.note,
    })),
  };
  return `日本の動物園サイトに掲載する動物プロフィールの下書きを、公開前にファクトチェックしてください。
Google検索で信頼できる情報源（IUCN レッドリスト、環境省、CITES、大学・博物館、動物園・水族館の公式サイト、学術文献など）と照合してください。

${describeTargetAnimal(animal)}

下書き（JSON）:
${JSON.stringify(draft, null, 2)}

確認する観点:
1. 学名・英名・解説が対象の種のものか（近縁種・亜種・同名の別種と混同していないか）
2. measurements の数値と単位（cm / kg / year / day / count）。桁違い・単位換算の誤り・他種の値でないか。性別や野生/飼育下の区別が逆でないか。体の大きさ・体重が成体の値か（出生時・幼体の値でないか）
3. IUCN カテゴリ、CITES 附属書、環境省レッドリストが最新の公式情報と一致するか（環境省は日本の在来種以外に入っていないか）
4. 分布地域・生息地・食性・活動時間・社会構造の区分が事実と合っているか

区分の項目は次の決まった値から選ぶ仕組みで、これより細かい地域・国名・複合的な値は書けない:
- distributionRegions: ${Object.keys(DISTRIBUTION_REGION_LABELS).join(" / ")}。大陸単位の区分で、島はその島が属する大陸に入れる（マダガスカルは africa、ニューギニアは oceania）。外来の定着地は含めなくてよい
- dietType: ${Object.keys(DIET_TYPE_LABELS).join(" / ")}（主なものを1つ）
- activityPattern: ${Object.keys(ACTIVITY_PATTERN_LABELS).join(" / ")}（主なものを1つ）
- socialStructure: ${Object.keys(SOCIAL_STRUCTURE_LABELS).join(" / ")}（主なものを1つ）
区分が「広すぎる」「もっと具体的にすべき」は hold の理由にしない。主な傾向と明らかに逆の値（昼行性の種を nocturnal、アジアにいない種に asia など）だけ指摘する。
5. 解説・見どころ・豆知識に事実誤り、誇張、根拠のない断定、特定の施設についての記述が含まれていないか
${
    previousIssues.length > 0
      ? `
前回のファクトチェックで次の誤りを指摘し、下書きを直しました。それぞれ直っているかを情報源で確かめ、直っていなければ改めて "error" として指摘してください（前回の指摘自体が誤りだと確認できた場合は指摘しなくてよい）。
${previousIssues.map((issue) => `- ${issue}`).join("\n")}
`
      : ""
  }
指摘ごとの深刻度（severity）:
- "error": 来園者に誤った情報を伝える誤り。情報源で確認できない数値や区分、桁違い・単位の誤り・他の指標や他種の値との混同、IUCN / CITES / 環境省の区分の誤り、主な傾向と明らかに逆の区分など。
- "minor": それ以外。数値の範囲の端が情報源と多少違う・範囲が狭い／広い、より一般的な値の推奨、表現の好み、情報の不足（null の項目）、解釈が分かれる点（諸説ある記述、寿命の上限の差など）。
- 数値は情報源によって幅があるのが普通なので、桁が合っていて範囲が重なっていれば "minor"。
- 「対象の種」の和名・分類はサイト側のマスタなので確認対象外。分類表記の新旧は指摘しない。
- ただし下書きの学名・英名・解説が「対象の種」と別の種のもの（似た和名の種・同属の別種・亜種との取り違え）なら "error"。学名が指定されていれば、下書きの学名がそれと一致するか確かめる。
- IUCN の評価年（iucnAssessedYear）は指摘しない。代わりに、情報源で確認できた最新の評価年を出力の iucnAssessedYear に入れる（確認できなければ null）。公開時はこの値で置き換える。
"error" が1つでもあれば verdict は "hold"、なければ "approve"。

"error" のうち、次の項目の値の誤りは corrections に正しい値を入れる（情報源で確認できた値だけ。確認できなければ入れない）。誤りのない項目は入れない。
- dietType / activityPattern / socialStructure: 上記の決まった値1つ
- distributionRegions: 正しい区分の配列全体
- measurements: 誤っている行だけ。metric・sex・context は下書きの行と同じ値にし、min / max を単位（metric ごとに固定）に換算した正しい値にする

出力は次の JSON オブジェクト1つだけにしてください。説明文やコードフェンスは不要です。
{
  "verdict": "approve" | "hold",
  "issues": [{ "severity": "error" | "minor", "text": "問題点を日本語で。どの項目がどう誤っていて、正しくは何か" }],
  "corrections": {
    "activityPattern": "nocturnal",
    "measurements": [{ "metric": "weight", "sex": "any", "context": "any", "min": 0.3, "max": 0.45 }]
  },
  "iucnAssessedYear": 2016
}`;
}

/**
 * レビューで直せる項目。値が誤っているときに、レビューが確認した正しい値を返してもらう。
 * IUCN・CITES はレビューが誤った値を返すことがある（ワニガメの VU を EN にした）ので対象にせず、作り直しか人の確認に回す。
 */
export interface ProfileCorrections {
  distributionRegions?: DistributionRegion[];
  dietType?: DietType;
  activityPattern?: ActivityPattern;
  socialStructure?: SocialStructure;
  measurements?: AnimalMeasurement[];
}

// 軽微な指摘は公開を止めないが、人が後から見られるように印を付けて残す。
export const MINOR_ISSUE_PREFIX = "（軽微）";

export function isMinorIssue(issue: string): boolean {
  return issue.startsWith(MINOR_ISSUE_PREFIX);
}

export function parseProfileReviewResponse(jsonText: string): {
  verdict: AiReviewVerdict;
  issues: string[];
  corrections: ProfileCorrections;
  iucnAssessedYear: number | null;
} {
  const item = JSON.parse(jsonText) as Record<string, unknown>;
  const issues = (Array.isArray(item.issues) ? item.issues : []).flatMap((issue) => {
    // 文字列だけ返ってきたら深刻度不明として error 扱いにする。
    const entry = (issue && typeof issue === "object" ? issue : { text: issue }) as Record<string, unknown>;
    const text = cleanText(entry.text, 500);
    if (!text) return [];
    // 評価年は公開時にレビューの値で置き換えるので、評価年だけの指摘では保留にしない（指示しても指摘してくることがある）。
    const onlyAssessedYear = /iucnAssessedYear|評価年/.test(text) && !/iucnStatus|カテゴリ|ランク|CITES|環境省/.test(text);
    return [{ minor: entry.severity === "minor" || onlyAssessedYear, text }];
  }).slice(0, 20);
  const hasError = issues.some((issue) => !issue.minor);
  // error がなくても、approve と明示されず指摘もない（不正な応答）なら人の確認に回す。
  const verdict: AiReviewVerdict = hasError || (item.verdict !== "approve" && issues.length === 0) ? "hold" : "approve";
  const year = cleanNumber(item.iucnAssessedYear);
  return {
    verdict,
    issues: issues.map((issue) => (issue.minor ? `${MINOR_ISSUE_PREFIX}${issue.text}` : issue.text)),
    corrections: sanitizeCorrections(item.corrections),
    iucnAssessedYear: year && year >= 1960 && year <= 2100 ? Math.floor(year) : null,
  };
}

function sanitizeCorrections(value: unknown): ProfileCorrections {
  if (!value || typeof value !== "object") return {};
  const item = value as Record<string, unknown>;
  // 値の検証は下書きと同じ sanitize を通す。
  const content = sanitizeProfileContent(item);
  const corrections: ProfileCorrections = {
    distributionRegions: content.distributionRegions.length > 0 ? content.distributionRegions : undefined,
    dietType: content.dietType,
    activityPattern: content.activityPattern,
    socialStructure: content.socialStructure,
    measurements: content.measurements.length > 0 ? content.measurements : undefined,
  };
  return Object.fromEntries(
    Object.entries(corrections).filter(([, v]) => v !== undefined)
  ) as ProfileCorrections;
}

/**
 * レビューの corrections を下書きに当てる。変わる項目がなければ null。
 * measurements は下書きにある行（metric・sex・context が一致する行）の min / max だけ直し、行の追加はしない。
 */
export function applyProfileCorrections(
  profile: AnimalProfileContent,
  corrections: ProfileCorrections
): AnimalProfileContent | null {
  let changed = false;
  const next: AnimalProfileContent = { ...profile };
  const scalarKeys = ["dietType", "activityPattern", "socialStructure"] as const;
  for (const key of scalarKeys) {
    const value = corrections[key];
    if (value !== undefined && value !== profile[key]) {
      (next as unknown as Record<string, unknown>)[key] = value;
      changed = true;
    }
  }
  const regions = corrections.distributionRegions;
  if (regions && [...regions].sort().join() !== [...profile.distributionRegions].sort().join()) {
    next.distributionRegions = regions;
    changed = true;
  }
  if (corrections.measurements) {
    next.measurements = profile.measurements.map((m) => {
      const fix = corrections.measurements!.find(
        (c) => c.metric === m.metric && c.sex === m.sex && c.context === m.context
      );
      if (!fix || (fix.min === m.min && fix.max === m.max)) return m;
      changed = true;
      return { ...m, min: fix.min, max: fix.max };
    });
  }
  return changed ? next : null;
}

// ---------- 表示 ----------

function formatNumber(value: number): string {
  const rounded = value >= 100 ? Math.round(value) : Math.round(value * 10) / 10;
  return rounded.toLocaleString("ja-JP");
}

function convertForDisplay(value: number, scale: "g" | "m" | null): string {
  if (scale === "g") return formatNumber(value * 1000);
  if (scale === "m") return formatNumber(value / 100);
  return formatNumber(value);
}

const UNIT_SUFFIX: Record<MeasurementUnit, string> = { cm: "cm", kg: "kg", year: "年", day: "日", count: "" };

/** 例: 100〜130cm / 約350g / 最大22年 */
export function formatMeasurementValue(measurement: Pick<AnimalMeasurement, "min" | "max" | "unit">): string {
  const { min, max, unit } = measurement;
  const reference = max ?? min ?? 0;
  const scale = unit === "kg" && reference < 1 ? "g" : unit === "cm" && reference >= 1000 ? "m" : null;
  const suffix = scale ?? UNIT_SUFFIX[unit];
  const fmt = (value: number) => convertForDisplay(value, scale);
  if (min !== null && max !== null) {
    return min === max ? `約${fmt(min)}${suffix}` : `${fmt(min)}〜${fmt(max)}${suffix}`;
  }
  if (max !== null) return `最大${fmt(max)}${suffix}`;
  if (min !== null) return `${fmt(min)}${suffix}以上`;
  return "";
}

export interface MeasurementDisplayRow {
  metric: MeasurementMetric;
  label: string;
  values: Array<{ qualifier: string; value: string; note?: string }>;
}

export function groupMeasurementsForDisplay(measurements: AnimalMeasurement[]): MeasurementDisplayRow[] {
  const rows: MeasurementDisplayRow[] = [];
  for (const m of sortMeasurements(measurements)) {
    let row = rows.find((item) => item.metric === m.metric);
    if (!row) {
      row = { metric: m.metric, label: METRIC_DEFINITIONS[m.metric].label, values: [] };
      rows.push(row);
    }
    const qualifier = [CONTEXT_LABELS[m.context], SEX_LABELS[m.sex]].filter(Boolean).join("・");
    row.values.push({ qualifier, value: formatMeasurementValue(m), note: m.note });
  }
  return rows;
}

/** MCP・API 向けに、主要な数値を日本語の短い文字列にまとめる。 */
export function summarizeMeasurements(measurements: AnimalMeasurement[]): Record<string, string> {
  const summary: Record<string, string> = {};
  for (const row of groupMeasurementsForDisplay(measurements)) {
    summary[row.label] = row.values
      .map((value) => (value.qualifier ? `${value.qualifier} ${value.value}` : value.value))
      .join(" / ");
  }
  return summary;
}

function escape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function paragraphs(text: string): string {
  return text
    .split(/\n{2,}|\r\n\r\n/)
    .map((para) => `<p>${escape(para.trim()).replaceAll("\n", "<br>")}</p>`)
    .join("");
}

export const ANIMAL_PROFILE_CSS = `
    .profile-summary { font-size: 0.95rem; line-height: 1.7; color: #333; }
    .profile-names { color: #5f5f5f; font-size: 0.85rem; }
    .profile-names i { font-style: italic; }
    .profile-badges { display: flex; flex-wrap: wrap; gap: 0.35rem; }
    .profile-badge { border: 1px solid #d7e4dd; background: #f7fbf8; color: #244d37; font-size: 0.75rem; padding: 0.15rem 0.5rem; }
    .profile-badge--iucn-CR, .profile-badge--iucn-EN, .profile-badge--iucn-EW, .profile-badge--iucn-EX { border-color: #e2b4b4; background: #fdf3f3; color: #8a2525; }
    .profile-badge--iucn-VU, .profile-badge--iucn-NT { border-color: #ead7a8; background: #fdf9ee; color: #7a5a12; }
    .animal-profile > details > summary { cursor: pointer; }
    .animal-profile > details > summary h2 { display: inline; }
    .animal-profile > details[open] > .profile-body { margin-top: 0.75rem; }
    .profile-body { display: grid; gap: 1rem; }
    .profile-text { display: grid; gap: 0.5rem; font-size: 0.92rem; line-height: 1.8; }
    .profile-measurements { display: grid; grid-template-columns: max-content 1fr; border: 1px solid #e1e1e1; font-size: 0.88rem; }
    .profile-measurements dt { background: #f6f8f7; color: #555; padding: 0.45rem 0.7rem; border-bottom: 1px solid #e1e1e1; }
    .profile-measurements dd { padding: 0.45rem 0.7rem; border-bottom: 1px solid #e1e1e1; }
    .profile-measurements dt:last-of-type, .profile-measurements dd:last-of-type { border-bottom: 0; }
    .profile-measurements small { color: #6e6e6e; }
    .profile-facts { display: grid; gap: 0.6rem; }
    .profile-facts h3 { font-size: 0.85rem; color: #555; margin-bottom: 0.2rem; }
    .profile-facts p { font-size: 0.9rem; line-height: 1.7; }
    .profile-sources { font-size: 0.78rem; color: #6e6e6e; }
    .profile-sources ul { list-style: none; display: grid; gap: 0.2rem; margin-top: 0.25rem; }
    .profile-sources a { color: #1f5b45; overflow-wrap: anywhere; }
    @media (max-width: 700px) {
      .profile-measurements { grid-template-columns: 1fr; }
      .profile-measurements dt { border-bottom: 0; padding-bottom: 0.15rem; }
    }`;

export function renderAnimalProfileBadges(profile: AnimalProfile): string {
  const badges: string[] = [];
  if (profile.iucnStatus) {
    badges.push(
      `<span class="profile-badge profile-badge--iucn-${profile.iucnStatus}" title="IUCNレッドリスト${profile.iucnAssessedYear ? `（${profile.iucnAssessedYear}年評価）` : ""}">IUCN ${profile.iucnStatus} ${escape(IUCN_STATUS_LABELS[profile.iucnStatus])}</span>`
    );
  }
  if (profile.moeRedlistCategory) badges.push(`<span class="profile-badge">環境省 ${escape(profile.moeRedlistCategory)}</span>`);
  if (profile.citesAppendix) badges.push(`<span class="profile-badge">ワシントン条約 附属書${profile.citesAppendix}</span>`);
  if (profile.activityPattern) badges.push(`<span class="profile-badge">${ACTIVITY_PATTERN_LABELS[profile.activityPattern]}</span>`);
  if (profile.dietType) badges.push(`<span class="profile-badge">${DIET_TYPE_LABELS[profile.dietType]}</span>`);
  if (profile.socialStructure) badges.push(`<span class="profile-badge">${SOCIAL_STRUCTURE_LABELS[profile.socialStructure]}で暮らす</span>`);
  return badges.length > 0 ? `<div class="profile-badges">${badges.join("")}</div>` : "";
}

/** 詳細ページのヒーロー下に置く「特徴」セクション。 */
export function renderAnimalProfileSection(profile: AnimalProfile): string {
  const measurementRows = groupMeasurementsForDisplay(profile.measurements);
  const measurementsHtml = measurementRows.length > 0
    ? `<dl class="profile-measurements">${measurementRows
        .map(
          (row) => `<dt>${escape(row.label)}</dt><dd>${row.values
            .map(
              (value) =>
                `${value.qualifier ? `${escape(value.qualifier)} ` : ""}${escape(value.value)}${value.note ? ` <small>（${escape(value.note)}）</small>` : ""}`
            )
            .join(" / ")}</dd>`
        )
        .join("")}</dl>`
    : "";
  const regions = profile.distributionRegions.map((region) => DISTRIBUTION_REGION_LABELS[region]).join("・");
  const facts: Array<[string, string | undefined]> = [
    ["生息地", [profile.habitat, regions && !profile.habitat?.includes(regions) ? `（${regions}）` : ""].filter(Boolean).join("") || undefined],
    ["食べもの", profile.diet],
    ["見どころ", profile.viewingTips],
    ["豆知識", profile.trivia],
  ];
  const factsHtml = facts
    .filter(([, value]) => value)
    .map(([label, value]) => `<div><h3>${escape(label)}</h3><p>${escape(value!)}</p></div>`)
    .join("");
  const sourcesHtml = profile.sources.length > 0
    ? `<details class="profile-sources"><summary>出典（${profile.sources.length}件）</summary><ul>${profile.sources
        .map(
          (source) =>
            `<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.title ?? source.url)}</a>${source.publisher ? ` - ${escape(source.publisher)}` : ""}</li>`
        )
        .join("")}</ul></details>`
    : "";
  return `
    <section class="animal-profile">
      <details>
        <summary><h2>特徴</h2></summary>
        <div class="profile-body">
          ${profile.description ? `<div class="profile-text">${paragraphs(profile.description)}</div>` : ""}
          ${measurementsHtml}
          ${factsHtml ? `<div class="profile-facts">${factsHtml}</div>` : ""}
          ${sourcesHtml}
        </div>
      </details>
    </section>`;
}

/** ヒーロー部分（名前の下）に出す一言紹介・学名・バッジ。 */
export function renderAnimalProfileHero(profile: AnimalProfile): string {
  const names = [
    profile.scientificName ? `<i>${escape(profile.scientificName)}</i>` : "",
    profile.englishName ? escape(profile.englishName) : "",
  ].filter(Boolean).join(" / ");
  return `
    ${names ? `<p class="profile-names">${names}</p>` : ""}
    ${profile.summary ? `<p class="profile-summary">${escape(profile.summary)}</p>` : ""}
    ${renderAnimalProfileBadges(profile)}`;
}

/** API レスポンス用の JSON 形。 */
export function toApiProfile(profile: AnimalProfile) {
  return {
    ...profile,
    measurementsSummary: summarizeMeasurements(profile.measurements),
  };
}

// ---------- 検索 ----------

/** 公開済みプロフィールを animals.canonical_name をキーにまとめて読む（出典は読まない）。検索・一覧用。 */
export async function loadPublishedProfileIndex(db: D1Database): Promise<Map<string, AnimalProfile>> {
  try {
    return await loadPublishedProfileIndexUnchecked(db);
  } catch (error) {
    if (!isMissingProfileTableError(error)) throw error;
    console.warn("[profile] animal_profiles table is missing; apply migration 0021");
    return new Map();
  }
}

async function loadPublishedProfileIndexUnchecked(db: D1Database): Promise<Map<string, AnimalProfile>> {
  const [profileResult, measurementResult] = await db.batch([
    db.prepare(
      `SELECT ${PROFILE_COLUMNS.split(",").map((column) => `p.${column.trim()}`).join(", ")}, a.canonical_name
       FROM animal_profiles p
       JOIN animals a ON a.id = p.animal_id
       WHERE p.status = 'published'`
    ),
    db.prepare(
      `SELECT m.animal_id, m.metric, m.sex, m.context, m.min_value, m.max_value, m.note
       FROM animal_measurements m
       JOIN animal_profiles p ON p.animal_id = m.animal_id AND p.status = 'published'
       ORDER BY m.sort_order, m.id`
    ),
  ]);
  const measurementsById = new Map<string, AnimalMeasurementRow[]>();
  for (const row of (measurementResult.results ?? []) as unknown as AnimalMeasurementRow[]) {
    const list = measurementsById.get(row.animal_id) ?? [];
    list.push(row);
    measurementsById.set(row.animal_id, list);
  }
  const index = new Map<string, AnimalProfile>();
  for (const row of (profileResult.results ?? []) as unknown as Array<AnimalProfileRow & { canonical_name: string }>) {
    index.set(row.canonical_name, rowToProfile(row, measurementsById.get(row.animal_id) ?? [], []));
  }
  return index;
}

const THREATENED_IUCN: ReadonlySet<IucnStatus> = new Set(["CR", "EN", "VU"]);

export function isThreatened(profile: AnimalProfile): boolean {
  return (
    (profile.iucnStatus !== undefined && THREATENED_IUCN.has(profile.iucnStatus)) ||
    Boolean(profile.moeRedlistCategory?.startsWith("絶滅危惧"))
  );
}

/**
 * 検索語と完全一致させる特徴タグ。部分一致にすると「絶滅危惧」が「準絶滅危惧」に当たるため、
 * 区分値由来の語はここに集めて完全一致で比べる。
 */
export function buildProfileSearchTags(profile: AnimalProfile): string[] {
  const tags: string[] = [];
  if (profile.activityPattern) {
    const label = ACTIVITY_PATTERN_LABELS[profile.activityPattern];
    tags.push(label, `${label}の動物`);
  }
  if (profile.dietType && profile.dietType !== "other") {
    const label = DIET_TYPE_LABELS[profile.dietType];
    tags.push(label, `${label}性`, `${label}動物`);
  }
  if (profile.socialStructure) {
    const label = SOCIAL_STRUCTURE_LABELS[profile.socialStructure];
    tags.push(label, `${label}で暮らす`);
  }
  if (isThreatened(profile)) tags.push("絶滅危惧", "絶滅危惧種", "絶滅危惧動物", "レッドリスト");
  if (profile.iucnStatus) {
    tags.push(profile.iucnStatus, `IUCN${profile.iucnStatus}`, IUCN_STATUS_LABELS[profile.iucnStatus]);
    if (profile.iucnStatus === "NT") tags.push("準絶滅危惧種");
  }
  if (profile.moeRedlistCategory) tags.push(profile.moeRedlistCategory, "環境省レッドリスト");
  if (profile.citesAppendix) {
    tags.push("ワシントン条約", "CITES", `附属書${profile.citesAppendix}`, `ワシントン条約附属書${profile.citesAppendix}`);
  }
  for (const region of profile.distributionRegions) {
    const label = DISTRIBUTION_REGION_LABELS[region];
    tags.push(label, region === "domestic" ? "家畜" : `${label}の動物`);
  }
  return tags;
}

/** 検索語を部分一致させる自由記述の項目（長い詳細解説は他の動物名を含みやすいので除く）。 */
export function buildProfileSearchTexts(profile: AnimalProfile): Array<string | undefined> {
  return [profile.scientificName, profile.englishName, profile.summary, profile.habitat, profile.diet];
}

export interface ProfileTraitFilter {
  /** /animals?q= に入れる語。buildProfileSearchTags の語と一致させる。 */
  term: string;
  group: string;
  matches(profile: AnimalProfile): boolean;
}

export const PROFILE_TRAIT_FILTERS: ProfileTraitFilter[] = [
  { term: "絶滅危惧", group: "保全", matches: isThreatened },
  ...(Object.keys(ACTIVITY_PATTERN_LABELS) as ActivityPattern[]).map((value) => ({
    term: ACTIVITY_PATTERN_LABELS[value],
    group: "活動時間",
    matches: (profile: AnimalProfile) => profile.activityPattern === value,
  })),
  ...(Object.keys(DIET_TYPE_LABELS) as DietType[])
    .filter((value) => value !== "other")
    .map((value) => ({
      term: DIET_TYPE_LABELS[value],
      group: "食性",
      matches: (profile: AnimalProfile) => profile.dietType === value,
    })),
  ...(Object.keys(DISTRIBUTION_REGION_LABELS) as DistributionRegion[]).map((value) => ({
    term: DISTRIBUTION_REGION_LABELS[value],
    group: "分布",
    matches: (profile: AnimalProfile) => profile.distributionRegions.includes(value),
  })),
];

/** 並べ替え用の代表値（その項目の上限の最大値。上限がなければ下限）。 */
export function getMetricSortValue(profile: AnimalProfile, metric: MeasurementMetric): number | null {
  let best: number | null = null;
  for (const m of profile.measurements) {
    if (m.metric !== metric) continue;
    const value = m.max ?? m.min;
    if (value !== null && (best === null || value > best)) best = value;
  }
  return best;
}
