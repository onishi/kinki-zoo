-- 動物一覧の取得が最後に成功した時刻。scraped_at はエラーで終わった回でも更新されるため、
-- ヘルスチェックで「最後に成功したのはいつか」を出すには別の列が要る。
ALTER TABLE animal_scrape_results ADD COLUMN last_success_at TEXT;
UPDATE animal_scrape_results SET last_success_at = scraped_at WHERE error IS NULL;
