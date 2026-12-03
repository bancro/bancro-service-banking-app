# Bancro Frontend MVP12.12 – Total Clients Dashboard Hotfix

This checkpoint supersedes MVP12.11.

## Change

- The first dashboard summary card is now **Total Clients** instead of **New Clients**.
- The card no longer sums the day-based `ClientTrendsByDay` report.
- It now calls the same `/v2/clients/search` paging API used by the Clients screen and reads `totalElements`, so the value represents the full client population visible to the signed-in user.
- The card continues to link to `/clients`.
- All other MVP12.11 Dore UI, navigation, dialog, table, tab, wizard, dashboard and Node 24/26 changes are preserved.
- The existing login implementation is unchanged.
