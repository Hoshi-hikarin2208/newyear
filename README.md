# Midnight Wishes · Starlit

## Upgrade from Nocturne or Everyone

1. Run only update-wishes.sql in your project’s Supabase SQL Editor. It compares each original wish and quote separately, keeps edited fields, and leaves seating, access, notes, and the shared finale alone. It reports the number of guests updated. Repeating the update returns zero if nothing changed.
2. Replace index.html and lake.js together on GitHub Pages. Keep config.js and .nojekyll. Leave the SQL files out of the public site because they contain the roster and starter letters.
3. Reload the site. Sign in as renze1 and open Admin > Messages to review any letter. For new guests, enter their own wish and quote under Admin > Guests.

## Local boat layout

Choose Everyone > Shuffle view or Admin > Boats > Shuffle view. It also works during Preview everyone. This changes only the positions you see, never the people, seats or database. A new page load starts with a new layout. The same layout is reused while the lake syncs. The layout adapts as the fleet grows or the screen changes size.

## New installation
1. Extract the ZIP into a fresh folder. The Supabase URL and publishable key are already in config.js.
2. Open https://supabase.com/dashboard/project/khxasgammljgpwmblmnq/sql/new and run the entire supabase.sql. This creates the new seating chart without importing previous arrival timestamps. It preserves existing letters and notes. Boat 1 starts with Renze and Sarah, unless Sarah is blocked. Running the update restores the pair and re-seats anyone displaced from Boat 1. The other boats stay on the lake. Existing Renze1 access is preserved.
3. If the last query shows admin_linked = 0, open Authentication > Users in this project and create or choose your own confirmed account. Copy the User UID. Paste renze1.sql in a separate private query. Replace the placeholder with your UID inside the quotes, then run. Check the returned UID. If admin_linked = 1 and the correct user is already assigned, skip this step.
4. Open index.html using Live Server. For GitHub Pages upload index.html, lake.js, config.js and .nojekyll to main at the root. Set Pages to main and /(root). Refresh with Ctrl+Shift+R after replacing old files. Never commit private SQL edits, passwords or secret keys.
5. Use renze1 and your assigned Supabase Auth email and password. The admin panel opens automatically. Renze is the display name on the boat, board and personal letter. Signing in as Renze alone is disabled. Everyone else, including Sarah, enters by roster name.

## Seating
- Renze and Sarah appear together in the center boat. They do not need to sign in first. Neither person gets a duplicate seat on arrival. Manual admin moves are respected until you reset seating.
- Admin > Boats > Preview everyone shows all eligible guests only to the admin. Exit preview returns to the seating editor. Add everyone fills available seats and adds the rest in pairs on the shared lake. To board just one guest, choose their name and press Add to lake. Blocked names are skipped.
- Each boat has two seats. Arrivals fill a half-full boat first, even if another boat has been removed. A new boat appears only when every existing boat is full. Boat numbers are shared. Water positions vary per visit. Above 19 boats use the Boats button to see the next group.
- Signing out ends a session but leaves the passenger on the lake as a record of their visit. Updates reach other active tabs about every six seconds.
- In Admin > Boats, tap a name and then an open seat to move, or another passenger to swap. Select Unseat passenger to remove one person. Remove boat unseats its occupants. Reset to pair removes all other boats without deleting any notes or wishes. These actions keep names, letters, and notes. Unseated visitors can sign in again. An empty boat disappears. Use Board as Renze if you are still logged in and want to return.
- Admin > Guests saves their name, wish, quote and avatar without boarding them. Use a unique name starting with a letter. A guest can join immediately after saving. Open Messages to edit a guest’s letter or change the fireworks greeting. Block access unseats someone and prevents new logins until Restore access. Renze cannot be blocked.
- Name-only access is not identity verification. Anyone who knows a guest name can use it and read that wish. Shared voice and text notes can be read by other participants. Keep confidential information off the lake. Renze1 is the sole verified admin.
- The Data API must expose the public schema and the midnight_lake function. Keep midnight_private unexposed. If the page reports missing setup, run supabase.sql in the correct project and refresh. Offline preview does not post notes or add seats.

## Watching the show
Choose Watch the fireworks for a preview without a guest login. It does not change seating. Use Back to entrance to return. Guests can tap the open sky to launch their own firework during the show. The live countdown uses Philippine time (Asia/Manila, UTC+8).

After the final wish, passenger names stay above the boats. Tap Replay at the top left to restart, or tap the sky to reveal controls. Shared notes use Philippine time. Messenger reminders are scheduled in Philippine time and your calendar will display the equivalent instant in your device’s time zone. Sending is manual.

## Default greeting
Replace index.html and lake.js together. Existing custom Supabase fireworks messages still take priority. To use the new greeting if you saved a custom one, select Fireworks message in the admin editor and paste these lines.

Welcome to 2027, everyone!
Wherever this year takes us,
I hope we find the courage to begin,
the patience to try again,
and friends to share the little wins.
Good luck on the journey ahead.
I’m cheering for every one of you.
Happy New Year!

With reduced motion enabled, the breeze slows and text fades without the foreground cloud.
