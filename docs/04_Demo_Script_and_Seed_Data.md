# 04 · Demo script and seed data

All people are fictional. Maya's build is based on interview MP-10 (desk flower, servo twitch, lost working setup). Copy all text exactly.

## 1. The 60-second story (what the presenter says)
> "This is Maya. She wants to build a desk flower that opens and lights up when she takes a break.
> She describes it once. The Idea Visualizer checks it against the parts she has and gives her a version she can finish tonight.
> At the bench, Nudgy stays quiet until a step she can't undo. It remembers what worked.
> When she's truly stuck, one tap brings the problem to Thursday's Maker Circle, already explained, and matches her to Sam, who has asks left tonight.
> She finishes, and the app asks if she'll help someone next week. That's the loop."

## 2. Click path (Playwright follows this exactly)
| # | Screen | Action | Expect on screen |
|---|---|---|---|
| 1 | Start | Tap "Use demo project" | Text box filled, parts photo thumbnail, "Some experience" selected |
| 2 | Start | Tap "CHECK IF I CAN BUILD IT" | Scope screen, "Checking your parts..." for 1.2 s |
| 3 | Scope | (wait) | Verdict "BUILDABLE WITH CHANGES" in red card |
| 4 | Scope | Tap option "ONE-PETAL TEST" | Option outlined red, START BUILDING enabled |
| 5 | Scope | Tap "START BUILDING" | Build screen, 5 steps, steps 3 and 4 show lamp icon |
| 6 | Build | Step 1 Start, then Done | Step 1 checked |
| 7 | Build | Step 2 Start, then Done, then "Save checkpoint" | "Checkpoint saved", "Show me the last thing that worked" appears |
| 8 | Build | Step 3 Start | Nudgy sheet: "This one's hard to undo. Want a quick check first?" |
| 9 | Build | Tap "Yes, check" | Hint text for step 3 shown |
| 10 | Build | Close, step 3 Done, step 4 Start | Nudgy risky check again; tap "I've got it" |
| 11 | Build | Tap "Show me the last thing that worked", then close | Checkpoint sheet with photo + "Servo moves. Lights off." |
| 12 | Build | Step 4 "I'm stuck" | Nudgy: "This might need a second pair of eyes. Bring it to Thursday's circle?" |
| 13 | Build | Tap "Bring to circle" | Circle screen, Maya's card first in NEED EYES, "Yours" tag |
| 14 | Circle | (look) | "Suggested: Sam · electronics, servos" on Maya's card; Leo shows "Full tonight" |
| 15 | Circle | Tap "Ask Sam" | Card animates to Matched, "Sam is on it", Sam shows "1 ask left tonight" |
| 16 | Circle | Tap "Mark unblocked" | Card moves to UNBLOCKED with fix line; FINISH MY BUILD appears |
| 17 | Circle | Tap "FINISH MY BUILD" | Finish screen, FIRST FINISH badge, recap |
| 18 | Finish | Tap "Count me in" | "You're on next week's helper list" |

Target time live: 60 to 75 seconds.

## 3. Seed: Start
- **Idea text:** `A desk flower that opens and lights up when I take a break from work.`
- **Parts photo:** art key `parts-maya`, rendered by `PartsArt` (servo, LED strip, Arduino Nano, cardstock petals, jumper wires, USB cable)
- **Skill:** `some`

## 4. Seed: cached Scope result (`src/data/scope.cached.json`)
```json
{
  "verdict": "buildable_with_changes",
  "reason": "You have the core parts. The servo and lights need their own power to run together.",
  "options": [
    {
      "id": "mini",
      "name": "ONE-PETAL TEST",
      "time": "Tonight · about 2 hrs",
      "summary": "One petal that opens and one light that turns on.",
      "steps": [
        { "id": "s1", "title": "Get the servo moving with a test sketch", "risky": false, "tags": ["code", "servos"],
          "help": { "hint": "Start with the example sweep sketch.", "explain": "The sweep example proves the servo and wiring work before you add anything else.", "show": "Open File, Examples, Servo, Sweep. Set the pin to 9 and upload." } },
        { "id": "s2", "title": "Attach one petal and test the motion", "risky": false, "tags": ["servos"],
          "help": { "hint": "Tape it first, glue later.", "explain": "Taping lets you adjust the angle before anything is permanent.", "show": "Tape the petal to the servo horn at 0 degrees, run the sweep, and adjust until it opens fully." } },
        { "id": "s3", "title": "Glue the petal hinge", "risky": true, "tags": ["finishing"],
          "help": { "hint": "Check the open and closed position before the glue sets.", "explain": "Once glued, the hinge angle is fixed, so test both ends of the motion first.", "show": "Run the sweep once more with the petal taped. Mark both positions in pencil, then glue at the marks." } },
        { "id": "s4", "title": "Wire the lights to power with the servo", "risky": true, "tags": ["electronics", "servos"],
          "help": { "hint": "Does the servo share power with the lights?", "explain": "When the servo and lights draw from one USB supply, the voltage dips and the servo twitches.", "show": "Give the servo its own 5V supply and connect the grounds together. Keep the signal wire on pin 9." },
          "stuckQuestion": "Servo twitches as soon as the lights turn on.",
          "tried": "Changed the code twice, lighter petal, different delay." },
        { "id": "s5", "title": "Trigger it when you step away", "risky": false, "tags": ["code"],
          "help": { "hint": "Start with a simple timer before a sensor.", "explain": "A timer proves the open and light sequence works before you add detection.", "show": "Open the petal and turn on the light after 25 minutes of no button press." } }
      ]
    },
    {
      "id": "full",
      "name": "FULL FLOWER",
      "time": "2 weekends",
      "summary": "Five petals, an LED ring, and a sensor that knows you left.",
      "steps": [
        { "id": "f1", "title": "Build the one-petal test first", "risky": false, "tags": ["servos"],
          "help": { "hint": "Prove one petal before five.", "explain": "Everything in the full flower repeats the one-petal setup.", "show": "Follow the one-petal steps, then return here." } },
        { "id": "f2", "title": "Design a five-petal hinge ring", "risky": false, "tags": ["3d printing"],
          "help": { "hint": "Print a small fit test first.", "explain": "Parts vary by about a millimeter, so a fit test saves a full print.", "show": "Print one hinge segment, check the fit on the servo horn, then print the ring." } },
        { "id": "f3", "title": "Cut and glue all five petals", "risky": true, "tags": ["finishing"],
          "help": { "hint": "Cut one, test, then cut four.", "explain": "One tested petal becomes the template for the rest.", "show": "Trace the tested petal four times, cut, and glue at the marked angle." } },
        { "id": "f4", "title": "Wire the LED ring and servo on separate power", "risky": true, "tags": ["electronics", "servos"],
          "help": { "hint": "Two loads, two supplies, one shared ground.", "explain": "Separate supplies stop the servo from twitching when the ring draws current.", "show": "Use a 5V 2A supply for the servo, USB for the board and ring, and join the grounds." } },
        { "id": "f5", "title": "Add a presence sensor", "risky": false, "tags": ["electronics", "code"],
          "help": { "hint": "Test the sensor alone first.", "explain": "Reading the sensor on its own shows its range before it controls the flower.", "show": "Wire the sensor to pin 2 and print its value every second." } }
      ]
    }
  ],
  "partsHave": ["Servo", "LED strip", "Arduino Nano", "Cardstock petals", "Jumper wires", "USB cable"],
  "partsNeed": ["5V power supply for the servo", "Hinge pins"],
  "riskySteps": ["Glue the petal hinge", "Wire the lights to power with the servo"],
  "firstStep": "Get the servo moving with a test sketch, before anything is glued."
}
```

## 5. Seed: checkpoint (demo prefill for step 2)
- Note: `Servo moves. Lights off.`
- Photo: art key `checkpoint-s2`, rendered by `CheckpointArt`

## 6. Seed: Circle night
- Title: `THURSDAY MAKER CIRCLE`
- Venue: `Shared workshop · Brooklyn` (generic until PRD Q3 is answered)
- Time: `Thu · 7 to 9 pm`

**Helpers**
| id | Name | Skills | Asks left |
|---|---|---|---|
| h-sam | Sam | electronics, servos, code | 2 |
| h-priya | Priya | woodworking, finishing | 3 |
| h-leo | Leo | 3d printing, servos | 0 (Full tonight) |
| h-dana | Dana | sewing, textiles | 2 |

Expected suggestion for Maya's post (tags `electronics, servos`): Sam (overlap 2) beats Leo (overlap 1, and full).

**Other posts already on the board**
| Status | Owner | Title | Tags |
|---|---|---|---|
| need_eyes | Jo | `Wood glue joint keeps splitting on my shelf.` | woodworking |
| heads_down | Ravi | `Sanding the guitar body. Just here to work.` | finishing |
| unblocked | Kim | `Tote bag strap fixed. Box stitch, not straight.` (fix shown) | sewing |

**Fix text for Maya (on Mark unblocked):** `Sam: gave the servo its own 5V supply and joined the grounds. No more twitch.`

## 7. Seed: Finish
- Badge: `FIRST FINISH`
- Recap lines (built from the record): `Scoped · ONE-PETAL TEST` → `Checkpoints · 1 saved` → `Helped by · Sam at Thursday's circle` → `Finished · <today's date>`
- Volunteer prompt: `Want to help someone next Thursday?` · Buttons: `Count me in` / `Maybe later` · Confirmation: `You're on next week's helper list.`
- Closing line: `MAKING ALONE STALLS. MAKING TOGETHER FINISHES.`
