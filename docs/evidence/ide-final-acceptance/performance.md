# Intel macOS responsiveness

The baseline was merged main `5678d8a3f04f77180892d3dabfeba98fcc3a589d` with its beta.63 host. The candidate used the beta.64 host. Both tests used the same pinned 4.7 Intel macOS editor, Forward+, Dummy audio, 2× monitor backing scale, offline restore and the same beta.63 project lock. The separate app-data directories kept the ordinary installed IDE out of the replay. The same automation captured real final `i` keystrokes, native `height` suggestions, Return and the frame with inserted text. [Existing native replay procedure](../ide-batch-01/review-follow-up/README.md)

| Scenario | Baseline p50 / p95 / max | Candidate p50 / p95 / max | Observation |
| --- | --- | --- | --- |
| Warm Counter key to popup, 16 each | 100.7 / 900.0 / 900.0 ms | 101.4 / 117.8 / 117.8 ms | Candidate passed the 200 ms target. Baseline includes the first warm-transition outlier. |
| Warm 31 files and six extra tabs, 16 each | 150.7 / 151.5 / 151.5 ms | 133.3 / 151.9 / 151.9 ms | Candidate passed the 350 ms target. |
| Warm Counter Return to edit, 16 each | 31.5 / 97.5 / 97.5 ms | 30.5 / 34.4 / 34.4 ms | The edit was visible and verified in the buffer. |
| Warm 31 files Return to edit, 16 each | 48.2 / 97.7 / 97.7 ms | 46.2 / 48.9 / 48.9 ms | The edit was visible and verified in the buffer. |
| Counter sustained key to frame, 15/16 draws | 21.1 / 36.2 / 36.2 ms | 19.2 / 73.0 / 73.0 ms | Both buffers received all 16 edits. One candidate frame exceeded 50 ms. |
| 31 files sustained key to frame, 16 each | 20.8 / 34.3 / 34.3 ms | 18.0 / 36.9 / 36.9 ms | Both buffers received all 16 edits. |

The worker-cold Counter sample was 5.20 seconds on main and 4.77 on the candidate. The 31-file samples were 11.00 and 7.70 seconds. These are separate single cold observations. The executable digest is verified before launch, and the actual isolated language worker reports its full engine version in the revision-checked reply. This removes the separate version-probe process on cold language requests. The idle lifetime is now 90 seconds so a short pause retains the verified worker. Both changes preserve exact SDK bytes and source/toolchain invalidation.

| Restored launch stage | Baseline seconds, three launches | Candidate seconds, three launches |
| --- | --- | --- |
| Godot script initialization | 2.60, 2.91, 2.90 | 2.77, 2.79, 2.84 |
| Host scene loaded | 4.85, 5.52, 5.80 | 5.63, 5.73, 5.78 |
| Host added to window | 4.90, 5.59, 5.86 | 5.69, 5.79, 5.84 |
| First editor draw | 8.89, 10.39, 10.98 | 10.66, 10.75, 10.90 |
| Background toolchain settled | 12.07, 14.04, 14.51 | 14.36, 14.29, 14.66 |
| First delivered key to drawn edit | 31.9, 35.2, 32.1 ms | 33.0, 52.2, 33.8 ms |

**FAIL** · The two-second target remains outside the measured startup envelope. The pinned engine reached the replay script after 2.6–2.9 seconds, scene loading added about 2–3 seconds, and first draw followed roughly 4–5 seconds after scene attachment. The restored editor accepted input while the exact toolchain finished preparing. The three launches establish a range. A startup percentile and the cause of the full first-frame delay remain open. The next focused measurement should compare the pinned engine's empty native window against the host's scene and first-frame stages on the same profile.

The warm replay includes ordinary editor CPU contention and records the first frame after the actual event. Separate receipts record tool validation and launch. Timings begin at the measured input or the already trusted dispatch. [Raw timing samples](timing.log)

## Cold Build feedback

Both exact-lock, trusted 31-file Builds passed with Output collapsed and left the target stopped. The automation used the IDE's Build command dispatcher after Cocoa failed to deliver the synthetic Command+B. The first renderer callback while the operation was active was 1.57 seconds from dispatch on main and 1.64 seconds from dispatch on the candidate. The candidate journal recorded authorization at 16 ms, the actual renderer callback at 1.63 seconds and preflight beginning at 1.65 seconds. Moving preparation behind the render boundary makes the sequence verifiable. The observed candidate draw was 0.07 seconds later. A latency distribution requires repeated trials.

The native arrow burst during Build delivered 36 events to each IDE. The coalesced caret observations reached a draw in 5.0–5.3 ms on main (eight samples) and 2.1–5.5 ms on the candidate (five samples). The traces cover the observed caret updates. Other safe input and a p95 across cold builds remain unverified. Source mutation remained locked during the validated build snapshot. A useful next trace would isolate rendering and UI update time between completed authorization and the first active frame, with repeated trusted Build runs on the same warm renderer.
