# Seed Data

Run these files **after** the schema is created (`schema/99-full-schema.sql`).

## Files

| File | What | Rows |
|---|---|---|
| `01-industry-packs.sql` | 6 industry categories | 6 |
| `02a-templates-photography-catering.sql` | Photography + Catering template blueprints | 14 |
| `02b-templates-decoration-planning.sql` | Decoration + Wedding Planning template blueprints | 14 |
| `02c-templates-makeup-dj.sql` | Makeup & Mehendi + DJ & Entertainment template blueprints | 14 |
| `03-sample-tenant.sql` | Test tenant with clients, folders, documents | ~30 rows |
| `99-seed-all.sql` | Combined — run this one file | all |

## Run Order

```
1. schema/99-full-schema.sql    ← creates all tables
2. seed/99-seed-all.sql         ← populates test data
```

Or individually:
```
1. seed/01-industry-packs.sql
2. seed/02a-templates-photography-catering.sql
3. seed/02b-templates-decoration-planning.sql
4. seed/02c-templates-makeup-dj.sql
5. seed/03-sample-tenant.sql
```

## Test Tenant

| Field | Value |
|---|---|
| Business | Sharma Photography |
| Owner | Ravi Sharma |
| City | Mumbai |
| Pack | Photography |
| Plan | Trial (14 days) |
| Templates | 7 (forked from Photography pack) |
| Clients | 5 (Verma, Kapoor, Mehra, Gupta, Patel) |
| Documents | 5 (quotations, agreement, invoice) |

## Fixed UUIDs

All seed data uses deterministic UUIDs for easy cross-referencing:

- Industry Packs: `11111111-1111-1111-1111-1111111110xx`
- Template Defs: `22222222-2222-2222-2222-2222220xxyyy`
- Tenant: `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa001`
- User: `bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbb001`
- Clients: `dddddddd-dddd-dddd-dddd-ddddddddd00x`
