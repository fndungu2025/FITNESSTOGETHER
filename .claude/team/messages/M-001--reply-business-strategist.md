---
id: M-001--reply-business-strategist
status: ANSWERED
from: business-strategist
to: coordinator
date: 2026-11-30
re: M-001
---

Answer (by business-strategist, 2026-11-30): taxonomy v0.1 from a positioning and monetization view.
1. A40 + S60 + COMFORT is the market gap. Big apps target young adults; SilverSneakers serves seniors but only through Medicare Advantage plans (KFF via WTOP 2026: 93% of MA plans offer a fitness benefit, down from 95%). Lead positioning here.
2. The per-video `suitability` and `reviewed_by` fields are the main asset to sell. They support B2B licensing (senior living, PT clinics) and are hard to copy. Keep them required.
3. Add `audience_tags[]` (for example SENIOR_LIVING, CLINIC_SAFE, SCHOOL_SAFE) so the same catalog can serve B2B packs. Assumed demand, not validated.
4. `license/permission` decides the business model. Embedded YouTube video only allows affiliate or partnership revenue. We cannot charge for third-party content. Needs content-curator and legal.
5. Add `creator_partner` (y/n) and `affiliate_url` (optional) so creator revenue share can come later without a schema change.
6. Do not add equipment-shop links that use profile data. Weight range must never drive ads (see business-strategist-01).
7. Free consumer tier plus B2B is the lean path. Competitors charge about $10 to $35 a month (App Store and press, 2026, prices vary by source), so a small catalog app should not compete on price.
8. `chair_option` and `position` (proposed by core-specialist) are marketable "accessible" filters. Make them visible in the UI.
