# App Update Notes (Internal)

## Instagram Media Cache & Coverage
- Added backend endpoints:
  - GET /api/instagram/media
  - GET /api/instagram/media/cache
  - POST /api/instagram/media/cache
  - POST /api/instagram/media/cache/sync
  - GET /api/instagram/media/cache/last-sync
  - GET /api/instagram/coverage
- Added client wiring in Instagram Mapping to load cache and coverage.
- Provided SQL migration at migrations/001_create_ig_media_cache.sql for creating ig_media_cache table.
- To schedule nightly sync, configure Supabase cron to POST {NEXT_PUBLIC_BASE_URL}/api/instagram/media/cache/sync