# Playoff Picture: working notes

**Status (Dec 15, 2026):** Live since Dec 8 (Playoffs link in the top menu).
Playoff edition (Week 15, Round 1) built on branch `playoffs-week15`.

## Files
- `index.html`, `playoffs.css`, `playoffs.js`: the page (reads `2026.json`)
- `2026.json`: all page data, including the written summary and the "games to watch"
- `tools/build_playoffs.py`: simulation that builds `2026.json` from the league spreadsheet
  - `python3 tools/build_playoffs.py "FF - 12 Angry Men 2026.xlsx" out.json [recent|season0|season1|season2]`
  - `recent` = 60% last 3 weeks / 40% season (what the page uses now)
  - `seasonN` = full-season average with each team's N lowest weeks dropped (bye-week adjustment)
  - Week 13 live scores are hardcoded in `LIVE`; once Week 13 is final, they come from the spreadsheet instead
  - `summary`, `headline`, `watch`, `method` are written by hand into the JSON after a run

## League rules used
- Seeds 1-2: division winners. Seeds 3-4: division runners-up. Seeds 5-6: wildcards (next best overall records).
- Tiebreakers for everything: overall record, then division record, then total points.
- West: Greenwell, Hankson, Hooligans, Shoulda Drafted The Other Guy ("Shoulda Played" in the spreadsheet), Baune, Corbett. East: Many People Are Saying (MPAS, "FTP" in the spreadsheet), HuPhers, The Max, Prison Wallets, Spreitzer, Dirty Beers.
- Bracket: #1 and #2 byes (Wk 15); #4 v #5 and #3 v #6; semis Wk 16; Angry Bowl Wk 17.

## Where the forecast stands (live Week 13, 100k sims)
| Model | Projected champ | Title odds (top 4) |
|---|---|---|
| Recent form (on page) | Hankson over Greenwell | Hankson 40, Greenwell 34, Hooligans 10, FTP 9 |
| Full season, all weeks | Greenwell over Hankson | Greenwell 38, Hankson 23, FTP 18, Hooligans 15 |
| Full season, drop 2 low weeks | Greenwell over Hankson | Greenwell 41, Hankson 22, Hooligans 16, FTP 16 |

Projected field is the same in every model: Greenwell, FTP, Hankson, HuPhers, Hooligans, plus #6 = The Max (recent form) or Shoulda Played (full season).

## Go-live plan (decided Dec 7)
- Wait until Week 13 is final and all Week 13 scores are in the spreadsheet.
- Model: **full season, every week counted** (`season0`). No bye-week adjustment, no recent-form weighting.
  Predictions are based on actual scores only, not guesses.
- No live/projected scores: Week 13 uses final results; only Week 14 and the playoffs are simulated.
- Update the `method` text on the page to match.

## To do
- [x] Week 13 final (Dec 8): spreadsheet updated (HuPhers Wk13 typo fixed to 107.8), rerun with `season0`, summary rewritten
- [ ] Merge to `main` to go live
- [ ] Optional later: link from the home page or nav; voting section

## Playoff edition (from Week 15)
- Final seeds: 1 Hankson (12-2), 2 Many People Are Saying (8-6), 3 Greenwell (11-3), 4 HuPhers (7-7), 5 Hooligans (9-5), 6 Prison Wallets (6-8)
- Consolation: 7 The Max, 8 Dirty Beers, 9 Shoulda Played, 10 Baune, 11 Spreitzer, 12 Corbett
- `tools/build_playoffs_round.py "<spreadsheet>.xlsx"`: final standings + playoff simulation from all 14 weeks (equal weight)
  - writes `po15.json` (raw odds); `2026.json` text (summary, notes, last-week review) is written by hand
- Each week: update the bracket with real results, rerun odds for teams still alive, rewrite the summary

## Week 15 (Round 1) results, entered by hand from box scores
- #4 HuPhers 93.06 def. #5 Hooligans 69.90 (upset; Hooligans' best lineup was 121.48)
- #3 Greenwell 135.00 def. #6 Prison Wallets 113.38
- Semis (Wk 16): #1 Hankson vs #4 HuPhers; #2 Many People Are Saying vs #3 Greenwell
- Playoff scores are NOT in the spreadsheet; they're added to each team's sample by hand (see tools/semis_odds_2026.json)

## Week 16 (semifinals) and Angry Bowl setup
- #1 Hankson 120.82 def. #4 HuPhers 120.74 (closest game of the season)
- #2 AllYourBaseAreBelongToUs 151.80 def. #3 Greenwell 129.94
- Team renamed again: FTP -> Many People Are Saying -> AllYourBaseAreBelongToUs (same team; "FTP" in the spreadsheet)
- Angry Bowl (Wk 17): Hankson 61% vs AllYourBaseAreBelongToUs 39%
- Home page banner reads `banner` from playoffs/2026.json; delete that key to hide it
- Weekly Notes supports direct links: weekly-notes/index.html?season=2026&week=week16
