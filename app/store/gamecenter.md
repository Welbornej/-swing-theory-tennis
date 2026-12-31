# Game Center, for App Store Connect

Open the app in App Store Connect, then **Services > Game Center**. The IDs have to match exactly.

## Leaderboards
| Name | ID | Type | Format | Order | Range |
|---|---|---|---|---|---|
| Level | `level` | Classic, best score | Decimal, 1 place | High to low | 20 to 70 |
| Today's shot score | `today` | Recurring, every 1 day | Integer | High to low | 0 to 100 |

The app sends a level of 3.5 as 35, and the one decimal place turns it back into 3.5.

## Achievements (1,000 points at most, these add up to 850)
Pictures are in `awards/`, named by ID. None are hidden, and each can be earned once.

| Name | ID | Points | Before | After |
|---|---|---|---|---|
| First Win | `first.win` | 25 | Win a match. | You won a match. |
| Lobbed Out | `beat.lobbo` | 50 | Beat Lobbo at his place. | You beat Lobbo at his place. |
| No Encore | `beat.nova` | 50 | Beat Nova at her place. | You beat Nova at her place. |
| Beach Closed | `beat.chip` | 50 | Beat Chip on the beach. | You beat Chip on the beach. |
| Launch Aborted | `beat.ace` | 75 | Beat Ace on his roof. | You beat Ace on his roof. |
| Quiet Win | `beat.hana` | 75 | Beat Hana at the Bathhouse. | You beat Hana at the Bathhouse. |
| From the Top | `beat.dasi` | 75 | Beat Dasi at Riverside. | You beat Dasi at Riverside. |
| All Eighteen | `all.stars` | 100 | Win all 18 stars. | You won all 18 stars. |
| Club Player | `level.3` | 50 | Reach level 3.0. | You reached level 3.0. |
| Team Captain | `level.4` | 75 | Reach level 4.0. | You reached level 4.0. |
| Ringer | `level.5` | 100 | Reach level 5.0. | You reached level 5.0. |
| Creature of Habit | `week` | 75 | Play today's tiebreak 7 days in a row. | You played 7 days in a row. |
| Shutout | `shutout` | 50 | Win today's tiebreak 5-0. | You won a tiebreak 5-0. |

Add both leaderboards and all the achievements to version 1.0 before you send it for review.
