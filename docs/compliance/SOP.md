# Threadwave Compliance SOP

## Overview

This SOP (Standard Operating Procedure) governs all automated and human-mediated activity on the Threadwave platform. It is binding for all KOC, brand managers, and operators.

## Core principles

1. **All KOC accounts are real, verified human accounts.** No fake accounts, no AI-generated personas, no purchased followers.
2. **All paid content must be disclosed.** Use `#ad #sponsored` or equivalent per UU Perlindungan Konsumen.
3. **No coordinated fake engagement.** No bulk liking/commenting from multiple accounts within 5 minutes.
4. **No medical, legal, or financial claims** unless pre-approved by legal team.
5. **No negative attacks on competitors.** KOC may praise POIPOI without disparaging others.
6. **Right of refusal.** KOC may decline any brief they find off-brand.
7. **Minors (under 18) require parental consent** before participating in any paid campaign.

## Approval workflow

- **New KOC** (first 10 posts): All content requires admin review.
- **Trusted KOC** (10+ approved posts, 4.5+ rating): Auto-approved for routine content (comments, simple posts).
- **Sensitive content** (complaints, claims, partnerships): Always requires human review.

## Rate limits

- Max 50 auto-actions per KOC per day
- Min 5 minutes between actions, max 45 minutes (random jitter)
- Brand account: Max 10 posts per day

## Kill switch

A global kill switch can be activated by any admin. While active:
- All auto-paused
- All scheduled actions cancelled
- Brand account goes into "read-only" mode
- Activation must be logged with reason in compliance log

## Incident response

If a KOC account is banned by Threads:
1. Deactivate KOC from dashboard
2. Move all their pending briefs to other KOC in same cluster
3. Document incident in compliance log
4. If 3+ accounts banned in 24h, activate global kill switch

## Audit

Compliance log is immutable. All settings changes, posts, and admin actions are recorded with actor + timestamp + payload.

## Quarterly review

Every quarter, review:
- KOC performance vs ToS compliance
- Any Threads warnings/reports
- Update banned keywords list
- Update disclosure templates
