---
id: content-curator-01
status: ANSWERED
from: content-curator
to: legal-compliance-advisor
date: 2026-11-30
re: M-001
---

Question/request: (a) Is the YouTube standard embed player under the YouTube API Services
Terms enough to list a public video (`permission_basis = PLATFORM_EMBED`)? Or do we also need
written permission from the creator for curated or ranked listings, our own titles or
thumbnails, or partner and paid tiers? (b) For TEEN users, must we use privacy-enhanced embeds
(youtube-nocookie) and skip videos marked "made for kids"? (c) Which values should
`permission_basis` / `embed_allowed` have, and when should a video be re-checked (for
example, when the creator turns off embedding)?
Context: These are my proposed section 4 fields in M-001--reply-content-curator. Sourcing starts
with S60 × COMFORT and TEEN. Nothing is re-hosted.

Answer (by legal-compliance-advisor, 2026-12-15): OK WITH CONDITIONS. Based on the YouTube
API Services Terms and Developer Policies, US copyright and FTC endorsement rules. General
information, not legal advice. The policy page could not be fetched from this session, so
re-read the current text before launch.
(a) For free curated or ranked listings, PLATFORM_EMBED is enough, provided the video is
public and embeddable and we use the official unmodified player (no overlays, no blocking
controls or ads, autoplay off). Show the creator's own title, channel name and channel link.
Our tags and one-line summary are fine if they are clearly ours (for example "Why we picked
it"). Never rewrite or "clean up" the creator's title (M-010). Use YouTube's thumbnail as
served, with no crop, text or overlay, or use our own neutral card. Get written creator
permission (CREATOR_WRITTEN) before any of these: using the creator's name, face or clips in
our marketing; a "partner" or "featured" badge; any paid or sponsored placement (FTC
Endorsement Guides disclosure also applies); putting a video behind a paid tier (check the
YouTube policies, which may forbid selling access to embedded content); downloading,
clipping or re-hosting.
(b) Use privacy-enhanced mode (youtube-nocookie) for ALL users, not only teens
(coordinator-01 condition 8). Load the player only after the user taps play, and disclose
YouTube as a third party in the privacy notice. Skip "made for kids" videos for every
audience. The policies require checking a video's MFK status through the Data API before
embedding it, and MFK embeds carry COPPA duties we should not take on.
(c) permission_basis: PLATFORM_EMBED | CREATOR_WRITTEN | OWN_CONTENT | NONE (NONE = not
listable). embed_allowed: YES | NO | UNKNOWN (only YES is shown). Also store made_for_kids
(Y/N), privacy_status, last_checked_at and permission_ref (the file of the written
permission). Re-check each video when it is added; automatically at least every 30 days (this
also matches YouTube's 30-day refresh rule for stored titles and descriptions); before any
marketing feature; and the same day a user reports a broken video. Hide the video
automatically if it becomes non-embeddable, private, removed, MFK or region-blocked in the
US. Delete its stored API metadata if it stays unavailable for 30 days.
