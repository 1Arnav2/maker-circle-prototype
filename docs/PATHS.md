# PATHS: every screen, every button, where it leads

Maker Circle prototype, Talking Map demo (CHANGE 02). Every route a presenter or classmate can take must end on the Unveil screen with no dead end, blank screen, crash or console error. Each row is covered by `e2e/paths.spec.ts` (test id in the last column), run at 390x844 and 1440x900, and each test fails on any console error.

The stool story from CHANGE 01 still works at `/?project=stool` (P14).

## Main path (the demo)
Take this on → SHOW ME WHAT I COULD MAKE → PATCHWORK → (optional tweak) → BUILD WITH NUDGY → steps 1 and 2 with checkpoints → step 3, I've got it → step 4, I've got it, I'm stuck → Introduce us → Bring it to the Circle → Ask {suggested} and Mark done on every open part → UNVEIL AT THE LIBRARY → tap the bodega block → Count me in. Test `P01`, and `P01-offline` with the network off after first load.

## 1. Start `/`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| (arrive) | WHAT DO YOU WANT TO MAKE? with the red OPEN REQUEST card from the Neighborhood library | | P01 |
| Take this on | Idea, yarn shelf photo, "Some" skill, Make with others Yes, Get paid Yes, filled. The request card turns outlined | | P01 |
| Use demo project | Same fill as Take this on | | P14 |
| Type my own idea | Visualizer with the cached map result, no pay card at the end | DEMO_MODE always answers with the map scope | P02 |
| Skill New / Some / Experienced | Chosen chip outlined | Optional | P02 |
| Make with others? Just me | No intro from Nudgy, solo finish possible, Circle tab stays gray | | P08 |
| Get paid for my part? Not now | No pay card on Unveil | | P09 |
| Empty or blank idea | SHOW ME WHAT I COULD MAKE disabled, "Describe your idea to continue." | | P03 |
| Add photo of what I have | Camera or file picker, compressed under 300 KB | | globals S-4 |
| Different idea after building | Visualizer runs again, old pick and steps cleared | | P02 |

## 2. Idea Visualizer `/visualize` (old name `/scope` redirects here)
| Action | Leads to | Notes | Test |
|---|---|---|---|
| (arrive) | "Reading your idea...", "Checking your yarn...", then BUILDABLE WITH CHANGES and three knitted maps: WARM, COOL, PATCHWORK | | P01 |
| BUILD WITH NUDGY before picking | Disabled, "Pick a version to continue." | | P05 |
| Tap a concept | Outlined, big preview with a pulse on the touch block, plan summary, tweaks, have and need, missing piece, build plan | | P01, P04 |
| Switch concept | Only the last one outlined; progress on steps kept | | P05 |
| Tweak: accent yarn, size, blocks | Preview redraws (12, 24 or about 48 blocks), plan summary updates, e.g. "PATCHWORK · Large 120 cm · 48 blocks · about 5 weekends" | | P06 |
| MISSING PIECE card | "touch to play needs electronics." "You knit the map. Someone else can make it talk." | The one red card on this screen | P05 |
| BUILD WITH NUDGY | Build, titled with the concept (e.g. PATCHWORK MAP) | | P01 |
| Change my idea | Start, idea kept | | P02 |

## 3. Build `/build`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| Start, Done, Save checkpoint | Step checked, "Checkpoint saved" | Any order | P01 |
| Start on a risky step (3, 4) | Nudgy: "This one's hard to undo. Want a quick check first?" | | P01 |
| I've got it / Yes, check | Closes / shows the hint | | P01 |
| I'm stuck on step 4, with others | One hint, then the skill-fit card: "Leo, 2 km away, just built a touch sensor. Want me to introduce you?" | | P01 |
| Introduce us | "Asking Leo...", then "Leo said yes. He can try his sensor on your map Thursday." and Bring it to the Circle | | P01 |
| Not now (intro) | Back to the stuck prompt with Bring it to the Circle and Not yet | Part goes to the board without the intro note | P07 |
| I'm stuck, Just me | "This might need a second pair of eyes." with Bring it to the Circle and Not yet | No intro offered | P08 |
| Not yet | Step stays Stuck, with Done, Keep going, Bring it to the Circle | | P21 |
| Keep going | Step back to Doing | | P21 |
| Share this part (step 4) | "On the Circle board"; the part card shows "From Maya's bench · ..." | | P10 |
| Bring it to the Circle | Circle board, step 4's part first in OPEN PARTS | | P01 |
| Show me the last thing that worked | Last checkpoint photo and note, or "Nothing saved yet. Finish a step, then tap Save checkpoint." | | P11 |
| Ask Nudgy at HINT / EXPLAIN / SHOW ME | Help for the first unfinished step at that level | | P11 |
| All steps done | ALL STEPS DONE and the unveil button | Solo path | P08 |
| Back to the visualizer | Visualizer, pick kept | | P22 |

## 4. Circle `/circle`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| (arrive) | THURSDAY MAKER CIRCLE, mini map 12/24, OPEN PARTS / IN PROGRESS / DONE, two kinds of match, tonight's helpers | Sam shows "Full tonight" | P01 |
| Ask {suggested} | Part moves to IN PROGRESS, "{name} is on it", asks left goes down | e.g. "Suggested: Leo · skills match · electronics, sensors" | P01 |
| Ask someone else | Other helpers with asks left | Full helpers never offered | P12 |
| I'll do it myself | Part taken by Maya | | unit test |
| Mark done | Part moves to DONE, mini map fills in | | P01 |
| Every part done | MAP FINISHED. TOGETHER. and UNVEIL AT THE LIBRARY | | P01 |
| Refresh mid-board | Same board, same states | | P16 |
| Back to Build / stepper tabs | Progress kept | | P22 |

## 5. Unveil `/finish`
| Action | Leads to | Notes | Test |
|---|---|---|---|
| (arrive) | UNVEILED, the finished map, "Tap a block." | | P01 |
| Tap bodega, laundromat, library or bench | That block lights up, its story plays and shows as a caption | Audio is preloaded, works offline | P20 |
| PAID FOR YOUR PART | Each maker and their part; "Demo only. No real payments or bank details." | Only for the library request with Get paid Yes; Just me shows "Maya · the whole map" | P01, P08, P09 |
| Count me in | City view: Thursday Circles lighting up across NYC, then the closing line | | P01 |
| Maybe later | Volunteer card hidden, closing line stays | | P13 |
| Start over | Fresh Start with the request card | | P13 |

## 6. Anywhere
| Action | Leads to | Notes | Test |
|---|---|---|---|
| Reset demo (footer) or `?reset=1` | Fresh Start, same story | | P15 |
| `?project=stool` / `?project=map` | The stool story / the map story | | P14 |
| Refresh mid-flow | Same screen, same state (localStorage `mc-demo-v2`) | | P16 |
| Browser back and forward | Previous screen, progress kept | | P17 |
| Open /visualize, /scope, /build, /circle or /finish in a fresh browser | Redirect to Start | Guards in `src/lib/stage.ts` | P18 |
| Offline after first load | Whole main path works | | P01-offline |
| Phone widths 320, 360, 430 | No sideways scroll on any screen | | globals |
| 1440x900 | Phone frame with the projector caption beside it | | every test |
