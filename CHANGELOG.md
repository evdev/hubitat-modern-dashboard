# Changelog

## 0.4.85

- **Scheduler:** Skip once leaves out the next run of a schedule, and Undo skip takes that back. Schedules shared with mDash Tablet can be skipped from the tablet too. Update Modern Dashboard.

- **Synagogue:** Google rental calendars are read as text. A calendar could show as not reachable although its link was right. A link to a web page now says that the secret iCal link is needed. Update mDash Synagogue.

## 0.4.84

- **Order:** Lights and other devices with a number in their name are listed by that number: Track 1, Track 2, Track 10. This includes choosing devices for a schedule. An order you arranged yourself, such as Favorites, does not change. Update Modern Dashboard.

- **Side menu:** Fans keeps its place after you reorder the menu. Update Modern Dashboard.

## 0.4.83

- **Synagogue:** Heat that has already come on for the next service is no longer turned back down when the current service ends. Update mDash Synagogue.

- **Synagogue:** When services in one space turn the lights off at different times after they end, an earlier one no longer turns them off during a later one. Update mDash Synagogue.

## 0.4.82

- **Synagogue:** Lights stay on after a service only when a later event in the same space will turn them off. If the next event does not control the lights, they go off when the current one ends. Back-to-back services still keep them on. Update mDash Synagogue.

## 0.4.81

- **Shabbat & holidays:** Havdalah runs and the hub leaves the holiday mode even when the calendar was reloaded during Shabbat or Yom Tov. Update mDash Shabbat and Holidays.

- **Shabbat & holidays:** A test span can be run again one minute after the last one ends, instead of once in four days. The app page says when the next one can run. Update mDash Shabbat and Holidays.

- **Synagogue:** A short event inside a longer one in the same space no longer turns the lights off. They go off when the longer one ends. Update mDash Synagogue.

- **Scheduler:** A schedule that is created, turned on, or moved just after its time waits for its next time instead of running within minutes. A run the hub missed is still caught up. Update Modern Dashboard.

- **Scheduler:** Importing a Simple Automation Rule again after editing it here replaces it instead of adding a second copy. Update Modern Dashboard.

- **Lights:** Turning a second room on or off no longer leaves some of the first room's lights unchanged. Restoring a snapshot keeps a warm bulb at its own color temperature. Update Modern Dashboard.

- **Dashboard:** When the hub fails to read a dashboard file, the browser tries again on the next load instead of keeping the missing-file message until the next version. Update Modern Dashboard.

- **Dashboard password:** If you use the optional password, each device asks for it once after this update. After five wrong passwords, each further try waits 30 seconds. Update Modern Dashboard.

## 0.4.80

- **Thermostats:** Hubitat's built-in Ecobee driver has its own picker, so those thermostats can be selected with the other thermostats. Update Modern Dashboard.

- **Thermostats:** Eco can be turned on while the thermostat is off. The dashboard sets heat, cool, or auto first, then Eco. A room shows Eco while it is on. Update Modern Dashboard.

## 0.4.79

- **Thermostats:** Eco can be turned on from a favorite's mode menu. While Eco is on, the favorite, the room icon, and the mode button show Eco in green. Choosing another mode turns Eco off. Eco stays unavailable while the thermostat is off. Update Modern Dashboard.

- **Dashboard:** A dashboard file that is not installed is left out of the page, so the hub does not log a missing-file error for it. Update Modern Dashboard.

## 0.4.78

- **Dashboard:** A Nest thermostat shows Eco. While Eco is on, the dial shows that range and the usual setpoint stays locked. Favorites show Eco beside the mode. Update Modern Dashboard.

## 0.4.77

- **Dashboard:** After you change a device, the tile stays on that state only if the device changed. If it did not, the tile goes back and a message says to check the device. Update Modern Dashboard.

- **Dashboard:** Shelly, Tasmota, and ESPHome devices are asked again after a command, so the hub learns the new state when their live connection drops. Update Modern Dashboard.

## 0.4.76

- **Dashboard:** A clock that a phone refuses to move still shows the hub's hour and date. Shabbat timeline days keep the hub's date. Update Modern Dashboard.

- **Shabbat & holidays:** Day headings stay on the hub's calendar when the phone is in another time zone. Update mDash Shabbat and Holidays.

- **Synagogue:** Calendar link times stay on the hub's calendar day. Update mDash Synagogue.

## 0.4.75

- **Dashboard:** A schedule keeps the hub's date with its hour. The time tile uses the hub's clock and the phone's 12-hour or 24-hour choice. Update Modern Dashboard.

- **Synagogue:** A service date stays on the hub's calendar day. Update mDash Synagogue.

## 0.4.74

- **Dashboard:** A clock on the phone no longer replaces the hub's hour. Schedules and notifications stay on the time the hub will use. Update Modern Dashboard.

- **Shabbat & holidays:** Candle lighting and the other times stay on the hub's clock. Update mDash Shabbat and Holidays.

- **Synagogue:** Service times are the times the hub will run. Update mDash Synagogue.

## 0.4.73

- **Dashboard:** Clocks show the hub's time. Schedules, notifications, and the time tile stay on that clock when the phone is in another time zone. Update Modern Dashboard.

- **Shabbat & holidays:** Candle lighting and the other times stay on the hub's clock. Update mDash Shabbat and Holidays.

- **Synagogue:** Service times stay on the hub's clock. Update mDash Synagogue.

## 0.4.72

- **Dashboard:** After an update, the dashboard can still read its files from the hub. A schedule import and a test action stay saved. Update Modern Dashboard.

- **Shabbat & holidays:** A saved schedule stays as data the hub can keep. If an update clears the remembered sunrise and sunset, the next check loads them again. Update mDash Shabbat and Holidays.

- **Synagogue:** A saved schedule stays as data the hub can keep. Prayer times still load after an update, and a cleared schedule memory is rebuilt. Update mDash Synagogue.

## 0.4.71

- **Synagogue:** Closed dates stop services for a stretch, such as a renovation or a summer weekday break. Weekday closures leave Shabbat and Yom Tov running. A service that has already started still gets its end cues. Update mDash Synagogue.

- **Synagogue:** One service can warm up earlier without changing the saved program or moving the lights. Agenda shows today's times from the times the hub already loaded. Update mDash Synagogue.

- **Synagogue:** Problem alerts go to the phones chosen in the Synagogue app. Nothing is sent during Shabbat or Yom Tov, and an overnight calendar or times problem waits until morning. A backup downloads the schedule so it can be restored. Calendar links are left out of the backup. Update mDash Synagogue.

## 0.4.70

- **Dashboard:** The first check after an update can still tell whether Shabbat and holidays are paused. Update Modern Dashboard.

## 0.4.69

- **Dashboard:** The menu includes Install app. On Android it installs the app. On iPhone and iPad it shows how to add it to the Home Screen. The item stays hidden once the app is already open from the home screen. Update Modern Dashboard.

- **Dashboard:** A refresh no longer steps into the Shabbat or synagogue app, so a slow refresh does not hold the next schedule. An open Shabbat week stays where it is while the dashboard refreshes. Update Modern Dashboard.

- **Shabbat & holidays:** An action after havdalah still runs after that day leaves the list. A missing sunrise or sunset no longer skips candle lighting. Pause stays paused when an older page is still open. Update Modern Dashboard and mDash Shabbat and Holidays.

- **Synagogue:** Prayer times read sunrise and sunset in the synagogue app, so a dashboard refresh does not delay them. Update mDash Synagogue.

## 0.4.68

- **Dashboard:** A refresh keeps its device cache on this dashboard, so another
  app on the hub does not reuse it. Update Modern Dashboard.

## 0.4.67

- **Dashboard:** Each refresh reuses today's sunrise and sunset, the schedule list,
  and each device's room and capabilities. A room move, a rename, or a driver
  change shows up within 30 seconds, or right away when the app is saved. On,
  off, level, and sensor readings are still read every time. Update Modern
  Dashboard.

## 0.4.66

- **Shabbat & holidays:** The dashboard asks the hub for less on each refresh, and a holiday timeline is built once and reused. A module file added or removed in File Manager can take up to 30 seconds to show up, or shows up right away when the app page is opened. Update Modern Dashboard, mDash Shabbat and Holidays, and mDash Synagogue.

- **Climate:** Select all in the thermostat menu selects every thermostat, including when device ids arrive as text. When they are already all selected, the button says Deselect all. Fans and shades use the same label. Selecting every thermostat in a room still changes the setpoint. Scheduler thermostat steps have the same Select all / Deselect all control.

- **Synagogue:** Optional mDash Synagogue package. A Synagogue tab programs
  prayer times from HebCal, with lights, outlets, locks, and thermostats, and
  can use Shabbat as the template for Yom Tov. Calendars accept a secret
  https or webcal link. Title rules and one-time bookings join the same
  timeline. Install it separately. Update Modern Dashboard and mDash Synagogue.

- **Synagogue:** Opening the tab, saving, and running a cue reuse one schedule
  build instead of calculating it again. Holiday search keeps the cursor in
  the field. Update mDash Synagogue.

## 0.4.65

- **Shabbat & holidays:** Early Shabbat starts at a chosen time when sunset is
  late enough, and stays at candle lighting when sunset is earlier. One week
  can be turned on or off from that week's page. Update Modern Dashboard and
  mDash Shabbat and Holidays.

- **Shabbat & holidays:** **Later, after the next two weeks** opens on a slower
  hub. The list loads first, and a holiday's timeline loads when that holiday
  is opened. Update Modern Dashboard and mDash Shabbat and Holidays.

- **Scheduler:** **Upload** previews a file. **Submit** saves the green rows.
  Update Modern Dashboard.

## 0.4.64

- **Scheduler:** **Upload schedules…** shows which rows will be saved and which
  will be skipped, and the result says what was saved. Update Modern Dashboard.

- **Shabbat & holidays:** after a holiday file is uploaded, the page says
  whether the next action was scheduled, saved but not scheduled, or will be
  tried again shortly. Update Modern Dashboard and mDash Shabbat and Holidays.

- **Dashboard:** lock, unlock, and thermostat modes use their own colors on a
  schedule and on a Shabbat or holiday. Lights and outlets are listed
  separately. Update Modern Dashboard and mDash Shabbat and Holidays.

## 0.4.63

- **Shabbat & holidays:** **Upload schedules…** accepts a Shabbat and holidays
  file when that module is installed. Occasions and template slots in the file
  replace those choices; anything left out stays as it is. The schema is on
  that page, and it can be downloaded or copied. Update Modern Dashboard and
  mDash Shabbat and Holidays.

- **Shabbat & holidays:** candle-lighting or havdalah set to 0 minutes stays at
  0. Update mDash Shabbat and Holidays.

## 0.4.62

- **Scheduler:** the schema on **Upload schedules…** stays off the page. Download
  and Copy still get the full file, and the local download is labeled Local
  Network Download. Update Modern Dashboard.

## 0.4.61

- **Scheduler:** Download and Copy on **Upload schedules…** stay readable, and
  the schema preview is one line. Update Modern Dashboard.

## 0.4.60

- **Scheduler:** **Upload schedules…** shows the schema and device list open.
  The schema can be downloaded or copied, and the paste box can take a JSON
  file. Update Modern Dashboard.

## 0.4.59

- **Shabbat & holidays:** the buttons on a week or holiday line up in two
  columns, and stay on one line when the page is narrow. Update mDash Shabbat
  and Holidays.

## 0.4.58

- **Shabbat & holidays:** a Shabbat week or a holiday can be changed once.
  The usual schedule stays as it is. Update mDash Shabbat and Holidays.

- **Shabbat & holidays:** turning a skipped Shabbat week back on while it is
  in progress lets the rest of the week run. Update mDash Shabbat and Holidays.

- **Scheduler:** Last ran sits on the left and Next run on the right, including
  on a phone. Update Modern Dashboard.

## 0.4.57

- **Shabbat & holidays:** the Active button on a Shabbat week skips only that
  week. Pause every week is on that week's page. A holiday's Active button
  still pauses that holiday. Update mDash Shabbat and Holidays.

- **Shabbat & holidays:** Active and Paused update immediately. Pausing one
  occasion no longer reloads the holiday list. Update mDash Shabbat and Holidays.

## 0.4.56

- **Shabbat & holidays:** holidays more than two weeks away load when that
  section is opened, so the first load stays smaller. Update Modern Dashboard
  and mDash Shabbat and Holidays.

## 0.4.55

- **Scheduler:** the schema on **Upload schedules…** is shown again. It had been
  blank. Update Modern Dashboard.

## 0.4.54

- **Scheduler:** schedules can lock or unlock, open or close blinds, and turn
  fans on or off at a speed that fan reports. A scheduled unlock does not ask
  for the PIN. Update Modern Dashboard.

- **Scheduler:** an assistant on your home network can create schedules. Away
  from home, **Upload schedules…** in the Hubitat app has the schema and a
  device list to give the assistant. Paste the JSON it returns there.

## 0.4.53

- **Shabbat & holidays:** saving a schedule, pausing one occasion, or changing
  settings no longer cancels lights that are still waiting on Do not start, or
  scenes the hub can still catch up. Update mDash Shabbat and Holidays.

- **Scheduler:** a sunrise or sunset time the hub missed still runs if it is
  less than ten minutes late, and it is not run twice. Update Modern Dashboard.

- **Security:** when the dashboard password session is no longer accepted,
  tapping a device asks for the password again.

- **Shabbat & holidays:** a save the hub rejects shows the hub's message.

- **Dashboard:** a refresh that arrives late no longer replaces a newer device state.

- **Scheduler:** a schedule skipped because the hub is in the wrong mode is not
  run later in the catch-up window. Update Modern Dashboard.

- **Scheduler:** turning an expired one-time schedule back on is rejected, and a
  disabled one is kept so its time can be changed. Update Modern Dashboard.

## 0.4.52

- **Scheduler:** a daily or weekly clock time the hub missed still runs if it is
  less than ten minutes late, and it is not run twice. A sunrise or sunset
  schedule keeps its next run when saving the last result fails. Update Modern
  Dashboard.

- **Shabbat & holidays:** a missed start is picked up within the hour, and a
  mode change that arrives a minute late still starts the holiday. Devices held
  for Do not start stay pending until that mode is set. Update mDash Shabbat
  and Holidays.

## 0.4.51

- **Shabbat & holidays:** if the hub does not enter the holiday mode, the change
  is retried and device commands wait. A custom time set for after the end stays
  after the end, and pausing one occasion is saved. Update mDash Shabbat and
  Holidays.

## 0.4.50

- **Shabbat & holidays:** saving a schedule, pausing, and refreshing the calendar
  no longer fail when Hubitat rejects the stored state. Update mDash Shabbat
  and Holidays.

## 0.4.49

- **Shabbat & holidays:** the upcoming list covers the next two weeks. The timing
  sentence states the Early Friday rule. Next moves on when another step still
  has a problem, and Save names that step.

- **Shabbat & holidays:** the later list and room lists use the same chevron as
  the rest of the dashboard. On By device, a longer holiday is drawn longer,
  and the times under a short bar stay apart.
  A selected choice stays marked for assistive technology, and setup progress
  reports the step.

- **Shabbat & holidays:** opening a holiday lists what happens before the bars.
  The bars are taller, and a short segment puts its label underneath. A custom
  time reads as a sentence. On, Off, and Leave as-is work for blinds, fans, and
  locks in a room, and Set works for thermostats.

- **Shabbat & holidays:** the list leads with when the next one starts, and each
  card says whether it follows Shabbat and how many devices it changes. Settings
  is its own screen. The setup wizard runs when the hub modes have not been chosen.

- **Shabbat & holidays:** morning, afternoon, and evening times no longer start
  at 9:00 PM. Close asks before discarding unsaved setup. Remove schedule sits
  apart from the try-now actions, and a device you are not changing says
  Leave as-is. Opening one holiday hides the regular schedules underneath.

- **Shabbat & holidays:** cool, heat, and fan labels in the schedule use dark
  or light text that stays readable on the colored chip.

## 0.4.48

- **Shabbat & holidays:** the timeline expand control is an icon, so the bar
  keeps more of the row.

## 0.4.47

- **Shabbat & holidays:** the schedule preview stays on screen. A dashboard
  refresh no longer restarts it.

## 0.4.46

- **Shabbat & holidays:** setpoints, speeds, positions, and lock labels sit
  inset from the time ticks on each timeline section.

## 0.4.45

- **Shabbat & holidays:** lock timelines show Locked and Unlocked on each
  section. The time tick at each change stays.

## 0.4.44

- **Shabbat & holidays:** fan timelines show each speed, and blind timelines
  show how far open they are. The time tick at each change stays.

## 0.4.43

- **Shabbat & holidays:** a thermostat timeline is red for heat, blue for cool,
  and green for fan, with the setpoint on each section. The time tick at each
  change stays.

## 0.4.42

- **Shabbat & holidays:** candle lighting, night, morning, afternoon, evening,
  havdalah, and custom times can set blinds, ceiling fans, locks, and
  thermostats. Each device uses its own open position, fan speed, or
  thermostat mode. A missed unlock is not replayed after a delay. Update both
  Modern Dashboard and mDash Shabbat and Holidays.

## 0.4.41

- **Shabbat & holidays:** the Modern Dashboard app page does not mention the
  feature unless `mld-holiday.js` is already in File Manager.
- **Scheduling:** thermostat schedules offer only the modes and fan modes the
  chosen thermostats support, and show setpoints in each thermostat's unit
  with its dial's range. A schedule sends only the setpoints its mode uses: a
  heat schedule no longer also sends a hidden cool setpoint, and an off
  schedule sends none. Thermostats without a fan mode no longer report a
  failed run. Saving asks for any missing setpoint and requires heat below
  cool in auto.

## 0.4.40

- **Shabbat & holidays:** `mld-holiday.js` is its own Hubitat Package Manager
  package, **mDash Shabbat and Holidays**. It is not part of Modern Dashboard.
  Install that package only if you want the feature. A Modern Dashboard install
  does not include the file.

## 0.4.39

- **Shabbat & holidays:** the dashboard app no longer tries to install the
  module. `mld-holiday.js` is an optional Hubitat Package Manager file, and
  the feature turns on when that file is in File Manager.

## 0.4.38

- **Shabbat & holidays:** screens have more space between the text and the
  edges of the screen.

## 0.4.37

- **Scheduling:** deleting a schedule asks you to confirm first.

## 0.4.36

- **Shabbat & holidays:** Other Holidays lists every holiday that has a
  schedule and falls after the next two weeks.

## 0.4.35

- **Shabbat & holidays:** each schedule on the list can be paused. A paused
  schedule stays listed and does not turn lights on or change the hub mode
  until you resume it.

## 0.4.34

- **Shabbat & holidays:** holidays after the next two weeks stay on the list,
  folded under Later until you open them.

## 0.4.33

- **Shabbat & holidays:** the list shows the next time for every holiday that
  has a schedule, not only the ones in the next two weeks.

## 0.4.32

- **Shabbat & holidays:** the one-line timeline marks the time each light changes.

## 0.4.31

- **Shabbat & holidays:** each time step has a Next button at the top as well
  as the bottom, so a long light list does not have to be scrolled past.

## 0.4.30

- **Shabbat & holidays:** the expanded timeline marks the time each light
  changes, the same way it marks midnight.

## 0.4.29

- **Shabbat & holidays:** an On button is gold only when that choice is selected.

## 0.4.28

- **Shabbat & holidays:** schedule rows, the light timeline, and the setup
  questions are easier to scan. On, off, and skip are distinct, and each step
  shows how far along you are.

## 0.4.27

- **Shabbat & holidays:** each light’s timeline fits on one line. Expand opens
  a closer view split across several lines. Night and morning questions note
  that a light can also go the other way.

## 0.4.26

- **Shabbat & holidays:** brightness and white balance use the same drag tracks
  as the rest of the dashboard.

## 0.4.25

- **Shabbat & holidays:** havdalah only turns off the lights you choose. The
  “turn off what is still on” option is gone.

## 0.4.24

- **Shabbat & holidays:** a saved schedule can be removed. Extra times on a
  night, morning, afternoon, or evening step can be removed too.

## 0.4.23

- **Shabbat & holidays (optional):** a separate child app and dashboard script
  schedule lights and outlets for Shabbat and Yom Tov, and change hub mode at
  candle lighting and havdalah. Times come from HebCal for the hub’s location.
  Each holiday can reuse the Shabbat schedule, start from it, or be skipped.
  Upcoming occasions appear on the Schedules list. A timeline shows each light
  on and off across the whole span, including a two- or three-day holiday.
  If the hub was off, light changes from the last two hours that never ran are
  caught up. Install from Hubitat Package Manager as an optional app, and upload
  `mld-holiday.js`.

## 0.4.22

- **Rename:** on Lights, Favorites, Blinds, Fans, Sensors, Thermostats, or Music,
  **More options → Rename**, then tap a name. Lights and Sensors can also rename
  a room title. Device renames write Hubitat’s Device Label. Room renames write
  the hub room name and keep that room’s devices. **Done** leaves the mode.
  **Unassigned** cannot be renamed.

## 0.4.21

- **Thermostats:** Fan / Dry / Dehumidify cards use the green accent (including
  `fan_only` from drivers). The status dot pulses green in those modes instead
  of inheriting heat/cool color.

## 0.4.20

- **Thermostats:** Fan-only cards show **Fan** on the setpoint instead of a dash.
  Dry / Fan / Dehumidify use the mode name on the now-temp line so those states
  stay readable.

## 0.4.19

- **Music:** HomeKit / media-transport devices (`mediaTransport`) can be selected
  in app preferences and appear on the Music tab with play/pause/stop (and
  volume when advertised). Bluetooth speakers show only when they have volume or
  transport; TTS-only announcement speakers are not listed. Volume uses
  `setVolume` or `setLevel`; play falls back to stop when the driver has no
  pause command.
- **Sensors:** C-8 Pro BTHome / Shelly BLU devices stay on the Sensors tab
  (typed pickers or Other / generic sensors), not Music.

## 0.4.18

- **Fix:** dashboard boot no longer dies with “Cannot reach hub” when the
  default tab is Sensors, Music, Blinds, Fans, or Favorites with those tiles.
  0.4.17 deferred `app-post3.js`, but that chunk now also owns those views;
  first paint called them before they existed. Parser-load post3 again (as in
  0.4.16). Cameras/scheduler can still use the existing on-demand loader.
- **Thermostats tab:** on narrow phones the mode pill no longer collapses into
  a circle (`Coo` / `Of`). Name uses leftover space; setpoint and +/- stay
  content-sized so Cool/Heat/Off remain readable.

## 0.4.17

- **Fix:** dashboard boot no longer dies with `schedulesLoadedFromHub is not defined`
  (local and cloud). A leftover scheduler flag ran after `/data` and replaced the
  UI with a connection error.
- **Boot:** cameras/scheduler JS (`app-post3.js`) loads after the first render
  instead of blocking the initial parse. Opening those tabs still waits on the
  same loader.

## 0.4.16

- **Fix:** dashboard boot no longer dies with `schedulesLoadedFromHub is not defined`
  (local and cloud). A leftover scheduler flag ran after `/data` and replaced the
  UI with a connection error.
- **Scheduler:** the Then line for a thermostat schedule names the device and
  states the climate setting once (for example `Living Room · Cool 72°`). One
  or two thermostats keep their names; three or more collapse to
  `3 thermostats · Cool 72°`. It no longer treats a Hubitat device id such as
  `37` as a count, and it no longer repeats the mode (`cool · cool 72°`).

## 0.4.15

- **Thermostats tab:** restore compact three-column cards on phones (name and
  status, setpoint, mode controls). Names wrap to two lines at a slightly
  larger size; the “now” temperature stays on the bottom of every card; the
  setpoint omits °F so on/off rows keep even control spacing; +/- buttons are
  a bit larger; long HVAC modes wrap to two lines in the pill.

## 0.4.14

- **Thermostats tab:** restore the compact three-column cards on phones (name
  and status, setpoint, mode controls). Cards are slightly taller so a long
  HVAC mode can wrap to two lines in the pill, names wrap instead of
  truncating, and the current “now” temperature is a bit larger.

## 0.4.13

- **Thermostats tab:** restore compact cards on phones. Name, setpoint, and
  mode controls were stacking on typical phone widths, so only a few thermostats
  fit on screen. Phones now use a short two-line card; wider layouts keep the
  original one-row controls. Mode names still scale to fit the pill instead of
  clipping.

## 0.4.12

- **Thermostats:** overflow **Reorder** on the Thermostats tab rearranges thermostat
  cards (drag or up/down) and saves the order on the hub. Lights still reorders
  rooms and quick-nav icons.
- **Thermostats:** HVAC mode labels on the card pill shrink to fit so long names
  are not clipped; the pill size stays the same.
- **Build:** File Manager JS/CSS must stay ≤ **120 KB** (blobs near 124 KB have
  truncated). Favorites tile CSS moved into `mld-app.css`, and HTML-tile helpers
  into `mld-app-core.js`, so `mld-app-core.js` / `mld-app-post.js` keep headroom.
- **Scheduler:** Register sun and one-time jobs with `overwrite: false` so multiple
  schedules can share `scheduledJobHandler`. After a sunrise/sunset fire, re-arm
  only that schedule instead of unscheduling every pending job.
- **Scheduler:** Five-minute cleanup rebuilds jobs only when a past one-time row
  was pruned. Midnight re-arm moved to 00:01 so it does not compete with midnight
  clock schedules.
- **Scheduler:** Corrupt `schedulesJson` no longer looks like an empty list; save/
  toggle/delete/import fail closed instead of wiping stored schedules.
- **Scheduler:** Reject hub-mode trigger/action loops (including setting the same
  mode). Missing or failed devices are recorded on `lastResult` instead of looking
  like a full success.
- **Scheduler:** Persist the rapid mode-transition guard across asynchronous hub
  events, retry failed sun re-arms without rebuilding sibling jobs, and reject
  impossible one-time calendar dates.
- **Scheduler UI:** Cloud dashboards refresh the schedule list while Scheduler is
  open; a failed load shows retry instead of “No schedules yet.” Create/Save
  ignores double-taps. Times follow hub timezone. **Run actions now** states that
  it ignores pause and mode rules.
- **Scheduler UI:** Serialize mutations and reject stale refresh responses. Pending
  row actions stay disabled across polling renders, and failed manual runs no
  longer display a success message.
- **Fix:** move HTML tile card helpers into `mld-app-post.js` so scheduler UI can
  ship in `mld-app-post3.js` under Hubitat Cloud’s JS size limit.
- **Build:** Preserve unrelated packages in the shared HPM repository catalog and
  rebalance order-persistence helpers to restore File Manager size headroom.

## 0.4.11

- **Logging:** device commands write Hubitat info lines tagged `manual` or
  `automation {name}` so Logs can distinguish a dashboard tap from a scheduler
  run (per-device schedule traces no longer require Debug logging).
- **Scheduler fix:** sunrise/sunset/one-time automations no longer overwrite each
  other. One dispatcher is armed for the earliest clock, sunrise/sunset
  (including offsets), or one-time schedule and runs every automation due at
  that instant together. This removes shared-handler overwrites, duplicate
  `runOnce` entries, same-second state races, and midnight cancellation of
  00:00 jobs. Hubitat single-threaded app execution protects schedule updates;
  a five-minute watchdog recovers missed callbacks without deleting due
  one-time actions first.

## 0.4.10

- **Scheduler:** The generated name fills the name field on every wizard step and
  updates as you change devices, on/off, or time. Edit it to keep a custom name.

## 0.4.9

- **Scheduler:** Blank schedule names now save as a readable default — device or
  room, on/off (or thermostat mode/setpoint), and time — instead of
  “Daily 7:30 PM lights”. The name field placeholder is “unfinished automation”
  until save.

## 0.4.8

- **Lights:** Room cards show temperature from multi-sensors (motion + temperature,
  etc.) even when the device is only in a Sensors picker, not Temperature sensors.
  Dedicated temp sensors and thermostats still take priority.

## 0.4.7

- **Thermostats:** Comfort extras on the dial popup when the driver supports them —
  Dry/Fan modes, Comfort fan speeds (quiet through powerful), and vane position.
  Ordinary thermostats keep the existing mode / fan mode / fan speed rows.

## 0.4.6

- **Fix:** Favorites reorder drag moves the gap into the tile you hover, including
  Compact pairs and mixed-size grids. Hovering a neighbor occupies that cell
  instead of requiring a midpoint/quadrant cross.

## 0.4.5

- **Scheduler:** Simple Automation import names the second (opposite on/off) schedule
  `(on)` / `(off)` instead of `(2nd time)`, and only splits when `at2T` is time,
  sunrise, or sunset (leftover midnight `at2Time` is ignored).
- **Fix:** Favorites reorder on iOS Safari no longer clips Compact tile up/down buttons.
  Compact tiles kept a short display height (`overflow: hidden`); WebKit ignored
  `min-height`, so the 2×2 overlay was cut off.

## 0.4.4

- **Fix:** Reorder drag works in iOS Safari (and iOS Chrome/PWA). Pointer capture was
  cancelling the gesture; reorder now matches the dimmer/thermostat touch path.

## 0.4.3

- **Fix:** Hub mode changes validate against `location.modes` by mode **name** (Hubitat
  returns `Mode` objects, so `contains(String)` falsely rejected valid modes).
- **Fix:** Hub mode POST uses silent error handling so a failed JSON POST no longer
  flashes a false error before the GET fallback succeeds; failed changes roll back
  the optimistic UI immediately.

## 0.4.2

- **Scheduler fix:** subscribe to hub `systemStart` and re-arm schedules, sun/mode
  subscriptions, HSM, notifications, and triggers after a hub reboot. Quartz cron
  often survives reboot, but `runOnce` (sunrise/sunset/one-time) and location
  subscriptions do not without this. Open the app and hit **Done** once after
  upgrading so the new subscription is registered.

## 0.4.1

- **UX:** Remove quick-nav **More** menu — Scenes, Hub mode, and Security are back
  on the main icon row. Keeps the 0.4.0 cloud chunk layout (icon tips and scroll-fade
  hints in core).

## 0.4.0

- **Fix:** Rebalance JS chunks so `mld-app-post2.js` stays under Hubitat Cloud's
  118 KB OAuth/MQTT limit — quick-nav **More** menu, scroll-fade hints, and icon
  tips moved into `mld-app-core.js`. Restores a working cloud dashboard after
  0.3.100 pushed post2 over the limit.

## 0.3.100

- **UX:** Quick-nav **More** menu tucks Scenes, Hub mode, and Security behind a ⋯
  button on the icon row (still available in the drawer and nav reorder).
- **UX:** Overflow **Preferences** menu reorganized into Layout, Navigation,
  Appearance, Sound & feedback, and Connection sections with clearer labels.
- **Fix:** Lock and garage door tiles on Favorites resolve live device state by ID
  so controls stay accurate after list refreshes.

## 0.3.99

- **UX:** Custom tips on icon-only controls and slide-to-save/restore buttons (room
  On/Off, whole-house All on/off, quick-nav icons) — hold on touch or focus to see
  what tap vs slide does.
- **UX:** Quick-nav scroll fade hints when tabs overflow on narrow screens; tighter
  topbar layout on small phones.
- **Scheduler:** Hub mode trigger/condition/action pickers hide when no hub modes are
  configured instead of showing an empty placeholder.
- **Companion app:** Drop outdated note that the cloud URL must include
  `/dashboard` in the path.

## 0.3.98

- **Companion app:** Redesigned preferences — **Get started** steps, styled local/cloud
  link cards, color callouts for warnings and setup status, device counts in section
  titles, and optional sections auto-collapse when empty. **Dashboard options** tucked
  under an advanced section.

## 0.3.97

- **Fix:** Lock, garage, HSM, and hub-mode optimistic UI now refreshes the visible
  popup when opened over another tab (e.g. Locks opened from Favorites) instead of
  only updating the hidden tab underneath.

## 0.3.96

- **Locks:** Show **Locking…** / **Unlocking…** while a command is in flight; tiles
  stay responsive and clear when the hub confirms the settled state.
- **Garage doors:** Longer optimistic window (15s) for opener travel; show
  **Opening…** / **Closing…**; allow reversing mid-travel (close while opening,
  open while closing).
- **HSM:** Security panel updates optimistically on arm/disarm/cancel, rolls back
  on failure, and ignores stale status in the command response when it does not
  match the requested mode.

## 0.3.95

- **Fix:** Hub mode and HSM tiles update from live hub events instead of staying
  stuck on optimistic UI until a timed refresh. Hub mode changes apply over
  WebSocket; HSM status/alert events clear the lock immediately.
- **Fix:** HSM **Arm all** no longer overwrites an armed intrusion state with
  disarmed when the hub only reports the all-disarmed → disarmed transition.

## 0.3.94

- **Fix:** Garage door tiles on Favorites refresh after open/close commands and
  clear optimistic state when the hub reports the settled position (opening→open,
  closing→closed).
- **Fix:** Lock tiles on Favorites refresh after lock/unlock; optimistic state clears
  when the hub confirms the new lock value instead of blocking updates until timeout.

## 0.3.93

- **Fix:** Camera HD/SD label now sets on the button element directly during tile
  create (media is not under the tile yet, so querySelector found nothing).

## 0.3.92

- **Cameras:** Trigger notification overlays load the high/main go2rtc stream by
  default (falls back to the sub stream when HD is unavailable).

## 0.3.91

- **Fix:** Camera HD/SD toggle button now syncs its label after the button is
  added to the tile, so the initial state displays correctly on load.

## 0.3.90

- **Fix:** Public PWA icon URLs must not be fetched before publish — GitHub’s
  `raw.githubusercontent.com` CDN can cache a pre-push **404** for that exact path
  (even after the file lands on `master`). Bumped versioned icon filenames and made
  `verify:pwa` local-only unless `--remote` is passed after publish.

## 0.3.89

- **UX:** Tablet trigger setup is rewritten around plain language — inviting empty
  state, story-style rule list (“When Front Door opens → show Porch Cam…”), live
  preview while editing, optional short names, friendlier field labels, camera
  duration only when a camera is chosen, and cooldown tucked under **Quiet between
  repeats**. Camera “none” uses a real enum sentinel (same class of Hubitat footgun
  as the old empty duration key).

## 0.3.88

- **Fix:** Camera overlay auto-dismiss duration (default and per-rule override) could
  stay stuck at 60s. Hubitat mishandles an empty-string enum key for “Use default”,
  and sometimes stores labels like `15 seconds` instead of `15` — both made parsing
  fall back to one minute. Override now uses a `default` sentinel; duration parsing
  accepts keys and labels; the test action message reports the duration it queued.

## 0.3.87

- **PWA:** Icon art reverted to the sharpened 0.3.83 E1 Marque (metallic gradient
  m, soft contact shadow, subtle background vignette) after feedback that the
  0.3.86 flat redesign wasn't wanted. Ships under a new versioned filename
  (`mld-icon-512-0.3.87.png`) so there's no collision with the already-published
  0.3.86 flat asset.

## 0.3.86

- **Fix:** Root-caused the recurring "icon still looks soft after reinstall" reports.
  `raw.githubusercontent.com` caches by **path only** and ignores query strings for
  its cache key — every `?v=<version>` bump on `mld-icon-512.png` was cosmetic; the
  CDN kept serving whichever bytes it had cached at that exact path until its own
  TTL happened to expire, regardless of version. Icon URLs now put the version in
  the **filename** (`mld-icon-512-0.3.86.png`) so each release is a brand-new path
  with nothing stale to collide with. `verify:pwa` now does a byte-for-byte
  comparison against the published asset instead of trusting a 200 response.
- **PWA:** Also redrew the E1 Marque icon completely flat — solid background (no
  vignette), solid silver/gold glyph tones with a hard-edged highlight facet
  instead of a smooth gradient, and no blurred contact shadow.

## 0.3.84

- **Fix:** Give the sharpened E1 Marque icon a new cache-busting release URL. The
  prior `0.3.83` 512px URL was cached by GitHub before its replacement asset was
  published, so Pixel continued receiving the old, softer image.

## 0.3.83

- **PWA:** Sharper E1 Marque icon — 4× supersampled edges, analytical arches, a
  slightly larger glyph, plus a public **1024px** icon so Pixel splash / launcher
  does not upscale a soft 512 (same public release-PNG install contract).

## 0.3.82

- **PWA:** Switch app icon to E1 Marque — silver geometric **m** with a gold dash
  beneath (no ring). Keeps the public release-PNG install contract.

## 0.3.81

- **Fix:** Android PWA install — manifest link uses `crossorigin="use-credentials"` so
  Chrome fetches the OAuth manifest correctly; service worker registers from the first
  JS chunk with a stable OAuth-only URL (no `dash_session`); SW uses `skipWaiting` /
  `clients.claim()` for faster control; manifest adds stable `id`; SW response includes
  `Service-Worker-Allowed`.

## 0.3.80

- **Fix:** Keep Android / Pixel PWA install on the 0.3.77 contract after the soft
  plaque icon change — hub manifest and apple-touch / favicon use public release
  PNGs only (no data-URI inlining, no Hubitat Cloud PNG proxy). Added
  `npm run verify:pwa` regression guard.

## 0.3.79

- **PWA:** New soft plaque app icon — circular enamel ring, luminous M, rose-gold
  accent (replaces the organic live-wire “M”).

## 0.3.78

- **Fix:** Trigger tones play when no arm/shunt switch is configured. Previously
  `readAlertsArmed()` treated a missing switch as shunted, so rule and test tones
  were dropped and labeled “shunted” even with nothing to shunt.

## 0.3.77

- **Fix:** Restore Android / Pixel PWA installability after the 0.3.76 regression.
  The small hub-generated manifest now references public release PNGs; Hubitat's
  OAuth rendering path corrupts proxied binary PNG responses and caused Chrome to
  suppress the install prompt.

## 0.3.76

- **PWA:** Reduced the hub-generated manifest by replacing inlined icon data with
  tokenized icon URLs and split `any` / `maskable` icon entries. The hub-proxied
  icon URLs proved incompatible with Chrome installability and were replaced in
  0.3.77.

## 0.3.75

- **PWA:** Organic “M” app icon (cyan live-wire with amber tip); manifest icons use
  `any maskable` purpose.
- **Fix:** Apple-touch / favicon links include `?v=` cache buster; OAuth `access_token`
  appends correctly when the hub inlines the icon as a data URI.
- **Preview:** Local preview always renders icons from `lib/pwa-icons.mjs` (not stale
  `dist/` PNGs).

## 0.3.74

- **Fix:** Cloud dashboard blank / missing icons — move favorites embed CSS injector into
  `mld-app-core.js` so `mld-app.js` stays under Hubitat Cloud’s ~118 KB OAuth/MQTT limit
  (trigger work had pushed it over).
- **Fix:** Trigger Add/Edit no longer uses Hubitat `href` `params` (which caused
  `String.call()` errors). Edit/Add/Save/Cancel run on the same `triggersPage` via
  buttons and `state`.
- **Build / docs:** Enforce **118 KB** only for cloud-critical JS (`mld-app.js`,
  `mld-app-post3.js`); all File Manager blobs remain ≤ 124 KB. README documents the rule.
- **Fix:** Deleting a trigger rule from the list no longer sets the edit-page return flag,
  so the next Add/Edit opens the form instead of the “Rule deleted” bridge.
- **Fix:** Acknowledging a notification prunes linked text-only trigger actions (and clears
  the notification link on live camera/tone actions) so ghosts cannot fill the queue.

## 0.3.73

- **Fix:** Trigger rule save/delete return via a bridge page so Hubitat `nextPage` navigation
  stays reliable.
- **Fix:** Deleting a trigger rule returns to the rules list; stale rule IDs show a clear
  message.
- **PWA:** Refreshed app icon — cleaner dashboard tile motif with maskable safe-zone
  compliance.

## 0.3.72

- **Fix:** Saving a trigger rule returns to the trigger rules list instead of leaving the
  edit page in a stale state.
- **Fix:** Trigger rule edit page adds top **Back to trigger rules** navigation and
  `nextPage` linkage for Hubitat page flow.

## 0.3.71

- **Fix:** Trigger rule edit pages open correctly — Hubitat passes href params as the page
  method argument; rule ID is stored in state for reliable edit navigation.
- **Fix:** Trigger rules list Edit/Add links use explicit `name:` for reliable Hubitat navigation.
- **Fix:** Dashboard triggers section auto-expands when triggers are enabled or any trigger
  device pickers / arm switch are configured.
- **Fix:** Remove unnecessary `submitOnChange` on trigger device pickers and arm switch.

## 0.3.70

- **Dashboard triggers:** companion-app rules (contact open, motion active, button)
  can show a near full-screen muted camera overlay, play a browser tone, and queue
  notification text on open dashboards. Configure under **Dashboard triggers**
  (collapsed section) → **Edit trigger rules…**.
- **Sound shunt:** pick a Hubitat switch (ON = tones armed). Rule Machine / Mode
  Manager / dashboard overflow **Trigger tones armed** can flip it; camera overlays
  and notification text still run when shunted. Per-tablet **Notification & trigger
  sounds** preference stays local.
- **Camera overlay:** covers most of the viewport with Dismiss / Escape / auto-dismiss
  (default 60s, configurable); go2rtc uses video-only so the stream stays muted.
- **Notifications:** **Dismiss** and Escape now acknowledge on the hub (synced across
  tablets), matching **Mark as Read** — no more local-only snooze for Dismiss.
- **Triggers hardening:** combo sensors subscribe to every attribute used by rules;
  post3 load failure falls back to the notification popup; trigger WS also refreshes
  notifications; password-gate unlock reconciles pending camera actions; add-rule form
  resets; missing source/camera devices are flagged in the rule list.

## 0.3.69

- **Fix:** HTML tile renames persist correctly — overrides save on the hub, reload after
  refresh, and survive cancel/reorder; clearing a rename removes the override when it
  matches the live hub title.
- **Fix:** `/data` includes `htmlTitles`, `htmlSizes`, and `htmlZooms` so renamed HTML
  favorites stay in sync across devices without a separate layout fetch.
- **Fix:** HTML title override map stays synced across JS chunks (no reassignment that
  broke post2/post3 rename UI).

## 0.3.68

- **Favorites:** compact dimmable lights show the brightness % in the footer.

## 0.3.67

- **Favorites:** compact dimmable lights — tap the tile body to toggle on/off (same as
  switches); tap the name to open light settings (Brightness tab by default).

## 0.3.66

- **Fix:** Hubitat Groovy compatibility for native RTSP cameras and HTML title overrides
  — avoid unsupported safe-navigation / Elvis patterns in camera and tile catalog paths.

## 0.3.65

- **Cameras:** native **RTSP Camera Stream** devices (Hubitat C-8 Pro) on the Cameras tab
  via the hub MJPEG proxy (`/hub2/videoStream/<id>.mjpg`); new **Cameras (native RTSP)**
  picker in app settings alongside go2rtc.
- **Fix:** favorites layout save no longer freezes HTML tile titles — only explicit
  user renames are stored as overrides; live hub/Tile Builder titles keep updating.

## 0.3.64

- **Fix:** move HTML tile rename/picker UI out of `mld-app-post3.js` so that chunk
  stays under Hubitat Cloud's ~122 KB OAuth/MQTT response limit. 0.3.63 had grown
  post3 to ~123 KB, which could prevent the scheduler (and cameras) module from
  loading on the cloud URL.

## 0.3.63

- **Favorites:** dimmable lights can use compact size — bulb dot toggles on/off, tap the
  name to open light settings (Brightness tab by default).
- **HTML tiles:** rename tiles from Favorites reorder (**Rename** on the Size sheet);
  titles are stored on the hub as `htmlTitles` (Tile Builder descriptions live in driver
  state and aren't readable by the app).

## 0.3.62

- **Scheduler UI:** mode-restricted schedules show when they won't run in the current hub
  mode (e.g. "Won't run in Night mode") with allowed modes listed; label reads **Next
  trigger** when a mode restriction is set.

## 0.3.61

- **Scheduler:** one-time schedules must be in the future when saving (client-side
  validation).

## 0.3.60

- **Scheduler UI:** schedule list rows show clearer **When** / **Then** lines, mode
  restrictions, and **Next** / **Last ran** status (with relative times like "in 5 min").
  Tap a row to edit; disabled schedules are visually dimmed.

## 0.3.59

- **Scheduler:** import Simple Automation Rules from a Hubitat App Export paste in
  the companion app (**Dashboard options → Import Simple Automation Rules…**).
  Supports time/sunrise/sunset, **Mode Changes**, Set Level / Set Temperature (CT),
  and second-time anti-actions; unsupported items are skipped with an on-page reason.

## 0.3.58

- **Scheduler fix:** save/toggle rollback no longer uses Groovy `?.[]` safe-index (unsupported
  on Hubitat), so schedule validation errors are handled correctly.

## 0.3.57

- **Scheduler fix:** daily clock cron now uses valid Quartz day fields (`* * ?`) so daily
  schedules register and fire on the hub.
- **Scheduler fix:** sunrise/sunset times use `getSunriseAndSunset` (with offsets and date)
  instead of invalid `location.sunrise(opts)` / `location.sunset(opts)` calls.
- **Scheduler fix:** weekly `nextFire` parses day names (`MON`–`SUN`); mode-restricted skips
  still advance/re-arm the next run; one-time schedules are consumed on skip.
- **Scheduler fix:** location mode/sun subscriptions are cleared on re-init to avoid
  duplicate mode-trigger runs after app updates.
- **Scheduler:** save/toggle validate payloads and return an error (with rollback) when a
  schedule cannot be armed, instead of reporting success with a blank next run.
- **Scheduler fix:** `nextFire` no longer returns the just-elapsed minute after a run.
- **Scheduler:** fires, mode skips, and Test runs write `log.info` lines to Hubitat Logs
  (per-device command traces still require Debug logging).

## 0.3.56

- **HTML tiles:** Tile Builder `tileDescriptions` JSON is used for catalog and Favorites
  titles (e.g. `tile3` → "Sprinkler Schedule") instead of raw attribute names.
- **Lights:** color popup title prefers the hub device name over the room display label.

## 0.3.55

- **Lights:** color/CT/RGB popup header shows the device name (level/Kelvin/RGB readout
  moves below as secondary text).
- **Favorites:** compact tiles use fixed heights so stacked pairs and four-across layouts
  stay even; compact thermostat dial shrinks in stacks.

## 0.3.54

- **Fix:** rebalance JS upload chunks so `mld-app-post2.js` stays under the hub
  124 KB File Manager limit (hub notification popup code moved to `mld-app-post.js`).

## 0.3.53

- **HTML tiles:** zoom range extended to include **50%** (now 50%–150%).

## 0.3.52

- **HTML tiles:** Favorites reorder **Size** sheet adds a **Zoom** control (75%–150%)
  for HTML content, independent of card size; persisted as `htmlZooms`.

## 0.3.51

- **HTML tiles:** hub sends HTML bodies only for favorited/active tiles (not every
  Tile Builder slot on each poll), and tiles lazy-load when scrolled into view.
- **Perf:** Tile Builder `roomsCSS` / `alignRoomTilesCSS` are read only when an
  active tile from that device needs them.

## 0.3.50

- **Favorites:** add **HTML** tiles (overflow **Add tile → HTML**) for Hubitat device
  attributes that publish dashboard HTML — including Tile Builder Storage Driver
  `tile1`–`tile26`, vehicle/status drivers, and similar integrations.
- **App settings:** new **HTML source devices** picker (`capability.*`); attributes are
  discovered automatically. Favorited tiles load HTML content; catalog listing is
  metadata-only to keep `/data` small.
- **Theme:** HTML tiles use the mDash card chrome plus a minimal font/color/transparent
  background bridge; source table colors and styling are preserved.
- **Local-only:** oversized Tile Builder file stubs that embed hub `http://…/local/`
  content work on the local dashboard URL; cloud HTTPS may block them.

## 0.3.49

- **Favorites:** on the Favorites tab, wide layouts show up to four compact tiles
  side by side; phone-sized layouts keep the existing vertically paired compact stacks.

## 0.3.48

- **Notifications:** separate **Popup** and **Tile** notification device pickers in the
  app — create popup and/or tile mDash Notifications children from settings.
- **Favorites:** add **Notifications** tiles (overflow **Add tile → Notifications**)
  showing unread messages from tile devices newest-first; tap **×** to mark read.
  Resizable like other favorite tiles; multiple tiles share the same queue.

## 0.3.47

- **Shades:** position slider and % readout only when the driver supports
  `setPosition` / `setLevel`; **Stop** only when the driver supports
  `stopPositionChange` / `stop` (open/close-only motors no longer show a dead slider).
- **Thermostats:** fan mode uses `fanAuto` / `fanOn` / `fanCirculate` when available;
  fan mode changes hold optimistically until the hub confirms.

## 0.3.46

- **Fix:** HPM driver install after rename — new driver package UUID so HPM runs a fresh
  install instead of upgrading the old Virtual Notification code entry (Hubitat rejects
  in-place namespace/name changes). Delete any orphaned notification drivers under
  **Drivers Code** after updating if you installed manually during beta.

## 0.3.45

- **Fix:** HPM driver install — manifest now fetches `drivers/mDashNotifications.groovy`
  (source) instead of `dist/drivers/`; driver Groovy aligned with Hubitat conventions.

## 0.3.44

- **Change:** notification driver source file renamed to `mDashNotifications.groovy`
  (HPM URL and bundle install path updated; no legacy Virtual Notification filename).

## 0.3.43

- **Change:** notification driver renamed from Virtual Notification to **mDash Notifications**
  (HPM `alternateNames` keeps Match Up working for the old name).

## 0.3.42

- **Fix:** notification subscriptions clear correctly when devices are removed from the
  picker — uses `unsubscribe("notificationDeviceEvent")` instead of per-device unsubscribe.

## 0.3.41

- **UI:** hub notifications appear as a top banner without dimming or blurring the
  dashboard behind them.

## 0.3.40

- **Fix:** notification sounds play when enabled — chime no longer dismissed instantly;
  foreground uses Web Audio (OS notifications are often silent while the dashboard is open).
- **Fix:** notification sounds toggle no longer shows a misleading "muted" toast when enabling
  or when notification permission is still pending.

## 0.3.39

- **Change:** Groovy namespace renamed from `modernlights` to `mDash` (app + Virtual
  Notification driver). HPM package UUIDs unchanged; manifest includes `alternateNames`
  for Match Up. Run HPM **Update** — do not uninstall. If notification popups stop after
  update, recreate the Virtual Notification device from app settings.

## 0.3.38

- **Fix:** HPM Virtual Notification driver install — publish `dist/drivers/VirtualNotification.groovy`
  (manifest URL was 404; Hubitat tried to compile the error page as Groovy).

## 0.3.37

- **Fix:** Virtual Notification driver is now a required HPM component so **Update**
  installs it automatically (was optional and easy to miss during update).

## 0.3.36

- **Fix:** notification queue timestamps use Hubitat `now()` instead of blocked
  `System.currentTimeMillis()`.

## 0.3.35

- **Notifications:** create the Virtual Notification child device from the app
  settings page (no manual Devices → Add Virtual Device step).
- **Fix:** Virtual Notification no longer enqueues the same message twice (driver
  was emitting two attributes; handler now also dedupes rapid same-text events).
- **Fix:** notification child device is only auto-selected when created — removing
  it from the picker is preserved across Done / app save.
- **Fix:** notification sound uses a transient OS notification that is closed
  immediately so the dashboard popup is the only lasting UI.
- **Perf:** LAN WebSocket notification events fetch slim `GET /notifications`
  instead of a full `/data` refresh.
- **Notifications:** app-created Virtual Notification device is a normal hub
  device (rename/delete under Devices) instead of a locked component device.

## 0.3.34

- **Notifications:** Virtual Notification driver plus SmartApp picker so Rule Machine
  and other apps can send messages to the dashboard.
- **Notifications:** unread messages show as a popup queue — **Close** snoozes for
  5 minutes on this screen only; **Mark as Read** dismisses permanently on the hub.
- **Notifications:** optional **Notification sounds** preference (default off) uses
  the browser/OS notification sound — no packaged audio files.

## 0.3.33

- **Favorites:** compact sensor tiles show the sensor icon, value, name, and a small
  kind label (e.g. Temp, Humidity, Lux) for quicker scanning.

## 0.3.32

- **Fix:** lock favorites and lock tiles keep optimistic locked/unlocked state longer
  (7s) so the UI does not snap back before the hub confirms the command.
- **Fix:** tapping a compact thermostat favorite opens the thermostat popup without
  closing the Favorites view first.

## 0.3.31

- **Favorites:** lock tiles can use **Compact** size — tap the tile to toggle lock/
  unlock; unlocked shows an open lock icon in red, locked shows a closed lock icon.
- **Favorites:** thermostat tiles can use **Compact** size — mini ring shows current
  temp; setpoint and mode beside it; ring turns red/blue/green when heating/cooling/
  fan is running (gray when off); tap opens the full thermostat popup.

## 0.3.30

- **Sensors:** overflow option to show all sensors in one flat list grouped by type
  (instead of by room); each card shows its room in the meta line.
- **Favorites:** overflow reorder item reads **Reorder/Resize** on the Favorites tab.
- **Favorites:** a lone compact tile in a stack uses a single-cell height instead of
  leaving an empty half.

## 0.3.29

- **Favorites:** reorder mode pairs adjacent **Compact** tiles in the same stacked cell
  as normal view, with drag-and-drop and move buttons respecting the stacks.

## 0.3.28

- **Favorites:** compact tiles pair into one standard-size cell instead of dense-grid
  packing, so mixed-size layouts stay predictable and reorder mode stays stable.

## 0.3.27

- **Favorites:** add **Time** tiles from the overflow menu — live clock cards with
  **Just the time**, **Time with seconds**, or **Time with date** styles and the usual
  size presets. Time tiles reorder with devices and embeds and sync across devices.

## 0.3.26

- **Favorites:** sensor tiles put the star in the top-right and hide the bottom row
  when there is no battery readout, so compact sensor favorites take less space.
- **Favorites:** embed iframe cards support more size presets — **Compact**,
  **Square**, **Portrait**, **Full row**, **Large**, and the existing **Standard**,
  **Wide**, **Tall**, and **Fill screen** — so dashboards can match varied page layouts.
- **Favorites:** sensor favorites can use **Square** size.

## 0.3.25

- **Favorites:** tile sizes use named choices (**Compact**, **Standard**, **Wide**,
  **Square**, **Full row**, **Tall**, **Fill screen**) — tap **Size** in reorder mode
  to open a picker instead of cycling grid codes. Sizes still save per tile and adapt
  across phone and desktop layouts.
- **Favorites:** refreshed PWA icons.

## 0.3.24

- **Favorites:** embed iframes no longer reload on tab switches — Favorites uses a
  persistent panel that is shown/hidden in place (browsers reload iframes if moved
  in the DOM, which broke the earlier park/reattach approach).

## 0.3.23

- **Favorites:** embed iframes no longer reload when switching category tabs — live
  frames are parked off-DOM and reattached so in-widget state (e.g. Google Calendar
  view) is preserved. Provider cookies still depend on the browser after a full refresh.

## 0.3.22

- **Fix:** cloud boot crashed with `M.mergedSensorList is not a function` (shown as
  "Cannot reach hub") — post3 called `updateQuickNavVisibility` before exporting its
  functions onto `__MLD`, so the chunk aborted and sensors/cameras helpers never
  registered. Chunk exports are now assigned before the chunk body runs.

## 0.3.21

- **Fix:** cloud dashboard could fail with "Cannot reach hub" after embed-card growth —
  Hubitat Cloud drops oversized OAuth `/data` responses (~128 KB MQTT limit). Schedules
  are omitted from cloud `/data` and loaded on demand via `GET /schedules`. CSS is split
  into `mld-app.css` + `mld-app-post.css` so styles stay under the File Manager blob limit.

## 0.3.20

- **Fix:** cloud dashboard could show only a bare top bar (All on/off) after embed-card
  work — Hubitat Cloud drops OAuth responses near its ~128 KB MQTT limit, and
  `mld-app-post2.js` had grown to ~122 KB (it hosts boot/`init`). Rebalanced chunks so
  post2 stays ~81 KB; shades/fans/sensors/scenes move to post3, which loads with the
  other scripts again (no longer deferred).

## 0.3.19

- **Performance:** cloud File Manager asset cache no longer clears on every dashboard
  HTML load. It re-reads `mld-index.html`, compares its embedded `?v=` (plus Groovy
  app version) to the cache generation, and only invalidates JS/CSS when that changes —
  so HPM file updates still apply without Done/reboot, while unchanged reloads keep the
  warm in-memory cache.

## 0.3.18

- **Fix:** cloud dashboard could keep serving stale JS after File Manager updates
  (HPM), while local LAN worked — local loads `/local/mld-*` directly; cloud used an
  in-memory asset cache that did not refresh until Done/reboot. Interim fix cleared the
  cache on each HTML load (refined in 0.3.19).

## 0.3.17

- **Fix:** dashboard could fail to leave the loading shell when Favorites had an
  HTTPS embed card plus saved device sizes — size lookup assumed every favorite
  entry had a device (`e.dev.i`) and threw on embed entries.

## 0.3.16

- **Fix:** favorites embed cards could disappear or ignore saved layout after `/data`
  refresh — embed and layout arrays are updated in place so all JS chunks share the
  same `__MLD` references.

## 0.3.15

- **Favorites:** embed cards style and layout load with the main dashboard (not only
  after the deferred JS chunk), so the Favorites tab looks correct on first open.
- **Favorites:** embed editor and reorder mode no longer lose embed state when live
  `/data` refreshes arrive from another chunk.

## 0.3.14

- **Favorites:** HTTPS embed cards — add iframe widget URLs (Google Calendar embed,
  weather widgets, etc.) from overflow **Add embed** or the empty state. Cards are
  sandboxed, lazy-loaded, resizable (standard / wide / tall / near full-screen),
  expandable to a temporary full-viewport overlay, and can interleave with device
  favorites. Only absolute `https://` sources are accepted; use the provider’s
  iframe embed link (normal websites often refuse framing). **Open** always
  available as a fallback.

## 0.3.13

- **Favorites:** new **tall (2×4)** size preset for thermostats, locks, shades, fans,
  music, and valve sensors — same three choices for all of them: **square** (default),
  **full**, and **tall**. Garage doors keep full / square / wide.
- **Favorites:** denser grid on tablets — square and tall tiles span two rows so
  standard compact tiles tuck beside them without stretching.
- **Favorites:** on wider screens, **full** presets for controlled devices use a
  horizontal layout (setpoints and mode buttons, lock icon + actions, shade slider,
  fan speed, music transport, valve open/close) so controls stay on one row.
- **Favorites:** sensor favorite cards update type/alert styling correctly on live
  status changes.

## 0.3.12

- **Favorites:** lock tiles support full and square sizes only (wide removed);
  existing lock favorites saved as wide migrate to square automatically.
  Garage doors still support wide.

## 0.3.11

- **Favorites:** on phones, wide/square/standard/compact tiles use a single column
  (only full-width favorites span two columns).
- **Favorites:** wide lock tiles — horizontal layout with icon, name, and side-by-side
  Lock/Unlock buttons; icon-only buttons on narrow screens.
- **Favorites:** thermostat tile mode colors update correctly on live status changes.

## 0.3.10

- **Favorites:** larger lock icons on favorite tiles; square preset shows Lock/Unlock
  labels again with slightly taller buttons.

## 0.3.9

- **Favorites:** lock tiles use blue open/closed lock icons that update with state;
  unlocked tiles get a red border and tint so status is obvious at a glance.

## 0.3.8

- **Favorites:** lock tiles show a centered lock icon with locked/unlocked styling;
  square preset uses icon-only Lock/Unlock buttons to fit the layout.
- **Favorites:** size saves are more reliable when device metadata loads after the
  first paint — sizes are kept through hub sync instead of being dropped locally.

## 0.3.7

- **Favorites:** square tile preset uses a true 1:1 aspect ratio at every breakpoint
  (including phones) instead of fixed heights that could overflow or clip.
- **Favorites:** lock and garage square tiles — tighter layout, status hidden in
  favor of name + stacked Lock/Unlock buttons that fit the square.

## 0.3.6

- **Favorites:** tile sizes load immediately from a local cache on open, then sync
  with the hub when `/data` arrives — no flash of default sizes on refresh.
- **Favorites:** reorder mode shows live size previews when cycling presets,
  including on phone resize/rotation.
- **Favorites:** lock and garage door tiles lay out correctly in square and wide
  size presets.

## 0.3.5

- **Fix:** favorites tile sizes could fail to save — the JS chunk rewriter now
  handles object spread (`{...favoriteSizes}`) so reorder/size changes persist
  correctly.

## 0.3.4

- **Favorites:** responsive tile-size layout on phones — 2-column and single-column
  breakpoints, content-based heights instead of crushed aspect ratios.
- **Favorites:** clearer reorder overlay — Size button uses a 2×2 control grid on
  standard/compact tiles, improved tap handling, and updated on-screen hints.

## 0.3.3

- **Favorites:** customizable tile size per favorite — in Reorder mode, tap the size
  button on each tile to cycle through allowed presets (standard, wide, compact for
  lights/outlets/sensors; full, square, wide for locks, shades, fans, and music;
  thermostats: full or square). Sizes are saved on the hub and sync across devices.

## 0.3.2

- **Favorites:** reorder favorite tiles from the Favorites tab via overflow menu
  → Reorder. Drag handles and move buttons update the saved favorites order;
  compact tiles reflow responsively while wide favorites stay full-width.
- **Dashboard options:** choose which category tab opens on first load (Lights by
  default; falls back to Lights when the chosen tab has no content).
- **Setup:** hub file login uses `127.0.0.1` (HPM pattern) with clearer log messages
  for rejected login vs missing session cookie.

## 0.3.1

- **Setup:** Hub file access credentials persist in app state (Hubitat clears password
  fields on save); cached hub login cookie with clearer errors when File Manager reads
  fail or hub admin login is wrong.
- **Setup:** improved missing-file and Hub Login Security guidance on the companion app page.

## 0.3.0

- **Thermostats:** All thermostats bulk control shows mode buttons even when drivers
  omit `supportedThermostatModes`, so you can pick heat/cool before adjusting setpoints.
  Room multi-thermostat groups stay setpoint-only.

## 0.2.99

- **Performance:** defer `mld-app-post3.js` (Cameras + Scheduler) until after the first
  Lights render; load on demand when those tabs open, with retry on failure.
- **Local dashboard:** post3 URL carried in page meta so direct `/local/` asset rewrites
  still work when Hub Login Security is off.

## 0.2.98

- **Performance:** data-first startup — load `/data` immediately instead of blocking on
  `/auth/status`; password gate opens only on 401. Session renewal still arms from
  `/data` when a saved session is active.

## 0.2.97

- **Performance:** in-memory File Manager asset cache on the hub (cleared on app update;
  version-keyed, ~768 KB cap).
- **Performance:** versioned CSS/JS served with long-lived `immutable` cache headers;
  HTML, JSON, and API responses use `no-store`.
- **Local dashboard:** when opened on LAN without Hub Login Security, CSS/JS load
  directly from `/local/mld-*` instead of through the app proxy.

## 0.2.96

- **Build:** esbuild minifies CSS and JS at build time (more headroom under the 124 KB
  File Manager limit per chunk).
- **Deploy:** `mld-app-pre.js` removed — constants from `src/app-pre.js` are merged into
  `mld-app.js`; HPM and manual installs now ship **11** File Manager assets (was 12).

## 0.2.95

- **Logging:** server-side failures (commands, batch, async light jobs, hub mode, HSM, scenes, scheduler) now write to Hubitat Logs with device and error context.
- **Debug logging:** optional preference under Dashboard options; logs command traces when enabled and auto-disables after 30 minutes. Passwords and PINs are never logged.
- **Debug logging:** auto-off timer re-arms after hub reboot and no longer resets on unrelated app saves.

## 0.2.94

- **Companion app:** reorganized preferences on a single page — dashboard links near the top, device pickers split into Lights & outlets, Climate, Shades/fans/media, Locks & garage, Sensors, and Cameras; Options, hub mode/scenes, and scheduler merged under Dashboard options; password and HSM merged under Security & access; About and Light control collapsed by default.
- **Quick nav:** optional toggles to hide **Hub mode** and **Scenes** from the dashboard quick menu.
- **Cameras:** camera reorder requires the local dashboard URL; removed unused full-screen expand overlay (HD toggle remains in-grid).

## 0.2.93

- **Cameras:** overflow layout picker (1 / 2 / 3 columns) on the Cameras tab; preference saved per device.

## 0.2.92

- **Cameras:** HD toggles high-res stream in the grid tile (no expand overlay); button nudged up and right.

## 0.2.91

- **Cameras:** HD button on dual-stream tiles (initial in-place stream switch).

## 0.2.90

- Thermostat fan modes: hide fan controls when `supportedThermostatFanModes` is
  missing or empty, matching Hubitat’s built-in dashboards (no default Auto /
  Circulate / On list).

## 0.2.89

- **Cameras:** even larger reorder controls (80px touch targets, wider overlay padding)
  on the Cameras tab.

## 0.2.88

- **Cameras:** larger reorder controls (drag handle and up/down buttons) for easier
  touch use on the Cameras tab.

## 0.2.87

- **Cameras:** manual reorder on the Cameras tab via overflow **Reorder** — drag handle and up/down buttons on each tile; order syncs across devices (`cameraOrder`).

## 0.2.86

- **Sensors:** security and life-safety tiles show **Last activity ·** (not enrollment or other driver internals).
- **Sensors:** typed sensor cards only include card-worthy secondary readings in `ex[]` (battery, temperature, humidity, illuminance, pressure, CO₂/CO); generic sensors still discover other non-skipped attrs.
- **Backend:** fall back to Hubitat `getLastActivity()` when drivers omit `lastActivity` / `lastOpened` timestamp attributes.

## 0.2.85

- **Cameras:** grid tiles use go2rtc sub/low stream (`u`); tap a tile for full-screen main/high stream (`uh`) from grouped go2rtc Camera devices (`streamRoles`).
- **Backend:** parses `streamRoles` on camera devices and emits separate WebRTC embed URLs for grid vs expand.

## 0.2.84

- **Cameras:** always embed `webrtc.html?media=video+audio`; unmute via go2rtc’s own
  player controls (removed redundant mDash mute toggle that only switched stream tracks).

## 0.2.83

- **Local mode:** Android cloud no longer shows “You’re home” whenever a local URL
  is known. An authenticated `/lan-probe` request uses Chrome Local Network Access
  and a one-time, no-store nonce; the banner appears only when the hub echoes that
  nonce. Removed silent auto-redirect based on recent local use.

## 0.2.82

- **Cameras:** hide the Cameras tab unless the dashboard is opened via the local hub URL
  (not cloud HTTPS), so go2rtc HTTP embeds never trigger mixed-content “Not secure” warnings.

## 0.2.81

- **Fix:** move Cameras tab code (WebRTC embeds, mute/unmute, viewport gating) into
  `mld-app-post3.js` so `mld-app-post2.js` stays safely under the 124 KB File Manager
  limit — restores a working dashboard while keeping 0.2.79 camera features.
- **Cameras:** mute button SVG constants moved to `mld-app-pre.js` to save chunk space.

## 0.2.80

- **Cameras:** hide search bar on the Cameras tab via layout class (more reliable than
  toggling the search element directly).

## 0.2.79

- **Cameras:** switch to go2rtc **WebRTC** embed (`webrtc.html`) — lower latency than
  `stream.html`; streams start muted (`media=video`).
- **Cameras:** working mute/unmute per tile (toggles `media=video+audio`); only one
  camera unmuted at a time; auto-mute when a tile scrolls off-screen.
- **Cameras:** hide the search bar on the Cameras tab.

## 0.2.78

- **Cameras:** new Cameras tab (requires **Enable tabs**) for go2rtc Camera devices —
  live streams load from your LAN go2rtc server when each tile scrolls into view, and
  stop when off-screen or when leaving the tab.
- **Cameras:** companion app picker and stream URL derivation from go2rtc snapshot URLs;
  use the local hub dashboard URL (not cloud) unless the phone can reach go2rtc via VPN.

## 0.2.77

- **UI:** hide **Expand all rooms** when the current view has no collapsible room
  sections (Lights tab or Sensors quick popup).

## 0.2.76

- **Rooms:** companion app option to hide temperature and thermostat indicators on
  room cards (default on); climate-only rooms are hidden from the Lights tab when off.
- **Dashboard password:** sessions invalidate when the password is disabled or changed;
  password gate dismisses automatically when protection is turned off (including while
  the gate is open).

## 0.2.75

- **Blinds:** shade commands route correctly when a device is also listed as a light
  (e.g. Switch Level shades); `/device` refresh returns shade state/position.
- **Blinds:** live updates handle `windowBlind`, `level`, and `switch` events; position
  parsing tolerates non-integer hub values.
- **Blinds:** reconcile and WebSocket paths share shade refresh logic so dual-listed
  devices stay in sync.

## 0.2.74

- **Blinds master popup:** Open/Close stay clickable while shades move so you can
  reverse direction; active state and slider update immediately on bulk commands.
- **Blinds:** optimistic UI clears when the hub reports the settled open/closed state
  even if we still held opening/closing.

## 0.2.73

- **Scheduler:** optional "Hide scheduler" app preference — hides the Scheduler tab and stops all schedule jobs on the hub while keeping saved schedules for re-enable.
- **Scheduler:** clear in-progress draft when disabled; preview server mirrors hub 403/empty-schedules behavior.
- **Scheduler:** nav reorder and About section respect the hide-scheduler preference.

## 0.2.72

- **Blinds:** three device pickers — Window Shade, Window Blind, and Switch Level —
  so dimmer-style shade/blind drivers (Virtual Shade, many community motors) can be
  selected even when they lack Window Shade. Migrates selections from the prior
  Virtual Shade-only picker. Position/status fall back to `level` / `switch`;
  open/close/set/stop fall back to on/off/`setLevel` when needed.
- **Docs:** Switch Level shade picker limitation documented — Hubitat lists every
  dimmer there; select only real shades/blinds, not ordinary lights.

## 0.2.71

- **Blinds:** support Hubitat's built-in **Virtual Shade** driver — separate picker,
  position from `level` when `position` is absent, and open/close/set/stop commands
  fall back to switch/level drivers when Window Shade commands aren't available.

## 0.2.70

- **Thermostats tab:** fix +/- on quick thermostat cards — setpoint changes no longer
  run full dial-popup rendering when the dial is closed (which could abort the hub
  command and skip the card refresh).

## 0.2.69

- **Deploy fix:** build now asserts split JS chunks have no bare cross-chunk
  references; fixes `activeTab` in quick-popup width sync (`M.activeTab`).

## 0.2.68

- **Deploy fix:** JS chunk rewriter now expands object shorthand (`{ foo }`) to
  `{ foo: M.foo }` so cross-chunk references resolve correctly in **All fans** /
  **All blinds** and other split code.

## 0.2.67

- **Deploy fix:** build splitter no longer rewrites object shorthand properties
  (`{ foo }`), which broke **All fans** / **All blinds** bulk controls and other
  chunk code; build now runs `node --check` on every JS chunk.

## 0.2.66

- **Fans:** **All fans** top-bar control on the Fans tab — multi-select target menu,
  then turn selected fans on/off or set a common speed.
- **Blinds:** **All blinds** top-bar control on the Blinds tab — multi-select target
  menu, then open, close, or set position for the selection.
- **Docs:** HPM install instructions updated — **Modern Dashboard** is in the default
  Hubitat Package Manager repository (no custom repo URL required).
- **Docs:** File Manager asset count corrected to 12 files (`mld-app-core.js`);
  scheduler and plain-switch descriptions aligned with current app behavior.

## 0.2.65

- **Sensors:** filter chips count merged tiles in every matching category — for
  example, a temp+humidity tile appears under both Temperature and Humidity filters.

## 0.2.64

- **Sensors:** new Shock / glass-break picker and tile type.
- **Sensors:** motion, contact, shock, leak, smoke, and presence tiles show when
  the device last reported activity (for example, "Last · 3 min ago").
- **Sensors:** improved multi-picker merge — temperature + humidity or illuminance
  stays temperature-primary; temperature + generic keeps the generic primary with
  temperature in the footer; alert types stay primary with other readings secondary.
- **Sensors:** filter chips reflect the merged tile type (temp+humidity counts as
  Temperature).

## 0.2.63

- **Sensors:** multi-capability devices show one tile with the primary reading large
  and up to four secondary readings (humidity, light level, pressure, CO₂, and more).
- **Sensors:** devices in both Temperature and Humidity pickers merge into one
  temperature-primary tile with humidity secondary.
- **Sensors:** temperature-only selections surface other environmental readings when
  the hardware reports them; live WebSocket updates cover secondary attributes.

## 0.2.62

- **Ceiling fans:** better compatibility with more fan drivers — correct speed
  names when the hub stores a name→level map, plus `setFanSpeed` / `setLevel`
  fallbacks when `setSpeed` isn’t available.
- **Ceiling fans:** speed buttons fall back to low/medium/high when a driver
  reports dim levels instead of speed names.
- **Favorites:** a device in both Lights and Fans pickers shows as a fan tile.

## 0.2.61

- **Lights:** devices in each room sort alphabetically by their displayed name.
- **Sorting:** case-insensitive alphabetical order across category tabs (Fans,
  Blinds, Outlets, Music, Thermostats, Locks, and more).
- **Favorites & Outlets:** light and outlet tiles show the full device name
  instead of the shortened room-stripped label.

## 0.2.60

- **Lights:** devices within each room are sorted alphabetically by their displayed
  name (after room-prefix stripping).

## 0.2.59

- **Ceiling fans:** new Fans tab for `FanControl` devices — tap to turn on/off (hub
  restores last speed), use +/− to step through supported speeds. Works with typical
  3/4-speed AC fans and DC fans that report their own speed list.
- **Fans & Blinds:** smoother live updates, scroll position kept on refresh, and
  full-height lists in category tabs.
- **Fans:** blade animation speed matches the selected speed.
- **Deploy fix:** JS files rebalanced so HPM/File Manager upload stays under the
  hub’s per-file size limit.

## 0.2.58

- **Fans & Blinds:** live status updates without rebuilding the whole list; scroll
  position is kept when the dashboard refreshes.
- **Fans:** blade animation speed matches the selected speed (works with multi-step
  DC fans, not just low/medium/high).
- **Category tabs:** Fans and Blinds lists use full tab height instead of a short
  clipped scroll area.

## 0.2.57

- **Ceiling fans:** new Fans tab for `FanControl` devices with on/off (hub
  restores last speed) and +/− to step through supported speeds. Works with
  typical AC 3/4-speed fans and DC fans that report a speed list.

## 0.2.56

- **Sensors:** grouped by room with collapsible sections, type labels, search, and
  expand/collapse-all.
- **Lights:** room On/Off controls are hidden when a room has no lights.
- **Thermostats:** mode and fan buttons match what each device actually supports,
  including heat-only or cool-only units and drivers that report limited fan modes.
- **Thermostats:** tap a thermostat in Favorites or the Thermostats view to open
  that unit’s controls. In rooms with more than one thermostat, use the target
  picker to switch units; mode and fan controls apply to one selected unit at a
  time.

## 0.2.55

- Thermostat dial mode/fan controls always follow the open device’s own
  `supportedThermostatModes` / `supportedThermostatFanModes` (not a merge of
  other units in the room).

## 0.2.54

- Thermostat fan modes: empty `supFM` from the driver means no fan controls (not
  “unknown”).
- Favorites thermostat tap opens that device’s dial, not the room’s first
  thermostat.

## 0.2.53

- Thermostat supported modes/fan modes: emit normalized comma-separated strings in
  `/data` (handles collections, JSON arrays, and quoted tokens).
- Thermostat dial: build mode buttons only from the device’s supported mode list
  (no hidden placeholder buttons).

## 0.2.52

- Thermostat list attributes: normalize bracketed string values (JSON or
  comma-separated) into a properly quoted JSON string array in `/data`.

## 0.2.51

- Thermostat list attributes: serialize Hubitat collections as a JSON string array
  via `jsonStr` per item (avoids `JsonOutput` quirks on driver list values).

## 0.2.50

- Thermostat supported modes/fan modes/fan speeds: serialize Hubitat list attributes
  as JSON arrays in `/data` and parse them reliably in the UI (fixes drivers that
  expose only `cool`/`off` or similar subsets).
- Thermostat dial: honor empty `supM` / `supFM` from the device instead of
  substituting default mode lists.

## 0.2.49

- Thermostat fan modes: read `supportedThermostatFanModes` when drivers expose it
  (fallback to `supportedFanModes`).
- Thermostat mode buttons: enforce `display: none` when hidden so unsupported modes
  do not leave empty gaps in the dial popup.

## 0.2.48

- Sensors tab: room headers collapse/expand on tap, expand/collapse-all works in
  Sensors view, and rooms start expanded unless previously collapsed.
- Lights view: hide room On/Off controls when a room has no lights.

## 0.2.47

- Sensors view grouped by Hubitat room with collapsible room sections, type
  sub-labels within each room, and search/filter support across the room layout.

## 0.2.46

- Companion app preferences cleanup: unlock PIN lives under **Locks / garage
  doors**; thermostat quick-menu toggle sits with the thermostat picker (removed
  separate Locks and Thermostats sections).

## 0.2.45

- Companion app: locks and garage door openers moved to a dedicated **Locks /
  garage doors** preferences section (clearer than mixing with other device types).

## 0.2.44

- Garage door support in the **Locks** quick-nav popup: select devices with
  `capability.garageDoorControl`, open/close controls, favorites, and optional
  unlock PIN on open (same PIN as locks).

## 0.2.43

- Fix Sensors tab empty for authorized non-temperature sensors: Hubitat can leave
  Groovy field constants null (same class of bug as session TTL). Sensor type
  tables are now methods, and device pickers are read via direct input fields
  instead of `settings[name]`.

## 0.2.42

- Dashboard password sessions: use `dashSessionTtlMs()` method instead of a Groovy
  field (Hubitat could leave the constant null); safer session sequence handling.

## 0.2.41

- Dashboard password sessions: store opaque tokens in hub state with sliding 7-day
  renewal via new `/auth/renew` endpoint (replaces signed tokens that broke on hub
  password changes and sandbox limits). Client renews server-side on activity.

## 0.2.40

- Fix multi-sensors disappearing from the Sensors view when they are also
  authorized as temperature sensors or another dashboard device type.
- Add an **Other / generic sensors** picker for devices that only expose
  Hubitat's base Sensor capability.

## 0.2.39

- Remove optional offline device indicator (deferred; see
  [docs/deferred/offline-device-status.md](docs/deferred/offline-device-status.md)).

## 0.2.38

- Category quick-nav icons align left (scrollable row) instead of centered.

## 0.2.37

- Optional **Show inactive devices as offline** companion setting (removed in 0.2.39).

## 0.2.36

- Dashboard password: re-sync session from localStorage after unlock; derive expiry
  from signed token prefix when missing; retry /data once on 401 before re-prompting.

## 0.2.35

- Dashboard password unlock: avoid `Long.toHexString` and `JsonOutput.toJson` in the
  unlock handler (Hubitat sandbox blocks them); use decimal djb2 sig and manual JSON.
- Unlock errors now include a `detail` field surfaced in the password gate UI.

## 0.2.34

- Dashboard password unlock: use stateless signed sessions (djb2 hash) instead of
  server-side session map — avoids Hubitat sandbox failures from `Random` and
  session state writes that caused "an unexpected error occurred" on unlock.

## 0.2.33

- Dashboard password sessions: store opaque tokens in app state instead of
  SHA-256/HMAC (Hubitat sandbox blocks `MessageDigest`). Unlock and API calls now
  renew sessions server-side; client uses `expiresAt` from the hub.

## 0.2.32

- Dashboard password gate: skip polling/refresh while the gate is open; dedupe
  concurrent `ensureDashboardAccess` calls; avoid clearing the password field when
  the gate is already showing.

## 0.2.31

- Outlets tab: dedicated card layout with centered socket graphic, status, and name
  (2-column grid); room tiles keep the compact inline layout.

## 0.2.30

- Category tabs on by default for new users (localStorage unset → enabled).
- Outlets quick-nav and tile icon use a blue gradient socket graphic.

## 0.2.29

- Fix Category tabs / non-Lights views crashing with `ReferenceError: activeTab is
  not defined`. The chunk rewriter treated ternary `? activeTab : …` like an object
  key and skipped the `M.` prefix after the 0.2.28 core split.

## 0.2.28

- Fix cloud dashboard blank after 0.2.27: Hubitat cloud gateway times out serving
  `mld-app.js` above ~120 KB (`HTTP 504`, `globalThis.__MLD` never loads). Split
  thermostat/core UI into new `mld-app-core.js` so `mld-app.js` is ~41 KB again.
- Keep shared sensor state (`sensors[]`, `replaceList`, etc.) in bootstrap `mld-app.js`
  so `render()` can hydrate `/data` without crashing.
- File Manager install is now 12 files (add `mld-app-core.js`).

## 0.2.27

- Fix dashboard password flow on hub: validate session expiry from the token (not only
  client-side sliding expiry), retry auth after HTTP 401 instead of showing a generic
  connection error, and fall back to GET unlock when POST body parsing fails on Hubitat.
- Bust browser cache after updates: script/CSS URLs in `mld-index.html` include the app
  version query string so hubs no longer keep serving stale JS after File Manager uploads.

## 0.2.26

- Fix password unlock hanging forever: `closeDashboardGate()` cleared `gateState`
  before the unlock promise could resolve, so `/data` never loaded after Unlock.

## 0.2.25

- Fix blank dashboard after password feature: move password-gate UI out of
  `mld-app.js` into `mld-app-post2.js`. Part1 was only ~3 KB under Hubitat's 128 KB
  File Manager limit and could truncate on upload.

## 0.2.23

- Optional dashboard password: enable in app preferences to require a password
  before the dashboard loads. Successful unlock keeps a server-signed session that
  slides forward for seven days while the dashboard is used; after a week of
  inactivity the password is required again.
- Dashboard session expiry uses Hubitat `now()` instead of `System.currentTimeMillis()`.
- Fix valve Open/Close UI not updating after visiting Sensors then Favorites:
  `updateSensorCard` preferred detached Sensors-tab cards over live Favorites cards.

## 0.2.22

- Re-land valve controls and sensor normalization with fixes for the blank-dashboard
  regression from 0.2.18/0.2.20:
  - Hubitat valves picker uses `capability.valve` (lowercase).
  - Sensor/valve UI moved into `mld-app-post2.js` so `mld-app-post.js` stays near the
    previously working ~118 KB size.
  - `/data` without a `valves` array no longer breaks room/light rendering.

## 0.2.21

- Revert 0.2.20 (valve controls and sensor normalization) — restores the previous
  stable release.

## 0.2.20

- Re-land valve controls and sensor normalization from 0.2.18.
- Fix Hubitat valves picker: use `capability.valve` (lowercase). Capital
  `capability.Valve` in 0.2.18 could break Groovy compile and leave the dashboard
  shell empty aside from All on/All off.

## 0.2.19

- Revert 0.2.18 (valve controls and sensor normalization) — restores the previous
  stable release.

## 0.2.19

- Revert 0.2.18 (valve controls and sensor normalization) — restores the previous
  stable release.

## 0.2.17

- Companion app option **Show outlets in separate Outlets tab** — when enabled,
  outlets move from Lights room cards to a dedicated Outlets quick-nav view.
- Removed **Switches (not lights or outlets)** companion app picker — plain
  switches had no dashboard UI; use **Outlets** or **Lights** instead.

## 0.2.16

- Outlets appear as socket-style tiles in rooms (favorites supported); room and
  house on/off and light snapshots still control lights only.

## 0.2.15

- HPM manifest and README link to the published Hubitat Community release thread.

## 0.2.14

- Nav reorder mode: drag-only (no arrow buttons), handle above each icon; search bar hidden while reordering.

## 0.2.13

- Reorder category nav icons (lights, locks, scenes, etc.) alongside rooms; order syncs across devices via the hub.
- Popup panels use safer viewport sizing on narrow screens; lock PIN hint wraps long text.
- Scheduler view stays in sync when switching tabs or popups.

## 0.2.12

- Central thermostat target menu: toggle select-all off, deselect individual units down to none; controls disable when nothing is selected.

## 0.2.11

- All-thermostats popup: choose which thermostats to control via a multi-select target menu.
- Favorites star only appears for devices that support favorites.

## 0.2.10

- All-lights and room slide buttons: tap works reliably; incomplete slides no longer fire a ghost click.
- App resume refreshes data without resetting open popups unless the page was hidden.

## 0.2.9

- Unified slider thumb positioning across tile dimmers, shade sliders, level tracks, and color-temperature controls (shared inset math and edge gutters).
- Tile dimmer sliders use an inner clip layer so the warm gradient and dim overlay match popup/scheduler tracks.

## 0.2.8

- Scheduler time picker: tap hour or minute to open a scroll-wheel sheet (12h and 24h).
- Level/dimmer track uses an inner clip layer so the warm gradient and dim overlay align at the edges.

## 0.2.7

- Scheduler time picker uses +/- stepper buttons with hold-to-repeat (12h and 24h).
- Dimmer and color-temperature slider thumbs align correctly at track edges via CSS positioning.
- Scheduler device-action step gets clearer headings, hints, and room-grouped layout.

## 0.2.6

- Dimmer sliders and color-popup level track use a warm brightness gradient with a dim overlay (matches tile drag-to-dim behavior).
- Scheduler brightness and white-balance controls use the same drag tracks instead of native range inputs.

## 0.2.5

- Sensor cards show battery percentage in the bottom-left corner (temperature sensors and other sensors with a battery attribute).
- Temperature sensor battery included in `/data` and updated live via WebSocket.

## 0.2.4

- PIN pad shows a clear "Wrong PIN. Try again." message on incorrect entry (HSM and lock unlock).

## 0.2.3

- HSM popup semantic state colors: status banner, mode buttons, and section labels reflect armed, arming, disarmed, monitoring, and alert states.
- HSM backend subscribes to `hsmStatus`/`hsmAlert` events and persists state for more reliable status after commands and refreshes.

## 0.2.2

- Optional navigation drawer: overflow menu toggle moves search and category icons into a side menu; topbar shows the active category (Lights, Scheduler, etc.).
- Scheduler 12/24-hour display preference in app settings; times stay stored in 24-hour form for reliable firing.

## 0.2.1

- Scheduler UI touch optimization: larger tap targets, improved typography, and row/room-header tap-to-toggle on device pickers.
- Fix scheduler nav flicker by decoupling visibility from post3 chunk load.

## 0.2.0

- Scheduler MVP (Phase 1): create, edit, enable/disable, delete, and test schedules from the dashboard.
  - Triggers: daily, weekly (day-of-week picker), and one-time (date+time picker); one-time schedules self-delete after firing.
  - Actions: lights (per-room or per-device on/off, dimming for dimmers, white-balance for CT-capable devices), thermostats (mode, heat/cool setpoints, fan mode), and hub mode.
  - Each schedule shows last run and next run; per-row toggle with distinct enabled/disabled colors.
  - Groovy backend persists schedules in `state.schedulesJson`, arms jobs via Quartz `schedule()` (daily/weekly) and `runOnce()` (one-time), recomputes next-fire with a 7-field cron parser, re-arms on `updated()`/`installed()`, and prunes past one-time schedules every 5 minutes. Endpoints: `/schedules` (GET), `/schedules/save`, `/schedules/delete`, `/schedules/toggle`, `/schedules/test`.
- Scheduler Phase 3: sunrise and sunset triggers with minute offsets for daily and weekly schedules.
  - Sun-based schedules use `runOnce` and re-arm on fire, at midnight, and when hub `sunriseTime`/`sunsetTime` events update.
  - Dashboard step 1 offers Clock / Sunrise / Sunset with preset and custom offsets; shows today's computed time when available via `sunTimes` in `/data`.
- Scheduler Phase 4: hub mode as trigger and optional mode condition on time-based schedules.
  - **When mode changes** trigger fires via `subscribe(location, "mode", …)` when the hub enters the selected mode.
  - **Restrict to modes** optional condition on daily, weekly, once, and sun-time schedules; hidden for mode triggers.
- Scheduler Phase 2: switches and outlets as separate scheduler action types.
  - Companion app device pickers for plain switches and outlets; streamed in `/data` as `plainSwitches` and `outlets`.
  - Scheduler workflow step 2 shows Switches/Outlets only when devices are configured; step 3 supports per-room selection with on/off only.
- Scheduler infrastructure: fourth JS chunk (`mld-app-post3.js`) housing the scheduler UI; build enforces 128 KB limit on all four app chunks.

## 0.1.9

- Local/cloud mode switching: overflow menu links, editable local URL, Android cloud banner, and remembered local access.
- House snapshot slides on **All on** / **All off** with slide-confirm thumb UI; refined room snapshot gesture and animation.
- App JS split into three File Manager chunks (`mld-app-post2.js`) to stay under hub size limits.
- Light command metering uses `runInMillis`; snapshot timestamps use Hubitat `now()`.

## 0.1.8

- Motorized shades & blinds: device picker, room tiles, quick popup with open/close/pause and drag-to-position.
- Light snapshots: slide-to-save and slide-to-restore per room or whole house.
- Bulk room/house light on/off; configurable metering, on/off optimization, and activation optimization for snapshots.
- Build-time size checks for `mld-app-pre.js` and `mld-sw.js`.

## 0.1.7

- Default dashboard and PWA title renamed to **mDash**.
- HSM quick popup: shield icons for arm/disarm modes and cancel-alert button.
- Fix music master transport and popup close across JS chunks (`postCall`); build-time check for part-1/part-2 symbol leaks.

## 0.1.6

- Documentation pass: community post draft, HPM registry guide, CHANGELOG, NOTICE, bundle READMEs, PWA description, generated `repository.json`, setup page copy.
- Groovy Devices section intro; `communityLink` in HPM manifest (update URL after forum post).

## 0.1.5

- Updated HPM, README, and SmartApp descriptions emphasizing minimal setup, smart device names, PWA, and hub-only hosting.
- Apache 2.0 LICENSE; author and version metadata centralized in `build.mjs`.

## 0.1.4

- HPM asset URLs track `master/dist` for reliable updates.
- README documents custom repository URL and common HPM update pitfalls.

## 0.1.3

- Cross-chunk `postCall` fixes for lock/music optimistic popups and thermostat quick-popup refresh.

## 0.1.2

- Hub mode icons and thermostat popup fixes.

## 0.1.1

- Expanded HPM package description.

## 0.1.0

- Initial public release: room-grouped dashboard, HPM support, PWA assets, File Manager deployment.
