# PATHS: every screen, every button, where it leads

Maker Circle prototype, stool demo (CHANGE 01). Every route a presenter or classmate can take must end on the Finish screen with no dead end, blank screen, crash or console error. Each row is covered by `e2e/paths.spec.ts` (test id in the last column), run at 390x844 and 1440x900.

"Fixed" marks a gap found on Dec 14 and closed in this pass.

## Main path (the demo)
Use demo project → CHECK IF I CAN BUILD IT → SIMPLE STOOL → START BUILDING → steps one at a time → I'm stuck on step 4 → Bring to circle → Ask Sam → Mark unblocked → FINISH MY BUILD → Count me in. Test `P01`, and `P01-offline` with the network off after first load.

## 1. Start `/`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| Use demo project | Start, filled: stool idea, parts art, "Some experience" | | P01 |
| Type my own idea, CHECK IF I CAN BUILD IT | Scope with the cached stool result | DEMO_MODE always answers with the stool scope | P02 |
| Change skill level (New / Some / Experienced) | Same screen, chosen chip outlined | Skill is optional | P02 |
| Empty idea box | CHECK IF I CAN BUILD IT disabled, message "Describe your idea to continue." | **Fixed**: was disabled with no message | P03 |
| Whitespace only | Same as empty | | P03 |
| Add photo | Phone camera or file picker, compressed under 300 KB | | globals S-4 |
| Different idea after building | Scope is checked again, old steps and checkpoints cleared | Same idea keeps all progress | P02 |

## 2. Scope `/scope`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| (arrive) | "Checking your parts..." 1.2 s, then BUILDABLE WITH CHANGES | | P01 |
| SIMPLE STOOL | Outlined, START BUILDING enabled | | P01 |
| ANGLED-LEG STOOL | Outlined, START BUILDING enabled | 5 steps, risky f3 and f4 | P04 |
| Switch between the two | Only the last one outlined | | P04 |
| START BUILDING before picking | Disabled | | P04 |
| START BUILDING | Build with that version's steps | Switching version later regenerates steps and clears old checkpoints (**fixed**: they used to linger) | P04 |
| Change my idea | Start, idea kept | **Fixed**: there was no way back except browser back | P05 |

## 3. Build `/build`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| Start on any step | That step "Doing" | Steps can be done in any order | P06 |
| Start on a risky step (lamp) | Nudgy: "This one's hard to undo. Want a quick check first?" | | P01 |
| Yes, check | Nudgy shows the hint at the chosen help level, Got it closes | | P01 |
| I've got it | Nudgy closes | | P01 |
| Done | Step checked, Save checkpoint appears | | P01 |
| Save checkpoint (any done step) | "Checkpoint saved" | | P06 |
| Show me the last thing that worked, with a checkpoint | Sheet with photo and note | | P01 |
| Show me the last thing that worked, no checkpoint yet | Sheet: "Nothing saved yet. Finish a step, then tap Save checkpoint." | **Fixed**: button was hidden until the first checkpoint | P07 |
| Ask Nudgy | Help for the first unfinished step at HINT / EXPLAIN / SHOW ME | Disabled when every step is done | P08 |
| HINT / EXPLAIN / SHOW ME | Help level for Nudgy | Persists on refresh | P08 |
| I'm stuck (any step) | Nudgy: "This might need a second pair of eyes. Bring it to Thursday's circle?" | | P09 |
| Not yet | Step stays Stuck with Done, Keep going, Bring to circle | | P10 |
| Keep going | Step back to Doing | **Fixed**: a stuck step could not be resumed | P10 |
| Bring to circle | Circle, Maya's card first in NEED EYES | Works for every step and both versions | P09 |
| All steps done | "ALL STEPS DONE" card and FINISH MY BUILD | Solo path, recap says "Helped by · On my own" | P11 |

## 4. Circle `/circle`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| (arrive) | Suggested helper by skill overlap, then asks left | Leo shows "Full tonight" and is never offered | P01 |
| Ask {suggested} | Matched, "{name} is on it", asks left goes down by 1 | | P01 |
| Ask someone else | List of other helpers with asks left, each with Ask {name} | **Fixed**: only the suggested helper could be asked | P12 |
| Stuck step whose tags match nobody (e.g. Sand and finish) | "Suggested: Priya · free to help tonight" | **Fixed**: was a dead end with no button | P13 |
| Every helper full | "Everyone is busy tonight." and I fixed it myself | **Fixed**: no dead end even then | unit test |
| Mark unblocked | UNBLOCKED column with the fix line for that helper, FINISH MY BUILD | **Fixed**: fix line always named Sam | P01, P12 |
| FINISH MY BUILD | Finish | | P01 |
| BUILD tab in the stepper | Build, progress kept, stuck step can be resumed or done | | P14 |

## 5. Finish `/finish`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| Count me in | "You're on next week's helper list." and the closing line | | P01 |
| Maybe later | Volunteer card hidden, closing line stays | | P15 |
| Start over | Fresh Start screen, record cleared | **Fixed**: only the footer reset existed | P15 |

## 6. Anywhere
| Action | Leads to | Notes | Test |
|---|---|---|---|
| Reset demo (footer) | Fresh Start | Also `?reset=1` | P16 |
| Refresh mid-flow | Same screen, same state (localStorage `mc-demo-v1`) | | P17 |
| Browser back | Previous screen, progress kept | | P18 |
| Stepper tab behind | That screen, progress kept | | P14 |
| Stepper tab ahead | Not tappable (gray) | CIRCLE stays gray on the solo path | P11 |
| Open /scope, /build, /circle or /finish in a fresh browser | Redirect to Start | Guards in `src/lib/stage.ts` | P19 |
| Offline after first load | Whole main path works | | P01-offline |
| Phone 390x844 and laptop 1440x900 | Same flow, phone full-bleed, laptop framed | | every test |
