// mDash Shabbat and Holidays — optional child app.
// Calendar and time rules match lib/holiday-core.mjs (HOLIDAY_API_VERSION 2).
// Occasions: shabbat; Tishrei 1,2 roshHashana; 10 yomKippur; 15,16 sukkot; 22,23 shemini;
// Nisan 15,16 pesachFirst; 21,22 pesachLast; Sivan 6,7 shavuot.
import groovy.transform.Field

// Span shells and expanded actions survive from one hub run to the next.
// Callers may read them and must not change them.
@Field static Map HOLIDAY_BUILT = new java.util.concurrent.ConcurrentHashMap()
@Field static Map HOLIDAY_ENSURED = new java.util.concurrent.ConcurrentHashMap()
@Field static Map HOLIDAY_ENSURE_RUN = new java.util.concurrent.ConcurrentHashMap()
@Field static Map HOLIDAY_SUN = new java.util.concurrent.ConcurrentHashMap()

definition(
    name: "mDash Shabbat and Holidays",
    namespace: "mDash",
    author: "Ephrayim (evdev)",
    description: "Optional Shabbat and Yom Tov schedules for Modern Dashboard. Lights, outlets, blinds, ceiling fans, locks, thermostats, and hub mode from HebCal candle-lighting and havdalah times.",
    category: "My Apps",
    parent: "mDash:Modern Dashboard",
    singleThreaded: true,
    iconUrl: "",
    iconX2Url: "",
    iconX3Url: ""
)

preferences {
    page(name: "mainPage", title: "Shabbat & holidays", install: true, uninstall: true)
}

def mainPage() {
    dynamicPage(name: "mainPage", title: "Shabbat & holidays", install: true, uninstall: true) {
        section {
            paragraph holidayStatusParagraph()
            input "debugLogging", "bool", title: "Debug logging", defaultValue: false, submitOnChange: true
            input "btnHolidayRefresh", "button", title: "Refresh calendar"
            input "btnHolidayPause", "button", title: state?.config?.settings?.paused == true ? "Resume" : "Pause"
            input "btnHolidayTest", "button", title: "Run a test span"
            def testWait = holidayTestWaitText()
            if (testWait) paragraph "<small>${testWait}</small>"
            paragraph "<small>The test span starts in 2 minutes and lasts 10 minutes. It uses the Shabbat start and end actions and the real hub modes. Reboot during it to check the 60-second delay and the two-hour replay.</small>"
            paragraph "<small>Times come from <a href=\"https://www.hebcal.com\" target=\"_blank\">HebCal</a>. If Shabbat and Holiday Scheduler is also installed, turn off its mode switching so the hub is not switched twice. Rule Machine and motion rules should be limited to non-holiday modes.</small>"
        }
    }
}

def appButtonHandler(btn) {
    if (btn == "btnHolidayRefresh") holidayRefresh()
    else if (btn == "btnHolidayPause") holidayTogglePause()
    else if (btn == "btnHolidayTest") holidayStartTestSpan()
}

def installed() {
    holidayClearMemos()
    holidayEnsureState()
    initialize()
}

def updated() {
    holidayClearMemos()
    holidayEnsureState()
    initialize()
}

def uninstalled() {
    holidayClearMemos()
    unschedule()
    try { unsubscribe() } catch (e) {}
}

def initialize() {
    holidayEnsureState()
    try { unsubscribe() } catch (e) {}
    subscribe(location, "mode", holidayModeChanged)
    subscribe(location, "systemStart", holidaySystemStart)
    schedule("0 15 0 * * ?", holidayMidnight, [overwrite: true])
    // If a one-shot fire is lost, this still runs due actions and arms the next one.
    schedule("0 5 * * * ?", holidayWatch, [overwrite: true])
    holidayTellParentPause()
    holidayArm()
}

def holidayTellParentPause() {
    try { parent.holidaySetUserPaused(state?.config?.settings?.paused == true) } catch (e) {}
}

def holidayParentPause(boolean hidden) {
    holidayEnsureState()
    def rt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    rt.parentHidden = hidden
    state.runtime = rt
    if (hidden) {
        try { unschedule("holidayFire") } catch (e) {}
        log.info "mDash Holidays: paused because the scheduler is hidden. The hub mode was left as it is."
    } else {
        holidayMarkPassedDone()
        holidayArm()
    }
    return state.config?.settings?.paused == true
}

def holidayTogglePause() {
    holidayEnsureState()
    boolean next = !(state.config.settings.paused == true)
    def config = new LinkedHashMap(state.config)
    def settings = config.settings instanceof Map ? new LinkedHashMap(config.settings) : holidayDefaultSettings()
    settings.paused = next
    config.settings = settings
    state.config = config
    def rt = new LinkedHashMap(state.runtime)
    rt.revision = (rt.revision ?: 0) + 1
    state.runtime = rt
    if (next) {
        try { unschedule("holidayFire") } catch (e) {}
        log.info "mDash Holidays: paused. The hub mode was left as it is."
    } else {
        holidayMarkPassedDone()
        holidayArm()
        log.info "mDash Holidays: resumed. Past actions were not replayed."
    }
    holidayTellParentPause()
}

// One test at a time, and a minute of quiet after it ends. Back-to-back tests would send
// every device its commands again while a Z-Wave network is still working through the last ones.
def holidayTestReadyAt() {
    try { return (state?.runtime?.testReadyAt ?: 0L) as long } catch (e) { return 0L }
}

def holidayTestWaitText() {
    long readyAt = holidayTestReadyAt()
    if (now() >= readyAt) return ""
    return "A test is waiting, running, or just finished. You can run another after ${holidayWhen(readyAt + 59999L)}.".toString()
}

def holidayStartTestSpan() {
    holidayEnsureState()
    def wait = holidayTestWaitText()
    if (wait) {
        log.info "mDash Holidays: test span not started. ${wait}"
        return
    }
    long start = now() + 2 * 60 * 1000
    def rt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    rt.testSpan = [id: "test", start: start, end: start + 10 * 60 * 1000]
    rt.testReadyAt = start + 11 * 60 * 1000
    // Every test uses the same action ids. Forget the last test, or this one looks already done.
    if (rt.doneIds instanceof Map) rt.doneIds = rt.doneIds.findAll { id, ts -> !id.toString().startsWith("test|") }
    state.runtime = rt
    holidayArm()
    log.info "mDash Holidays: test span armed for 2 minutes from now"
}

def holidayRefresh() {
    holidayFetch(true)
}

def holidaySystemStart(evt) {
    try { runIn(60, holidayRetrySoon, [overwrite: true]) } catch (e) {}
}

def holidayWatch() { holidayCatchUp() }

def holidayRetrySoon() { holidayCatchUp() }

def holidayMidnight() {
    holidayFetch(false)
    holidayArm()
}

def holidayModeChanged(evt) {
    if (state?.runtime?.changingMode == true) return
    holidayModeThisRun = null
    def mode = evt?.value?.toString()
    if (!mode) return
    holidayEnsureState()
    def span = holidayActiveSpan(now())
    if (!span) return
    def active = state.runtime?.activeSpan
    if (!active || active.id?.toString() != span.id?.toString()) return
    def holidayMode = state.config.settings.holidayMode?.toString()
    if (active.held == true && mode == holidayMode) {
        active = new LinkedHashMap(active)
        active.held = false
        active.startRan = true
        holidayPutRuntime([activeSpan: active, replayHeld: active.id?.toString()])
        log.info "mDash Holidays: holiday mode set manually — continuing this span"
        holidayCatchUp()
        return
    }
    if (active.held == true) return
    if (active.startRan == true && active.ended != true && mode != holidayMode) {
        active = new LinkedHashMap(active)
        active.overridden = true
        holidayPutRuntime([activeSpan: active])
        log.info "mDash Holidays: mode left the holiday mode — this span will not be forced back"
    }
}

// --- dashboard API (called by the parent) ---

def holidaysStatus() {
    holidayEnsureState()
    def problem = holidayLocationProblem()
    if (problem) holidayStoreLocationProblem(problem)
    else {
        def stored = state.calendar?.error?.toString() ?: ""
        if (stored.contains("which is not a location") || stored.contains("cannot be loaded until the hub has a location")) holidayFetch(false)
    }
    def nowMs = now()
    def built = holidayBuildFrom(state.config, nowMs, "near")
    return [
        ok: true,
        apiVersion: 2,
        deviceKinds: holidayDeviceKinds(),
        tz: holidayTzId(),
        now: nowMs,
        revision: state.runtime.revision ?: 0,
        paused: holidayPaused(),
        preflight: holidayPreflight(),
        settings: state.config.settings,
        occasions: state.config.occasions,
        templates: state.config.templates,
        calendar: [
            fetchedAt: state.calendar?.fetchedAt,
            error: state.calendar?.error,
            query: state.calendar?.query
        ],
        rows: built.rows,
        spans: built.spans,
        laterCount: built.laterCount,
        conflicts: holidayConflicts(),
        modes: holidayModeNames()
    ]
}

// The open list is names and dates. One holiday's timeline is built when that holiday is opened.
// Building every later timeline in this request is slow on a C-7 and can exceed Hubitat Cloud's reply size.
def holidaysLater(spanId = null) {
    holidayEnsureState()
    def nowMs = now()
    def wanted = spanId?.toString()?.trim()
    if (!wanted) wanted = null
    def built = holidayBuildFrom(state.config, nowMs, "later", wanted)
    if (wanted) {
        def span = null
        for (s in (built.spans ?: [])) {
            if (s?.id?.toString() == wanted) { span = s; break }
        }
        if (!(span instanceof Map) || !(span.actions instanceof List)) {
            return [ok: false, error: "That holiday is no longer on the calendar.", revision: state.runtime?.revision ?: 0, apiVersion: 2]
        }
        return [
            ok: true,
            apiVersion: 2,
            tz: holidayTzId(),
            now: nowMs,
            revision: state.runtime?.revision ?: 0,
            span: span
        ]
    }
    return [
        ok: true,
        apiVersion: 2,
        tz: holidayTzId(),
        now: nowMs,
        revision: state.runtime?.revision ?: 0,
        rows: built.rows,
        spans: built.spans,
        laterCount: built.laterCount
    ]
}

def holidaysPreview(body) {
    holidayEnsureState()
    def draft = holidayConfigCopy()
    if (body?.settings) draft.settings = holidayMergeSettings(draft.settings, body.settings)
    if (body?.occasion) {
        def id = body.occasion.toString()
        if (body.choice) draft.occasions[id] = body.choice.toString()
        if (body.template) draft.templates[id] = body.template
    }
    if (body?.spanId && body?.template) {
        if (!(draft.spanOverrides instanceof Map)) draft.spanOverrides = [:]
        draft.spanOverrides[body.spanId.toString()] = body.template
    }
    def errors = holidayTemplateErrors(body?.template)
    def selected = holidaySelectSpans(draft, now())
    def shells = selected.kept ?: []
    def spanShell = null
    if (body?.spanId) {
        spanShell = shells.find { s -> s.id?.toString() == body.spanId.toString() }
    }
    if (!spanShell && body?.occasion) {
        spanShell = shells.find { s -> holidaySpanHasOccasion(s, body.occasion.toString()) }
    }
    if (!spanShell && shells) spanShell = shells[0]
    def span = null
    if (spanShell) span = holidayDetailSpan(spanShell, draft, now(), holidayActionsFor(spanShell, draft))
    return [ok: errors.size() == 0, errors: errors, warnings: span?.warnings ?: [], span: span, apiVersion: 2, tz: holidayTzId()]
}

def holidaysSave(body) {
    holidayEnsureState()
    def rev = body?.revision
    if (rev != null && rev.toString() != (state.runtime.revision ?: 0).toString()) {
        return [ok: false, error: "Changed on another device — reload.", revision: state.runtime.revision ?: 0]
    }
    if (body?.pauseOccasion && body?.settings == null && body?.occasion == null && body?.template == null) {
        return holidaySavePause(body.pauseOccasion.toString())
    }
    if (body?.spanId && body?.clearOnce == true) return holidaySaveOnce(body)
    if (body?.template) {
        def errs = holidayTemplateErrors(body.template)
        if (errs) return [ok: false, error: holidayErrorMessage(errs), errors: errs, revision: state.runtime.revision ?: 0]
    }
    if (body?.spanId && body?.once == true) return holidaySaveOnce(body)
    if (body?.settings) {
        def config = state.config instanceof Map ? new LinkedHashMap(state.config) : [:]
        config.settings = holidayMergeSettings(config.settings, body.settings)
        state.config = config
    }
    if (body?.pauseOccasion) holidayTogglePause(body.pauseOccasion.toString())
    if (body?.occasion) {
        def id = body.occasion.toString()
        def config = state.config instanceof Map ? new LinkedHashMap(state.config) : [:]
        def occasions = config.occasions instanceof Map ? new LinkedHashMap(config.occasions) : [:]
        def templates = config.templates instanceof Map ? new LinkedHashMap(config.templates) : [:]
        if (body.choice) occasions[id] = body.choice.toString()
        if (body.template) templates[id] = holidayPlain(body.template)
        config.occasions = occasions
        config.templates = templates
        state.config = config
    }
    def savedRt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    savedRt.revision = (savedRt.revision ?: 0) + 1
    state.runtime = savedRt
    // A save must not cancel a Do-not-start hold or a catch-up that can still run.
    holidayMarkPassedDone(true)
    if (holidayQueryChanged()) holidayFetch(true)
    else holidayArm()
    def status = holidaysStatus()
    status.ok = true
    return status
}

def holidaySaveOnce(body) {
    def id = body?.spanId?.toString()
    if (!id) return [ok: false, error: "missing span", revision: state.runtime.revision ?: 0]
    def config = state.config instanceof Map ? new LinkedHashMap(state.config) : [:]
    def overrides = config.spanOverrides instanceof Map ? new LinkedHashMap(config.spanOverrides) : [:]
    if (body?.clearOnce == true) overrides.remove(id)
    else overrides[id] = holidayPlain(body.template)
    config.spanOverrides = overrides
    state.config = config
    def savedRt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    savedRt.revision = (savedRt.revision ?: 0) + 1
    state.runtime = savedRt
    holidayMarkPassedDone(true)
    holidayArm()
    def status = holidaysStatus()
    status.ok = true
    return status
}

def holidaysSkip(body) {
    holidayEnsureState()
    def id = body?.spanId?.toString()
    if (!id) return [ok: false, error: "missing span"]
    def rt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    def list = rt.skippedSpanIds instanceof List ? new ArrayList(rt.skippedSpanIds) : []
    if (body?.undo == true) list = list.findAll { it?.toString() != id }
    else if (!list.contains(id)) list << id
    rt.skippedSpanIds = list
    def active = rt.activeSpan
    if (body?.undo == true && active?.id?.toString() == id && active?.held == true && active?.ended == true) {
        active = active instanceof Map ? new LinkedHashMap(active) : [:]
        active.held = false
        active.ended = false
        rt.activeSpan = active
        log.info "mDash Holidays: resumed this span. Later actions will run. The hub mode was left as it is."
    } else if (body?.undo != true && active?.id?.toString() == id) {
        active = active instanceof Map ? new LinkedHashMap(active) : [:]
        active.ended = true
        active.held = true
        rt.activeSpan = active
        try { unschedule("holidayFire") } catch (e) {}
        log.info "mDash Holidays: skipped the rest of this span. The hub mode was left as it is."
    }
    rt.revision = (rt.revision ?: 0) + 1
    state.runtime = rt
    holidayArm()
    def status = holidaysStatus()
    status.ok = true
    return status
}

def holidaysTest(body) {
    holidayEnsureState()
    def which = body?.which?.toString()
    def occasion = body?.occasion?.toString() ?: "shabbat"
    def template = null
    def onceId = body?.spanId?.toString()
    def overrides = state.config?.spanOverrides
    if (onceId && overrides instanceof Map && overrides[onceId] instanceof Map) template = overrides[onceId]
    if (!(template instanceof Map)) template = holidayResolveTemplate(occasion, state.config) ?: state.config.templates?.shabbat
    def raw = which == "end" ? template?.end?.states : template?.start?.states
    def states = holidayCloneStates(raw)
    def result = parent.holidayRunAction(states)
    log.info "mDash Holidays: test ${which ?: 'start'} — ${result}"
    return [ok: true, lastResult: result, apiVersion: 2]
}

// Read by the parent upload page. Does not rebuild the calendar.
def holidayUploadSnapshot() {
    holidayEnsureState()
    def settings = state.config?.settings instanceof Map ? holidayPlain(state.config.settings) : [:]
    def occasions = state.config?.occasions instanceof Map ? holidayPlain(state.config.occasions) : [:]
    def templates = state.config?.templates instanceof Map ? holidayPlain(state.config.templates) : [:]
    return [settings: settings, occasions: occasions, templates: templates]
}

// One write for a Shabbat and holidays file. Templates are checked before anything is stored.
def holidaysImport(body) {
    holidayEnsureState()
    def incoming = body?.occasions instanceof List ? body.occasions : []
    for (item in incoming) {
        if (!(item instanceof Map)) return [ok: false, error: "each occasion must be an object", revision: state.runtime?.revision ?: 0]
        if (item.template != null) {
            def errs = holidayTemplateErrors(item.template)
            if (errs) return [ok: false, error: holidayErrorMessage(errs), revision: state.runtime?.revision ?: 0]
        }
    }
    def config = state.config instanceof Map ? new LinkedHashMap(state.config) : [:]
    if (body?.settings instanceof Map) {
        def clean = holidayPlain(body.settings)
        clean.remove("paused")
        clean.remove("fridayOverrideDate")
        clean.remove("earlyShabbatWeeks")
        config.settings = holidayMergeSettings(config.settings, clean)
    }
    def occasions = config.occasions instanceof Map ? new LinkedHashMap(config.occasions) : [:]
    def templates = config.templates instanceof Map ? new LinkedHashMap(config.templates) : [:]
    for (item in incoming) {
        def id = item?.id?.toString()
        if (!id) continue
        if (item?.choice) occasions[id] = item.choice.toString()
        if (item.template instanceof Map) templates[id] = holidayPlain(item.template)
    }
    config.occasions = occasions
    config.templates = templates
    state.config = config
    def savedRt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    savedRt.revision = (savedRt.revision ?: 0) + 1
    state.runtime = savedRt
    // A file must not cancel a Do-not-start hold. Device actions already due are not run again from this upload.
    holidayMarkPassedDone(true, false)
    def arm = holidayQueryChanged() ? holidayFetch(true) : holidayArm()
    def note = holidayNotScheduledReason()
    boolean scheduled = note == null && arm?.scheduled == true
    return [ok: true, revision: state.runtime.revision ?: 0, armed: note == null, scheduled: scheduled, retry: scheduled ? false : arm?.retry == true, when: scheduled ? arm?.when?.toString() : null, note: note]
}

def holidayNotScheduledReason() {
    if (holidayPaused()) return "The scheduler is paused, so nothing was scheduled."
    def pf = holidayPreflight()
    if (!pf.ok) {
        def first = pf.errors ? pf.errors[0] : null
        return first?.toString() ?: "Choose the holiday mode and the mode to return to."
    }
    if (holidayQueryChanged()) {
        def err = state.calendar?.error?.toString()?.trim()
        return err ?: "Holiday times are not loaded yet."
    }
    def boundaries = state.calendar?.boundaries
    if (!(boundaries instanceof List) || !boundaries) return "Holiday times are not loaded yet."
    return null
}

// --- state ---

// One repair per hub run, and then once per day until a save bumps the revision.
def holidayEnsureCaches() {
    if (HOLIDAY_BUILT == null) HOLIDAY_BUILT = new java.util.concurrent.ConcurrentHashMap()
    if (HOLIDAY_ENSURED == null) HOLIDAY_ENSURED = new java.util.concurrent.ConcurrentHashMap()
    if (HOLIDAY_ENSURE_RUN == null) HOLIDAY_ENSURE_RUN = new java.util.concurrent.ConcurrentHashMap()
    if (HOLIDAY_SUN == null) HOLIDAY_SUN = new java.util.concurrent.ConcurrentHashMap()
}

def holidayEnsureState() {
    holidayEnsureCaches()
    def appId = holidayAppId()
    long runAt = 0L
    try { runAt = now() as long } catch (e) { runAt = 0L }
    if (runAt != 0L && HOLIDAY_ENSURE_RUN.get(appId) == runAt) return
    if (runAt != 0L) HOLIDAY_ENSURE_RUN.put(appId, runAt)
    def rev = 0
    try { rev = state?.runtime?.revision ?: 0 } catch (e) { rev = 0 }
    def today = ""
    try { today = holidayParts(now(), holidayTz()).date } catch (e) { today = "" }
    def stamp = "${today}|${rev}"
    boolean shaped = false
    try {
        shaped = state.config instanceof Map &&
            state.config.settings instanceof Map &&
            state.config.templates instanceof Map &&
            state.config.occasions instanceof Map &&
            state.config.pausedOccasions instanceof List &&
            state.config.spanOverrides instanceof Map &&
            state.runtime instanceof Map &&
            state.runtime.doneIds instanceof Map &&
            state.runtime.skippedSpanIds instanceof List &&
            state.calendar instanceof Map
    } catch (e) { shaped = false }
    if (shaped && today && HOLIDAY_ENSURED.get(appId)?.toString() == stamp) return
    def config = state.config instanceof Map ? new LinkedHashMap(state.config) : [:]
    boolean writeConfig = !(state.config instanceof Map)
    if (!(config.settings instanceof Map)) { config.settings = holidayDefaultSettings(); writeConfig = true }
    if (!(config.templates instanceof Map)) { config.templates = [shabbat: holidayEmptyTemplate()]; writeConfig = true }
    if (!(config.occasions instanceof Map)) { config.occasions = holidayDefaultOccasions(); writeConfig = true }
    if (!(config.pausedOccasions instanceof List)) { config.pausedOccasions = []; writeConfig = true }
    if (!(config.spanOverrides instanceof Map)) { config.spanOverrides = [:]; writeConfig = true }
    if (holidayMigrateEarlyShabbat(config)) writeConfig = true
    if (writeConfig) {
        state.config = config
        holidayDropBuilt()
    }
    holidayPruneOverrides()
    if (!(state.calendar instanceof Map)) state.calendar = [boundaries: [], holidays: [], query: "", fetchedAt: 0, error: ""]
    def rt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    boolean writeRuntime = !(state.runtime instanceof Map)
    if (!(state.runtime instanceof Map)) {
        rt = [revision: 0, doneIds: [:], skippedSpanIds: [], history: [], activeSpan: null, parentHidden: false, changingMode: false, testSpan: null]
    }
    if (!(rt.doneIds instanceof Map)) { rt.doneIds = [:]; writeRuntime = true }
    if (!(rt.skippedSpanIds instanceof List)) { rt.skippedSpanIds = []; writeRuntime = true }
    if (writeRuntime) state.runtime = rt
    holidayPruneSkipped()
    holidayPruneEarlyWeeks()
    def todayAfter = ""
    try { todayAfter = holidayParts(now(), holidayTz()).date } catch (e) { todayAfter = today }
    def revAfter = 0
    try { revAfter = state?.runtime?.revision ?: 0 } catch (e) { revAfter = rev }
    if (todayAfter) HOLIDAY_ENSURED.put(appId, "${todayAfter}|${revAfter}")
}

def holidayDefaultSettings() {
    return [
        holidayMode: "", endMode: "", israel: false, doNotStartModes: [],
        candleMin: 18, havdalah: [type: "nightfall", minutes: 42], startEarlyMin: 0,
        earlyShabbat: [enabled: false, time: "19:00", sunsetBefore: "18:30"],
        earlyShabbatWeeks: [:], paused: false
    ]
}

def holidayDefaultOccasions() {
    return [roshHashana: "shabbat", yomKippur: "shabbat", sukkot: "shabbat", shemini: "shabbat", pesachFirst: "shabbat", pesachLast: "shabbat", shavuot: "shabbat"]
}

def holidayEmptyTemplate() {
    return [
        start: [states: [], repeatLaterNights: false],
        night: [], morning: [], afternoon: [], evening: [],
        end: [states: []], custom: []
    ]
}

def holidayConfigCopy() {
    def raw = groovy.json.JsonOutput.toJson(state.config)
    return holidayPlain(new groovy.json.JsonSlurper().parseText(raw))
}

def holidayMergeSettings(current, incoming) {
    def next = current instanceof Map ? new LinkedHashMap(current) : holidayDefaultSettings()
    incoming.each { k, v ->
        // Pause and resume go through the Pause button. A dashboard page that was
        // open before a pause carries the old value in its copy of the settings.
        if (k?.toString() == "paused") return
        next[k?.toString()] = holidayPlain(v)
    }
    return next
}

// Hubitat state cannot store JsonSlurper LazyMaps or GStrings.
def holidayPlain(value) {
    if (value instanceof Map) {
        def out = [:]
        value.each { k, v -> out[k == null ? "null" : k.toString()] = holidayPlain(v) }
        return out
    }
    if (value instanceof Collection) {
        def out = []
        value.each { v -> out << holidayPlain(v) }
        return out
    }
    if (value instanceof GString || value instanceof CharSequence) return value.toString()
    if (value instanceof Number || value instanceof Boolean || value == null) return value
    return value.toString()
}

def holidayPutCalendar(Map patch) {
    def cal = state.calendar instanceof Map ? new LinkedHashMap(state.calendar) : [:]
    patch.each { k, v -> cal[k] = v }
    state.calendar = cal
    if (patch.containsKey("boundaries") || patch.containsKey("holidays")) holidayDropBuilt()
}

def holidayPutRuntime(Map patch) {
    def rt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    patch.each { k, v -> rt[k] = v }
    state.runtime = rt
}

def holidayPaused() {
    return state.config?.settings?.paused == true || state.runtime?.parentHidden == true
}

// Pausing one occasion only flips that flag and re-arms. The dashboard already
// updated the button, so this must not rebuild or return the holiday list.
def holidaySavePause(String occasion) {
    holidayTogglePause(occasion)
    def savedRt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    savedRt.revision = (savedRt.revision ?: 0) + 1
    state.runtime = savedRt
    holidayArm()
    return [ok: true, apiVersion: 2, revision: savedRt.revision, pauseOccasion: occasion]
}

def holidayTogglePause(String occasion) {
    if (!occasion) return
    def config = state.config instanceof Map ? new LinkedHashMap(state.config) : [:]
    def list = (config.pausedOccasions ?: []).collect { it?.toString() }.findAll { it }
    if (list.contains(occasion)) list = list.findAll { it != occasion }
    else list << occasion
    config.pausedOccasions = list
    state.config = config
}

def holidaySpanPaused(span, config) {
    def id = span?.occasion?.toString()
    if (!id) return false
    return ((config?.pausedOccasions ?: []).collect { it?.toString() }).contains(id)
}

// Kept for a parent that still asks. The dashboard poll must not call this:
// the parent is single-threaded, and this app calls back into the parent.
def holidayIsAvailable() {
    return !holidayPaused()
}

// What the parent keeps for the dashboard poll after an upgrade. Only the user's
// Pause button counts here, not the scheduler being hidden.
def holidayUserPaused() {
    return state?.config?.settings?.paused == true
}

// Candle lighting, havdalah, and Israel for another module. Does not build a timeline.
def holidayDefaultsSnapshot() {
    def settings = state?.config?.settings instanceof Map ? state.config.settings : holidayDefaultSettings()
    def hav = settings.havdalah instanceof Map ? settings.havdalah : [:]
    def minutes = hav.minutes != null ? hav.minutes : 50
    return [candleMin: settings.candleMin, havdalahMinutes: minutes, israel: settings.israel == true]
}

def holidayAppId() {
    try {
        def id = app?.id
        if (id != null && id.toString()) return id.toString()
    } catch (e) {}
    return "0"
}

def holidayClearMemos() {
    holidayEnsureCaches()
    def id = holidayAppId()
    try { HOLIDAY_BUILT.remove(id) } catch (e) {}
    try { HOLIDAY_ENSURED.remove(id) } catch (e) {}
    try { HOLIDAY_ENSURE_RUN.remove(id) } catch (e) {}
    try { HOLIDAY_SUN.remove(id) } catch (e) {}
}

def holidayDropBuilt() {
    holidayEnsureCaches()
    try { HOLIDAY_BUILT.remove(holidayAppId()) } catch (e) {}
}

def holidayTz() {
    try { return location?.timeZone } catch (e) { return TimeZone.getDefault() }
}

def holidayTzId() {
    def tz = holidayTz()
    return tz?.getID() ?: ""
}

def holidayModeNames() {
    def out = []
    try {
        for (m in (location?.modes ?: [])) out << m?.toString()
    } catch (e) {}
    return out
}

// HebCal needs a real place. A blank postal code, or an all-zero placeholder such as 00000, is not one.
// Latitude and longitude still work, including outside the US, unless both are zero.
def holidayHubPlace() {
    def lat = null
    def lon = null
    def zip = ""
    try {
        lat = location?.latitude
        lon = location?.longitude
        zip = location?.zipCode?.toString()?.trim() ?: ""
    } catch (e) {}
    return [lat: lat, lon: lon, zip: zip, tz: holidayTzId()]
}

def holidayDecimal(value) {
    if (value == null) return null
    def text = value.toString().trim()
    if (!text) return null
    try { return new BigDecimal(text) } catch (e) { return null }
}

def holidayCoordsUsable(lat, lon, String tz) {
    def la = holidayDecimal(lat)
    def lo = holidayDecimal(lon)
    if (la == null || lo == null || !tz) return false
    if (la.compareTo(BigDecimal.ZERO) == 0 && lo.compareTo(BigDecimal.ZERO) == 0) return false
    return true
}

def holidayLocationProblem() {
    def place = holidayHubPlace()
    if (holidayCoordsUsable(place.lat, place.lon, place.tz?.toString())) return null
    def zip = place.zip?.toString() ?: ""
    if (zip ==~ /\d{5}(?:-\d{4})?/ && !(zip ==~ /0+(?:-\d+)?/)) return null
    if (zip ==~ /0+(?:-\d+)?/) {
        return "The hub postal code is still ${zip}, which is not a location. Enter your postal code under Settings, Hub Details, so Shabbat and holiday times can be loaded.".toString()
    }
    return "Enter your postal code under Settings, Hub Details. Outside the United States, set the latitude, longitude, and time zone there instead. Shabbat and holiday times cannot be loaded until the hub has a location."
}

def holidayStoreLocationProblem(String problem) {
    if (!problem) return
    def stored = state.calendar?.error?.toString() ?: ""
    boolean hasBounds = state.calendar?.boundaries instanceof List && state.calendar.boundaries.size() > 0
    if (stored != problem || hasBounds) {
        holidayPutCalendar([error: problem, boundaries: null, holidays: null])
        log.warn "mDash Holidays: ${problem}"
    }
}

def holidayLocationNotice() {
    holidayEnsureState()
    def problem = holidayLocationProblem()
    if (problem) holidayStoreLocationProblem(problem)
    return problem ?: ""
}

def holidayPreflight() {
    def errors = []
    def locErr = holidayLocationProblem()
    if (locErr) errors << locErr
    def holiday = state.config.settings.holidayMode?.toString()?.trim()
    def end = state.config.settings.endMode?.toString()?.trim()
    if (!holiday || !end) errors << "Choose the holiday mode and the mode to return to."
    else if (holiday == end) errors << "The holiday mode and the end mode must be different."
    def modes = holidayModeNames()
    if (holiday && modes && !modes.contains(holiday)) errors << "The holiday mode is not on this hub."
    if (end && modes && !modes.contains(end)) errors << "The end mode is not on this hub."
    return [ok: errors.size() == 0, errors: errors]
}

def holidayStatusParagraph() {
    holidayEnsureState()
    def problem = holidayLocationProblem()
    if (problem) holidayStoreLocationProblem(problem)
    def pf = holidayPreflight()
    def calErr = state.calendar?.error?.toString()?.trim()
    def pfErrs = []
    if (!pf.ok) {
        for (err in (pf.errors ?: [])) {
            def text = err?.toString()?.trim()
            if (text && text != calErr) pfErrs << text
        }
    }
    def cal = calErr ? "Calendar: ${calErr}" : "Calendar fetched."
    def next = ""
    try {
        def selected = holidaySelectSpans(state.config, now())
        def nextSpan = null
        for (s in (selected.kept ?: [])) {
            if (nextSpan == null || (s.start as long) < (nextSpan.start as long)) nextSpan = s
        }
        if (nextSpan?.name) next = "Next: ${nextSpan.name}."
    } catch (e) { next = "" }
    def pause = holidayPaused() ? " Paused — the hub mode was left as it is." : ""
    def pfText = pfErrs ? " ${pfErrs.join(' ')}" : ""
    return "${cal} ${next}${pause}${pfText}"
}

// --- HebCal ---

def holidayQueryKey() {
    def s = state.config.settings
    def hav = s.havdalah ?: [:]
    def lat = ""
    def lon = ""
    try { lat = location?.latitude?.toString() ?: ""; lon = location?.longitude?.toString() ?: "" } catch (e) {}
    def candleText = holidaySettingText(s.candleMin, "18")
    def havMinText = holidaySettingText(hav.minutes, "")
    return "${s.israel == true ? 'il' : 'diaspora'}|${candleText}|${hav.type ?: 'nightfall'}|${havMinText}|${lat}|${lon}|${holidayTzId()}|${holidayHubPlace().zip}".toString()
}

// Groovy treats 0 as missing. A blank value uses the fallback. Zero stays zero.
def holidaySettingText(value, String fallback) {
    if (value == null) return fallback
    def text = value.toString().trim()
    if (text.length() == 0) return fallback
    return text
}

def holidayQueryChanged() {
    return holidayQueryKey() != state.calendar?.query?.toString()
}

def holidayHebcalZipError(String text, String zip) {
    def raw = text?.toString() ?: ""
    if (!raw.toLowerCase().contains("zip")) return null
    def shown = zip ? " ${zip}" : ""
    return "HebCal does not recognize the hub postal code${shown}. Enter the correct postal code under Settings, Hub Details.".toString()
}

def holidayResponseText(e) {
    def parts = []
    try { if (e?.message) parts << e.message.toString() } catch (ignored) {}
    try {
        def data = e?.response?.data
        if (data?.error) parts << data.error.toString()
        else if (data != null) parts << data.toString()
    } catch (ignored) {}
    return parts.join(" ")
}

def holidayFetch(boolean force) {
    holidayEnsureState()
    def problem = holidayLocationProblem()
    if (problem) {
        holidayStoreLocationProblem(problem)
        return [scheduled: false]
    }
    if (!force && state.calendar?.fetchedAt && (now() - (state.calendar.fetchedAt as long)) < 6L * 24 * 60 * 60 * 1000 && !state.calendar?.error && !holidayQueryChanged()) {
        return
    }
    def place = holidayHubPlace()
    def tz = holidayTz()
    def lat = place.lat
    def lon = place.lon
    def zip = place.zip?.toString() ?: ""
    def s = state.config.settings
    def hav = s.havdalah ?: [:]
    Calendar cal = Calendar.getInstance(tz ?: TimeZone.getDefault())
    cal.setTimeInMillis(now())
    // Start a week back. A reload during Shabbat or Yom Tov must still see the candle
    // lighting that began it, or the span disappears and havdalah never runs.
    cal.add(Calendar.DATE, -7)
    String start = String.format("%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DATE))
    cal.add(Calendar.DATE, 407)
    String end = String.format("%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DATE))
    String geo = holidayCoordsUsable(lat, lon, place.tz?.toString()) ? "geo=pos&latitude=${lat}&longitude=${lon}&tzid=${tz.getID()}" : "geo=zip&zip=${zip}"
    String havMinutes = holidaySettingText(hav.minutes, "42")
    String havdalah = (hav.type?.toString() == "minutes") ? "m=${havMinutes}" : "M=on"
    String candleText = holidaySettingText(s.candleMin, "18")
    String url = "https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=off&mod=off&nx=off&ss=off&mf=off&s=off&c=on&${geo}&start=${start}&end=${end}&b=${candleText}&${havdalah}&i=${s.israel == true ? 'on' : 'off'}"
    if (debugLogging) log.debug "mDash Holidays: fetch ${url}"
    def box = [result: [scheduled: false]]
    try {
        httpGet([uri: url, timeout: 30]) { resp ->
            if (resp.status != 200) {
                def detail = ""
                try { detail = resp.data?.error?.toString() ?: resp.data?.toString() ?: "" } catch (ignored) {}
                def zipErr = holidayHebcalZipError(detail, zip)
                holidayPutCalendar([error: (zipErr ?: "HebCal returned ${resp.status}.").toString()])
                if (!zipErr) runIn(6 * 60 * 60, holidayFetchRetry)
                return
            }
            def data = resp.data
            def items = data?.items
            if (!(items instanceof List)) {
                holidayPutCalendar([error: "HebCal response had no items."])
                runIn(6 * 60 * 60, holidayFetchRetry)
                return
            }
            def boundaries = holidayBoundaries(items)
            def holidays = holidayHolidayRows(items)
            holidayPutCalendar([
                boundaries: boundaries,
                holidays: holidays,
                query: holidayQueryKey(),
                fetchedAt: now(),
                error: ""
            ])
            log.info "mDash Holidays: calendar updated (${holidays.size()} holiday days)"
            box.result = holidayArm() ?: [scheduled: false]
        }
    } catch (e) {
        def zipErr = holidayHebcalZipError(holidayResponseText(e), zip)
        if (zipErr) {
            holidayPutCalendar([error: zipErr])
            log.warn "mDash Holidays: ${zipErr}"
        } else {
            holidayPutCalendar([error: "Could not reach HebCal."])
            log.warn "mDash Holidays: fetch failed — ${e}"
            try { runIn(6 * 60 * 60, holidayFetchRetry) } catch (ignored) {}
        }
        return [scheduled: false]
    }
    return box.result ?: [scheduled: false]
}

def holidayFetchRetry() { holidayFetch(true) }

def holidayBoundaries(items) {
    def out = []
    for (item in items) {
        def cat = item?.category?.toString()?.toLowerCase()
        if (cat != "candles" && cat != "havdalah") continue
        def at = holidayParseIso(item?.date?.toString())
        if (at == null) continue
        out << [at: at, kind: cat]
    }
    out.sort { a, b -> (a.at as long) <=> (b.at as long) }
    return out
}

def holidayHolidayRows(items) {
    def out = []
    for (item in items) {
        if (item?.category?.toString()?.toLowerCase() != "holiday") continue
        def occasion = holidayOccasionForHdate(item?.hdate?.toString())
        if (!occasion) continue
        def date = item?.date?.toString()
        if (!date || date.length() < 10) continue
        out << [date: date.substring(0, 10), hdate: item.hdate.toString(), occasion: occasion]
    }
    return out
}

def holidayParseIso(String value) {
    if (!value) return null
    for (fmt in ["yyyy-MM-dd'T'HH:mm:ssXXX", "yyyy-MM-dd'T'HH:mm:ssXX", "yyyy-MM-dd'T'HH:mm:ssX"]) {
        try { return Date.parse(fmt, value).getTime() } catch (e) {}
    }
    def m = value =~ /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})([+-]\d{2}):(\d{2})/
    if (m.find()) {
        try { return Date.parse("yyyy-MM-dd'T'HH:mm:ssZ", "${m.group(1)}${m.group(2)}${m.group(3)}".toString()).getTime() } catch (e) {}
    }
    return null
}

def holidayOccasionForHdate(String hdate) {
    def m = (hdate ?: "") =~ /^(\d+)\s+([A-Za-z]+)\s+(\d+)/
    if (!m.find()) return null
    int day = m.group(1) as int
    String month = m.group(2)
    if (month == "Tishrei" && (day == 1 || day == 2)) return "roshHashana"
    if (month == "Tishrei" && day == 10) return "yomKippur"
    if (month == "Tishrei" && (day == 15 || day == 16)) return "sukkot"
    if (month == "Tishrei" && (day == 22 || day == 23)) return "shemini"
    if (month == "Nisan" && (day == 15 || day == 16)) return "pesachFirst"
    if (month == "Nisan" && (day == 21 || day == 22)) return "pesachLast"
    if (month == "Sivan" && (day == 6 || day == 7)) return "shavuot"
    return null
}

// --- expansion (mirrors holiday-core) ---

def holidayResolveTemplate(String occasionId, config, Set seen = null) {
    if (!occasionId) return null
    if (seen == null) seen = new HashSet()
    if (seen.contains(occasionId)) return null
    seen.add(occasionId)
    def stored = config?.occasions?.get(occasionId)?.toString()
    def choice = stored ? stored : (occasionId == "shabbat" ? "own" : "skip")
    if (choice == "skip") return null
    if (choice == "shabbat") return config?.templates?.shabbat ?: holidayEmptyTemplate()
    if (choice == "pesachFirst") return holidayResolveTemplate("pesachFirst", config, seen)
    return config?.templates?.get(occasionId) ?: config?.templates?.shabbat ?: holidayEmptyTemplate()
}

def holidayBuild(long nowMs) {
    return holidayBuildFrom(state.config, nowMs)
}

def holidayShellKey() {
    def test = state?.runtime?.testSpan
    def testText = test?.start ? "${test.start}:${test.end}" : ""
    return [
        state?.runtime?.revision ?: 0,
        state?.calendar?.fetchedAt ?: 0,
        state?.calendar?.query ?: "",
        holidayTzId(),
        testText
    ].join("|")
}

def holidayCacheable(config) {
    return config != null && state?.config != null && config.is(state.config)
}

def holidayBuiltSlot() {
    holidayEnsureCaches()
    def id = holidayAppId()
    def key = holidayShellKey()
    def hit = HOLIDAY_BUILT.get(id)
    if (hit instanceof Map && hit.key == key) return hit
    def slot = [key: key, shells: null, expanded: [:]]
    HOLIDAY_BUILT.put(id, slot)
    return slot
}

def holidaySpanShells(config) {
    boolean live = holidayCacheable(config)
    if (live) {
        def slot = holidayBuiltSlot()
        if (slot.shells instanceof List) return slot.shells
        def shells = holidayComputeShells(config)
        slot.shells = shells
        return shells
    }
    return holidayComputeShells(config)
}

def holidayComputeShells(config) {
    return holidaySpans(holidayObservedDays(config))
}

def holidayTestShell(test) {
    return [id: "test", name: "Test span", start: test.start as long, end: test.end as long, occasion: "shabbat", days: [[date: "test", occasion: "shabbat", index: 0, isFirst: true, isLast: true, start: test.start as long, end: test.end as long]]]
}

// Near spans, plus the next time for each scheduled holiday that is further out.
// The test span is added for this clock only, so it is not stored in the shell cache.
def holidaySelectSpans(config, long nowMs) {
    def spans = holidaySpanShells(config)
    long nearCut = nowMs + 17L * 24 * 60 * 60 * 1000
    def future = spans.findAll { s -> (s.end as long) > nowMs }.sort { a, b -> (a.start as long) <=> (b.start as long) }
    def nearSpans = future.findAll { s -> (s.start as long) < nearCut }
    def shown = new HashSet()
    for (s in nearSpans) holidaySpanOccasions(s).each { shown.add(it) }
    def extra = []
    for (span in future) {
        def ids = holidaySpanOccasions(span).findAll { it != "shabbat" }
        if (!ids || ids.every { shown.contains(it) }) continue
        extra << span
        ids.each { shown.add(it) }
    }
    def kept = (nearSpans + extra).sort { a, b -> (a.start as long) <=> (b.start as long) }
    def test = state.runtime?.testSpan
    if (test?.start && (test.end as long) > nowMs) kept = [holidayTestShell(test)] + kept
    def soon = []
    def later = []
    for (span in kept) {
        if (span.id?.toString() == "test" || holidayListedNear(span.start as long, nowMs)) soon << span
        else later << span
    }
    return [kept: kept, soon: soon, later: later]
}

def holidayExpandKey(span) {
    def frozen = state?.runtime?.activeSpan
    def freeze = ""
    if (frozen?.id?.toString() == span?.id?.toString() && frozen?.startRan == true && frozen?.end) freeze = frozen.end.toString()
    return "${holidayShellKey()}|${span?.id}|${freeze}"
}

def holidayActionsFor(span, config) {
    boolean live = holidayCacheable(config)
    def key = holidayExpandKey(span)
    def id = span?.id?.toString() ?: ""
    if (live) {
        def slot = holidayBuiltSlot()
        def expanded = slot.expanded instanceof Map ? slot.expanded : [:]
        def cached = expanded[id]
        if (cached instanceof Map && cached.key == key && cached.actions instanceof List) return cached.actions
        def prior = HOLIDAY_SUN.get(holidayAppId())
        if (prior instanceof Map) prior.missed = false
        def actions = (span?.id == "test") ? holidayTestActions(span, config) : holidayExpandSpan(span, config)
        def after = HOLIDAY_SUN.get(holidayAppId())
        if (after instanceof Map && after.missed == true) return actions
        if (expanded.size() > 24) expanded = [:]
        expanded[id] = [key: key, actions: actions]
        slot.expanded = expanded
        return actions
    }
    return (span?.id == "test") ? holidayTestActions(span, config) : holidayExpandSpan(span, config)
}

// Earliest instant an action in this span can have. before-end and a negative offset can land before the start.
def holidaySpanLowerBound(span, config) {
    if (span?.id?.toString() == "test") return (span?.start ?: 0L) as long
    def settings = config?.settings ?: [:]
    def first = span?.days ? span.days[0] : null
    long lower = holidayStartEarly((span?.start ?: 0L) as long, settings, holidayEarlyShabbatStart(first))
    def tz = null
    for (day in (span?.days ?: [])) {
        def template = holidayTemplateFor(span, day, config)
        def custom = template?.custom
        if (!(custom instanceof List)) continue
        for (entry in custom) {
            def anchor = entry?.anchor?.toString() ?: "clock-day"
            long mins = 0
            try { mins = (entry?.value ?: 0) as long } catch (e) { mins = 0 }
            Long at = null
            if (anchor == "before-end") at = (day.end as long) - mins * 60000L
            else if (anchor == "after-start") at = (day.start as long) + mins * 60000L
            else if (anchor == "after-end") at = (day.end as long) + mins * 60000L
            else if ((anchor == "sunrise" || anchor == "sunset") && mins < 0) {
                if (tz == null) tz = holidayTz()
                at = holidayZonedMs(day.date.toString(), "00:00", tz) + mins * 60000L
            }
            if (at != null && at < lower) lower = at
        }
    }
    return lower
}

// Havdalah, a custom time after havdalah, and the test span's end are scheduled
// at the span's end. The dashboard list drops a span once that moment arrives,
// which used to drop those actions too. Keep a finished span until its mode
// can still be restored, or until a later action can still run.
def holidaySpanUpperBound(span, config) {
    if (span?.id?.toString() == "test") return (span?.end ?: 0L) as long
    long upper = (span?.end ?: 0L) as long
    for (day in (span?.days ?: [])) {
        def template = holidayTemplateFor(span, day, config)
        def custom = template?.custom
        if (!(custom instanceof List)) continue
        for (entry in custom) {
            if (entry?.anchor?.toString() != "after-end") continue
            long mins = 0
            try { mins = (entry?.value ?: 0) as long } catch (e) { mins = 0 }
            if (mins < 0) mins = 0
            long at = (day.end as long) + mins * 60000L
            if (at > upper) upper = at
        }
    }
    return upper
}

def holidayActionSpans(long nowMs) {
    def selected = holidaySelectSpans(state.config, nowMs)
    def spans = []
    def seen = new HashSet()
    for (s in (selected.kept ?: [])) {
        def id = s?.id?.toString()
        if (id) seen.add(id)
        spans << s
    }
    long modeGrace = nowMs - 36L * 60 * 60 * 1000
    long actionGrace = nowMs - 2L * 60 * 60 * 1000
    for (s in holidaySpanShells(state.config)) {
        def id = s?.id?.toString()
        if (!id || seen.contains(id)) continue
        long end = (s?.end ?: 0L) as long
        if (end > nowMs) continue
        if (end <= modeGrace) {
            long upper = holidaySpanUpperBound(s, state.config)
            if (upper <= actionGrace) continue
        }
        seen.add(id)
        spans << s
    }
    def test = state?.runtime?.testSpan
    if (test?.start && !seen.contains("test")) {
        long end = (test.end ?: 0L) as long
        if (end <= nowMs && end > modeGrace) spans << holidayTestShell(test)
    }
    return spans
}

def holidayNextFireAt(long nowMs) {
    def done = state.runtime?.doneIds ?: [:]
    def remaining = []
    for (span in holidayActionSpans(nowMs)) {
        if (holidaySpanSkipped(span)) continue
        if (span?.id?.toString() != "test" && holidaySpanPaused(span, state.config)) continue
        remaining << span
    }
    Long best = null
    while (remaining) {
        int pick = 0
        long bestLower = holidaySpanLowerBound(remaining[0], state.config)
        for (int i = 1; i < remaining.size(); i++) {
            long lower = holidaySpanLowerBound(remaining[i], state.config)
            if (lower < bestLower || (lower == bestLower && (remaining[i].start as long) < (remaining[pick].start as long))) {
                pick = i
                bestLower = lower
            }
        }
        if (best != null && bestLower >= best) break
        def span = remaining.remove(pick)
        for (a in holidayActionsFor(span, state.config)) {
            if (a?.skipped == true) continue
            if (done[a?.id?.toString()] != null) continue
            long at = (a?.at ?: 0L) as long
            if (at <= nowMs) continue
            if (best == null || at < best) best = at
        }
    }
    return best
}

def holidayRuntimeSpans(long nowMs, long actionHorizon) {
    def out = []
    for (span in holidayActionSpans(nowMs)) {
        long lower = holidaySpanLowerBound(span, state.config)
        def actions = []
        if (span?.id?.toString() == "test" || lower <= actionHorizon) actions = holidayActionsFor(span, state.config)
        boolean isSkipped = holidaySpanSkipped(span)
        boolean isPaused = span?.id?.toString() != "test" && holidaySpanPaused(span, state.config)
        out << [
            id: span.id, name: span.name, start: span.start, end: span.end, occasion: span.occasion,
            days: span.days, actions: actions, skipped: isSkipped, paused: isPaused
        ]
    }
    return out
}

def holidaySpanSkipped(span) {
    def id = span?.id?.toString()
    if (!id) return false
    for (item in (state.runtime?.skippedSpanIds ?: [])) if (item?.toString() == id) return true
    return false
}

def holidayDetailSpan(span, config, long nowMs, actions) {
    boolean isSkipped = holidaySpanSkipped(span)
    boolean isPaused = span?.id?.toString() != "test" && holidaySpanPaused(span, config)
    def onceTemplate = holidayOnceTemplate(span, config)
    return [
        id: span.id, name: span.name, start: span.start, end: span.end, occasion: span.occasion,
        days: span.days, actions: actions, warnings: holidaySameMinute(actions),
        skipped: isSkipped, paused: isPaused, once: onceTemplate != null, onceTemplate: onceTemplate
    ]
}

def holidayBuildFrom(config, long nowMs, String scope = "all", String onlySpanId = null) {
    def selected = holidaySelectSpans(config, nowMs)
    def later = selected.later
    def chosen = selected.kept
    if (scope == "near") chosen = selected.soon
    else if (scope == "later") chosen = selected.later
    def skipped = new HashSet((state.runtime?.skippedSpanIds ?: []).collect { it?.toString() })
    def calendar = state.calendar
    def calendarError = calendar?.error ? calendar.error.toString() : ""
    def rows = []
    def outSpans = []
    String wanted = onlySpanId?.toString()?.trim() ?: ""
    // Opening Later asks for every later holiday. Timelines wait until one holiday is opened.
    boolean listOnly = scope == "later" && !wanted
    for (span in chosen) {
        if (wanted && span.id?.toString() != wanted) continue
        boolean isSkipped = skipped.contains(span.id?.toString())
        boolean isPaused = span.id?.toString() != "test" && holidaySpanPaused(span, config)
        def onceTemplate = holidayOnceTemplate(span, config)
        boolean isOnce = onceTemplate != null
        def warning = ""
        if (calendarError && span.id?.toString() != "test") warning = calendarError
        def missed = holidayMissedNote(span.id?.toString())
        if (missed) warning = warning ? "${warning} ${missed}" : missed
        boolean inProgress = (span.start as long) <= nowMs && (span.end as long) > nowMs
        def row = [
            spanId: span.id, name: span.name, start: span.start, end: span.end,
            occasion: span.occasion, badge: isSkipped ? "skipped" : holidayBadge(span, config),
            inProgress: inProgress, warning: warning, skipped: isSkipped, paused: isPaused, once: isOnce
        ]
        if (listOnly) {
            row.deviceCount = holidayDeviceCount(span, config)
            rows << row
            outSpans << [
                id: span.id, name: span.name, start: span.start, end: span.end, occasion: span.occasion,
                days: span.days, skipped: isSkipped, paused: isPaused, once: isOnce
            ]
            continue
        }
        def actions = holidayActionsFor(span, config)
        rows << row
        outSpans << [
            id: span.id, name: span.name, start: span.start, end: span.end, occasion: span.occasion,
            days: span.days, actions: actions, warnings: holidaySameMinute(actions),
            skipped: isSkipped, paused: isPaused, once: isOnce, onceTemplate: onceTemplate
        ]
    }
    rows.sort { a, b -> (a.start as long) <=> (b.start as long) }
    return [rows: rows, spans: outSpans, laterCount: later.size()]
}

// Same 14 calendar days as isListedNear / NEAR_LIST_DAYS in lib/holiday-core.mjs.
def holidayListedNear(long startMs, long nowMs) {
    return holidayDayDistance(nowMs, startMs) < 14
}

def holidayDayDistance(long fromMs, long toMs) {
    def tz = holidayTz()
    def a = holidayParts(fromMs, tz).date.split("-")
    def b = holidayParts(toMs, tz).date.split("-")
    Calendar ca = Calendar.getInstance(TimeZone.getTimeZone("UTC"))
    ca.clear()
    ca.set(Calendar.YEAR, a[0] as int)
    ca.set(Calendar.MONTH, (a[1] as int) - 1)
    ca.set(Calendar.DATE, a[2] as int)
    Calendar cb = Calendar.getInstance(TimeZone.getTimeZone("UTC"))
    cb.clear()
    cb.set(Calendar.YEAR, b[0] as int)
    cb.set(Calendar.MONTH, (b[1] as int) - 1)
    cb.set(Calendar.DATE, b[2] as int)
    return Math.round((cb.getTimeInMillis() - ca.getTimeInMillis()) / 86400000d) as int
}

def holidayBadge(span, config) {
    def id = span?.days ? span.days[0].occasion?.toString() : span?.occasion?.toString()
    if (!id || id == "shabbat" || id == "test") return "own schedule"
    def choice = config?.occasions?.get(id)?.toString() ?: "skip"
    if (choice == "shabbat") return "uses Shabbat"
    if (choice == "copy") return "based on Shabbat"
    if (choice == "pesachFirst") return "uses Pesach first days"
    if (choice == "own") return "own schedule"
    return "skipped"
}

def holidaySpanOccasions(span) {
    def ids = []
    for (d in (span?.days ?: [])) {
        def id = d?.occasion?.toString()
        if (id && !ids.contains(id)) ids << id
    }
    def top = span?.occasion?.toString()
    if (top && !ids.contains(top)) ids << top
    return ids
}

def holidaySpanHasOccasion(span, String occasion) {
    for (d in (span?.days ?: [])) if (d?.occasion?.toString() == occasion) return true
    return span?.occasion?.toString() == occasion
}

def holidayObservedDays(config) {
    def tz = holidayTz()
    def boundaries = state.calendar?.boundaries ?: []
    def yom = []
    def yomDates = new HashSet()
    for (h in (state.calendar?.holidays ?: [])) {
        if (!holidayResolveTemplate(h.occasion?.toString(), config)) continue
        def start = holidayCandlesBeforeNoon(boundaries, h.date.toString(), tz)
        def end = start == null ? null : holidayNextBoundary(boundaries, start as long)
        if (start == null || end == null) continue
        yom << [date: h.date, hdate: h.hdate, occasion: h.occasion, yomTov: true, start: start, end: end]
        yomDates.add(h.date.toString())
    }
    def days = []
    days.addAll(yom)
    def settings = config?.settings ?: [:]
    for (b in boundaries) {
        if (b.kind != "candles") continue
        def parts = holidayParts(b.at as long, tz)
        if (parts.weekday != "Fri") continue
        def saturday = holidayAddDays(parts.date, 1)
        if (yomDates.contains(saturday)) continue
        def end = holidayNextBoundary(boundaries, b.at as long)
        if (end == null) continue
        long candlesAt = b.at as long
        boolean plain = !yomDates.contains(parts.date)
        long start = plain ? holidayEarlyShabbat(parts.date, candlesAt, settings, tz) : candlesAt
        days << [date: saturday, hdate: "", occasion: "shabbat", yomTov: false, start: start, end: end, candlesAt: candlesAt, fridayDate: parts.date, plainFriday: plain]
    }
    days.sort { a, b -> (a.start as long) <=> (b.start as long) }
    return days
}

def holidayClock(value) {
    def text = value?.toString()?.trim()
    if (!(text ==~ /^([01][0-9]|2[0-3]):[0-5][0-9]$/)) return null
    return text
}

// A saved fixed Early Friday time becomes Early Shabbat. Minutes-early cannot, so it stays off.
def holidayMigrateEarlyShabbat(Map config) {
    if (!(config?.settings instanceof Map)) return false
    def settings = new LinkedHashMap(config.settings)
    def early = settings.earlyShabbat instanceof Map ? settings.earlyShabbat : null
    boolean enabled = false
    def time = "19:00"
    def cutoff = "18:30"
    if (early != null) {
        enabled = early.enabled == true
        time = holidayClock(early.time) ?: "19:00"
        cutoff = holidayClock(early.sunsetBefore) ?: "18:30"
    } else if (settings.earlyFriday instanceof Map && settings.earlyFriday.type?.toString() == "time") {
        def clock = holidayClock(settings.earlyFriday.value)
        if (clock) {
            enabled = true
            time = clock
        }
    }
    def cleaned = [:]
    if (settings.earlyShabbatWeeks instanceof Map) {
        settings.earlyShabbatWeeks.each { k, v ->
            def key = k?.toString()
            def pin = v?.toString()
            if (key ==~ /^\d{4}-\d{2}-\d{2}$/ && (pin == "on" || pin == "off")) cleaned[key] = pin
        }
    }
    def override = settings.fridayOverrideDate?.toString() ?: ""
    if (override ==~ /^\d{4}-\d{2}-\d{2}$/ && !cleaned.containsKey(override)) cleaned[override] = "off"
    boolean same = early instanceof Map && early.enabled == enabled && early.time?.toString() == time && early.sunsetBefore?.toString() == cutoff
    same = same && !settings.containsKey("earlyFriday") && !settings.containsKey("fridayOverrideDate")
    same = same && settings.earlyShabbatWeeks instanceof Map && settings.earlyShabbatWeeks.size() == cleaned.size()
    if (same) {
        settings.earlyShabbatWeeks.each { k, v ->
            if (cleaned[k?.toString()] != v?.toString()) same = false
        }
    }
    if (same) return false
    settings.earlyShabbat = [enabled: enabled, time: time, sunsetBefore: cutoff]
    settings.earlyShabbatWeeks = cleaned
    settings.remove("earlyFriday")
    settings.remove("fridayOverrideDate")
    config.settings = settings
    return true
}

// Sunset is candle lighting plus candleMin. A week pin wins, and the start stays at or before candle lighting.
def holidayEarlyShabbat(String friday, long candlesAt, settings, TimeZone tz) {
    def early = settings?.earlyShabbat instanceof Map ? settings.earlyShabbat : [:]
    boolean enabled = early.enabled == true
    def time = holidayClock(early.time) ?: "19:00"
    def cutoff = holidayClock(early.sunsetBefore) ?: "18:30"
    long candleMin = 18L
    try {
        if (settings != null && settings.containsKey("candleMin") && settings.candleMin != null) candleMin = settings.candleMin as long
    } catch (e) { candleMin = 18L }
    long sunsetAt = candlesAt + candleMin * 60000L
    // Compare instants on that Friday. Clock minutes treat a sunset after midnight as early morning.
    Long cutoffAt = holidayZonedMs(friday, cutoff, tz)
    boolean sunsetEarly = cutoffAt != null && sunsetAt < cutoffAt
    Long startAt = holidayZonedMs(friday, time, tz)
    boolean timeBefore = startAt != null && startAt < candlesAt
    boolean automatic = enabled && !sunsetEarly && timeBefore
    def pin = ""
    def weeks = settings?.earlyShabbatWeeks
    if (weeks instanceof Map) {
        def chosen = weeks[friday]?.toString()
        if (chosen == "on" || chosen == "off") pin = chosen
    }
    boolean active = false
    if (enabled && timeBefore) {
        if (pin == "on") active = true
        else if (pin == "off") active = false
        else active = automatic
    }
    return active && startAt != null ? startAt : candlesAt
}

def holidaySpans(days) {
    def spans = []
    Map cur = null
    for (day in days) {
        if (cur && Math.abs((cur.days[-1].end as long) - (day.start as long)) < 60000L) {
            cur.days << day
            cur.end = day.end
        } else {
            cur = [start: day.start, end: day.end, days: [day]]
            spans << cur
        }
    }
    for (span in spans) {
        def dates = []
        def names = []
        int i = 0
        for (d in span.days) {
            dates << d.date
            d.index = i
            d.isFirst = i == 0
            d.isLast = i == span.days.size() - 1
            def label = holidayOccasionLabel(d.occasion?.toString())
            if (!names.contains(label)) names << label
            i++
        }
        span.id = dates.join("+")
        span.name = names.join(" · ")
        span.occasion = span.days[0].occasion
    }
    return spans
}

def holidayOccasionLabel(String id) {
    switch (id) {
        case "shabbat": return "Shabbat"
        case "roshHashana": return "Rosh Hashana"
        case "yomKippur": return "Yom Kippur"
        case "sukkot": return "Sukkot"
        case "shemini": return "Shemini Atzeret / Simchat Torah"
        case "pesachFirst": return "Pesach, first days"
        case "pesachLast": return "Pesach, last days"
        case "shavuot": return "Shavuot"
        default: return id ?: "Holiday"
    }
}

def holidayDateEnded(String id, String today) {
    if (!id || !today) return false
    int plus = id.lastIndexOf("+")
    def last = plus >= 0 ? id.substring(plus + 1) : id
    return last.length() == 10 && last < today
}

// Skipped weeks are keyed by the span's dates. Drop them after that date has passed.
def holidayPruneSkipped() {
    def rt = state.runtime instanceof Map ? state.runtime : null
    def list = rt?.skippedSpanIds
    if (!(list instanceof List) || !list) return
    def today = holidayParts(now(), holidayTz()).date
    def kept = list.findAll { id -> !holidayDateEnded(id?.toString(), today) }
    if (kept.size() == list.size()) return
    def copy = new LinkedHashMap(rt)
    copy.skippedSpanIds = kept
    state.runtime = copy
}

// A one-week Early Shabbat choice is keyed by Friday. Drop it after that Saturday.
def holidayPruneEarlyWeeks() {
    def config = state.config instanceof Map ? state.config : null
    def settings = config?.settings
    def weeks = settings?.earlyShabbatWeeks
    if (!(weeks instanceof Map) || weeks.isEmpty()) return
    def today = holidayParts(now(), holidayTz()).date
    def remove = []
    weeks.keySet().each { k ->
        def friday = k?.toString()
        if (!(friday ==~ /^\d{4}-\d{2}-\d{2}$/)) { remove << k; return }
        if (holidayDateEnded(holidayAddDays(friday, 1), today)) remove << k
    }
    if (!remove) return
    def nextWeeks = new LinkedHashMap(weeks)
    remove.each { nextWeeks.remove(it) }
    def nextSettings = new LinkedHashMap(settings)
    nextSettings.earlyShabbatWeeks = nextWeeks
    def copy = new LinkedHashMap(config)
    copy.settings = nextSettings
    state.config = copy
    holidayDropBuilt()
}

// A one-time schedule is keyed by the span's dates. Drop it after that date has passed.
def holidayPruneOverrides() {
    def config = state.config instanceof Map ? state.config : null
    def overrides = config?.spanOverrides
    if (!(overrides instanceof Map) || overrides.isEmpty()) return
    def today = holidayParts(now(), holidayTz()).date
    def remove = []
    overrides.keySet().each { k ->
        if (holidayDateEnded(k?.toString(), today)) remove << k
    }
    if (!remove) return
    def next = new LinkedHashMap(overrides)
    remove.each { next.remove(it) }
    def copy = new LinkedHashMap(config)
    copy.spanOverrides = next
    state.config = copy
    holidayDropBuilt()
}

def holidayOnceTemplate(span, config) {
    def overrides = config?.spanOverrides
    if (!(overrides instanceof Map) || !span?.id) return null
    def once = overrides[span.id.toString()]
    return once instanceof Map ? once : null
}

def holidayTemplateFor(span, day, config) {
    def once = holidayOnceTemplate(span, config)
    if (once != null) return once
    return holidayResolveTemplate(day?.occasion?.toString(), config) ?: holidayEmptyTemplate()
}

// Same devices the timeline would list, without placing times or calling the parent app.
def holidayDeviceCount(span, config) {
    def ids = new HashSet()
    for (day in (span?.days ?: [])) {
        def template = holidayTemplateFor(span, day, config)
        if (!(template instanceof Map)) continue
        if (day?.isFirst == true || template?.start?.repeatLaterNights == true) holidayCollectDeviceIds(template?.start?.states, ids)
        for (bucket in ["night", "morning", "afternoon", "evening"]) {
            def groups = template[bucket]
            if (!(groups instanceof List)) continue
            for (group in groups) if (group?.time) holidayCollectDeviceIds(group?.states, ids)
        }
        def custom = template?.custom
        if (custom instanceof List) {
            for (entry in custom) {
                def which = entry?.days?.toString() ?: "every"
                if (which == "first" && day?.isFirst != true) continue
                if (which == "last" && day?.isLast != true) continue
                holidayCollectDeviceIds(entry?.states, ids)
            }
        }
        if (day?.isLast == true) holidayCollectDeviceIds(template?.end?.states, ids)
    }
    return ids.size()
}

def holidayCollectDeviceIds(states, Set ids) {
    if (!(states instanceof List)) return
    for (s in states) {
        def id = s?.id?.toString()
        if (!id) continue
        def kind = s?.kind?.toString()
        if (kind == "blind" || kind == "fan" || kind == "lock" || kind == "thermostat" || !kind || kind == "light" || kind == "outlet") ids.add(id)
    }
}

def holidayExpandSpan(span, config) {
    def tz = holidayTz()
    def settings = config?.settings ?: [:]
    def actions = []
    long early = holidayStartEarly(span.start as long, settings, holidayEarlyShabbatStart(span.days ? span.days[0] : null))
    def frozen = state.runtime?.activeSpan
    if (frozen?.id?.toString() == span.id?.toString() && frozen.startRan == true && frozen.end) {
        // A running span keeps the end it started with.
    }
    actions << [id: "${span.id}|modeEnter", at: early, kind: "modeEnter", spanId: span.id, question: "modeEnter", groupIndex: 0, states: [], skipped: false, mode: settings.holidayMode?.toString() ?: ""]
    for (day in span.days) {
        def template = holidayTemplateFor(span, day, config)
        long startAt = holidayStartEarly(day.start as long, settings, holidayEarlyShabbatStart(day))
        if (day.isFirst == true || template?.start?.repeatLaterNights == true) {
            def states = holidayCloneStates(template?.start?.states)
            if (states) actions << holidayDeviceAction(span, day, "start", 0, startAt, states, false, "")
        }
        for (bucket in ["night", "morning", "afternoon", "evening"]) {
            def groups = template[bucket]
            if (!(groups instanceof List)) continue
            int gi = 0
            for (group in groups) {
                def states = holidayCloneStates(group?.states)
                if (states && group?.time) {
                    Long at = holidayPlace(day, group.time.toString(), bucket, tz)
                    boolean outside = at == null || at < (day.start as long) || at >= (day.end as long)
                    actions << holidayDeviceAction(span, day, bucket, gi, at, states, outside, outside ? "outside this day" : "")
                }
                gi++
            }
        }
        def custom = template?.custom
        if (custom instanceof List) {
            int ci = 0
            for (entry in custom) {
                def states = holidayCloneStates(entry?.states)
                if (states) {
                    def placed = holidayCustomAt(entry, day, tz)
                    boolean skip = placed.skip == true
                    Long at = placed.at as Long
                    boolean afterEnd = entry?.anchor?.toString() == "after-end"
                    boolean outside = !skip && (at == null || (afterEnd ? at < (day.end as long) : (at < (day.start as long) || at >= (day.end as long))))
                    if (!skip) actions << holidayDeviceAction(span, day, "custom", ci, at, states, outside, outside ? "outside this day" : "")
                }
                ci++
            }
        }
    }
    def last = span.days[-1]
    def endTemplate = holidayTemplateFor(span, last, config)
    def endStates = holidayCloneStates(endTemplate?.end?.states)
    if (endStates) {
        long endAt = span.end as long
        if (frozen?.id?.toString() == span.id?.toString() && frozen.startRan == true && frozen.end) endAt = frozen.end as long
        actions << holidayDeviceAction(span, last, "end", 0, endAt, endStates, false, "")
    }
    long exitAt = span.end as long
    if (frozen?.id?.toString() == span.id?.toString() && frozen.startRan == true && frozen.end) exitAt = frozen.end as long
    actions << [id: "${span.id}|modeExit", at: exitAt, kind: "modeExit", spanId: span.id, question: "modeExit", groupIndex: 0, states: [], skipped: false, mode: settings.endMode?.toString() ?: ""]
    actions.sort { a, b ->
        long d = (a.at ?: 0L) - (b.at ?: 0L)
        if (d != 0) return d <=> 0
        return holidayQuestionOrder(a.question) <=> holidayQuestionOrder(b.question)
    }
    return actions
}

def holidayTestActions(span, config) {
    def template = holidayResolveTemplate("shabbat", config) ?: holidayEmptyTemplate()
    def settings = config?.settings ?: [:]
    def day = span.days[0]
    def actions = []
    actions << [id: "test|modeEnter", at: span.start, kind: "modeEnter", spanId: "test", question: "modeEnter", groupIndex: 0, states: [], skipped: false, mode: settings.holidayMode?.toString() ?: ""]
    def startStates = holidayCloneStates(template?.start?.states)
    if (startStates) actions << holidayDeviceAction(span, day, "start", 0, span.start as long, startStates, false, "")
    def endStates = holidayCloneStates(template?.end?.states)
    if (endStates) actions << holidayDeviceAction(span, day, "end", 0, span.end as long, endStates, false, "")
    actions << [id: "test|modeExit", at: span.end, kind: "modeExit", spanId: "test", question: "modeExit", groupIndex: 0, states: [], skipped: false, mode: settings.endMode?.toString() ?: ""]
    return actions
}

def holidayDeviceAction(span, day, String question, int groupIndex, Long at, states, boolean skipped, String reason) {
    return [
        id: "${span.id}|d${day.index}|${question}|${groupIndex}",
        at: at, kind: "devices", spanId: span.id, dayDate: day.date, dayIndex: day.index,
        occasion: day.occasion, question: question, groupIndex: groupIndex,
        states: states, skipped: skipped, skipReason: reason
    ]
}

def holidayQuestionOrder(String q) {
    if (q == "modeEnter") return 0
    if (q == "start") return 1
    if (q == "end") return 8
    if (q == "modeExit") return 9
    return 4
}

def holidayEarlyShabbatStart(day) {
    if (day?.occasion?.toString() != "shabbat" || day?.candlesAt == null) return false
    return (day.start as long) < (day.candlesAt as long)
}

def holidayStartEarly(long at, settings, boolean earlyShabbat = false) {
    if (earlyShabbat) return at
    long n = 0
    try { n = (settings?.startEarlyMin ?: 0) as long } catch (e) { n = 0 }
    return at - n * 60000L
}

def holidayPlace(day, String hhmm, String bucket, TimeZone tz) {
    if (bucket == "night") {
        def parts = holidayParts(day.start as long, tz)
        def date = parts.date
        long at = holidayZonedMs(date, hhmm, tz)
        if (at <= (day.start as long)) {
            date = holidayAddDays(date, 1)
            at = holidayZonedMs(date, hhmm, tz)
        }
        if (at - (day.start as long) > 12L * 60 * 60 * 1000) return null
        return at
    }
    return holidayZonedMs(day.date.toString(), hhmm, tz)
}

def holidayCustomAt(entry, day, TimeZone tz) {
    def anchor = entry?.anchor?.toString() ?: "clock-day"
    def days = entry?.days?.toString() ?: "every"
    if (days == "first" && day.isFirst != true) return [skip: true]
    if (days == "last" && day.isLast != true) return [skip: true]
    if (anchor == "clock-night") return [at: holidayPlace(day, entry.value?.toString() ?: "00:00", "night", tz)]
    if (anchor == "clock-day") return [at: holidayZonedMs(day.date.toString(), entry.value?.toString() ?: "12:00", tz)]
    long mins = 0
    try { mins = (entry?.value ?: 0) as long } catch (e) { mins = 0 }
    if (anchor == "after-start") return [at: (day.start as long) + mins * 60000L]
    if (anchor == "before-end") return [at: (day.end as long) - mins * 60000L]
    if (anchor == "after-end") return [at: (day.end as long) + mins * 60000L]
    def sun = holidaySun(day.date.toString())
    def sunMs = anchor == "sunrise" ? sun?.sunrise : sun?.sunset
    // A map with a null sunrise or sunset is still truthy. Casting that null
    // to long used to abort the whole run, so candle lighting never started.
    if (sunMs == null) return [at: null]
    return [at: (sunMs as long) + mins * 60000L]
}

def holidaySun(String date) {
    holidayEnsureCaches()
    def appId = holidayAppId()
    long runAt = 0L
    try { runAt = now() as long } catch (e) { runAt = 0L }
    def box = HOLIDAY_SUN.get(appId)
    if (!(box instanceof Map) || box.run != runAt) {
        box = [run: runAt, byDate: [:]]
        HOLIDAY_SUN.put(appId, box)
    }
    if (box.byDate.containsKey(date)) {
        def cachedSun = box.byDate[date]
        if (cachedSun == null || cachedSun.sunrise == null || cachedSun.sunset == null) box.missed = true
        return cachedSun
    }
    def sun = null
    try {
        def parts = date.split("-")
        Calendar cal = Calendar.getInstance(holidayTz())
        cal.set(Calendar.YEAR, parts[0] as int)
        cal.set(Calendar.MONTH, (parts[1] as int) - 1)
        cal.set(Calendar.DATE, parts[2] as int)
        cal.set(Calendar.HOUR_OF_DAY, 12)
        // Read from this app. A call into the dashboard app waits for whatever that
        // app is doing, and the dashboard app waits on this one when it polls.
        def rs = getSunriseAndSunset([date: cal.getTime()])
        sun = [sunrise: rs?.sunrise?.getTime(), sunset: rs?.sunset?.getTime()]
    } catch (e) { sun = null }
    if (sun == null || sun.sunrise == null || sun.sunset == null) box.missed = true
    box.byDate[date] = sun
    return sun
}

def holidayDeviceKinds() {
    try {
        def kinds = parent.holidaySupportedKinds()
        if (kinds instanceof List && kinds) return kinds.collect { it?.toString() }.findAll { it }
    } catch (e) {}
    return ["light", "outlet"]
}

def holidayWhole(v, int min, int max) {
    if (v == null) return null
    def text = v.toString().trim()
    if (!text) return null
    try {
        int n = Math.round(Double.parseDouble(text)) as int
        if (n < min) n = min
        if (n > max) n = max
        return n
    } catch (e) { return null }
}

def holidayThermostatFields(s) {
    try {
        def n = parent.thermostatSettingNormalized(s)
        if (n instanceof Map) return n
    } catch (e) {}
    def mode = s?.mode?.toString()?.trim()
    def fan = s?.fanMode?.toString()?.trim()
    return [mode: mode ?: null, heat: s?.heat, cool: s?.cool, fanMode: fan ?: null]
}

def holidayCloneStates(raw) {
    def out = []
    if (!(raw instanceof List)) return out
    for (s in raw) {
        def id = s?.id?.toString()
        if (!id) continue
        def kind = s?.kind?.toString()
        if (kind == "blind") {
            out << [id: id, kind: "blind", open: s?.open == true, position: s?.open == true ? holidayWhole(s?.position, 1, 100) : null]
        } else if (kind == "fan") {
            def speed = s?.speed?.toString()?.trim()
            out << [id: id, kind: "fan", on: s?.on == true, speed: (s?.on == true && speed) ? speed : null]
        } else if (kind == "lock") {
            out << [id: id, kind: "lock", locked: s?.locked != false]
        } else if (kind == "thermostat") {
            def n = holidayThermostatFields(s)
            out << [id: id, kind: "thermostat", mode: n?.mode, heat: n?.heat, cool: n?.cool, fanMode: n?.fanMode]
        } else if (!kind || kind == "light" || kind == "outlet") {
            out << [id: id, kind: kind == "outlet" ? "outlet" : "light", on: s?.on == true, level: s?.level, ct: s?.ct]
        }
    }
    return out
}

def holidayCommandSig(s) {
    def kind = s?.kind?.toString() ?: "light"
    if (kind == "blind") return "blind|${s.open == true}|${s.position}"
    if (kind == "fan") return "fan|${s.on == true}|${s.speed}"
    if (kind == "lock") return "lock|${s.locked != false}"
    if (kind == "thermostat") return "tstat|${s.mode}|${s.heat}|${s.cool}|${s.fanMode}"
    return "${kind}|${s.on == true}|${s.level}|${s.ct}"
}

def holidayTemplateSlots(template) {
    def slots = []
    if (!(template instanceof Map)) return slots
    slots << [label: "start", states: template?.start?.states]
    for (bucket in ["night", "morning", "afternoon", "evening"]) {
        def groups = template[bucket]
        if (!(groups instanceof List)) continue
        int i = 0
        for (g in groups) {
            i++
            slots << [label: "${bucket} ${i}", states: g?.states]
        }
    }
    slots << [label: "end", states: template?.end?.states]
    def custom = template?.custom
    if (custom instanceof List) {
        int i = 0
        for (c in custom) {
            i++
            slots << [label: "custom ${i}", states: c?.states]
        }
    }
    return slots
}

def holidayErrorMessage(errs) {
    for (err in (errs ?: [])) {
        if (err?.error) return err.error.toString()
    }
    return "A device is listed twice with different commands."
}

def holidayTemplateErrors(template) {
    if (!(template instanceof Map)) return []
    def errors = []
    def allowed = new HashSet(holidayDeviceKinds())
    for (slot in holidayTemplateSlots(template)) {
        def seen = [:]
        def both = []
        def states = holidayCloneStates(slot.states)
        for (s in states) {
            def sig = holidayCommandSig(s)
            if (seen.containsKey(s.id)) {
                if (seen[s.id] != sig && !both.contains(s.id)) both << s.id
            } else seen[s.id] = sig
            if (!allowed.contains(s.kind?.toString() ?: "light")) {
                errors << [label: slot.label, ids: [s.id], error: "Update Modern Dashboard to schedule this device."]
            }
            if (s.kind?.toString() == "thermostat") {
                def err = null
                try { err = parent.thermostatSettingError(s) } catch (e) { err = null }
                if (err) errors << [label: slot.label, ids: [s.id], error: err]
            }
        }
        if (both) errors << [label: slot.label, ids: both]
    }
    return errors
}

def holidaySameMinute(actions) {
    def buckets = [:]
    for (a in actions) {
        if (a.kind != "devices" || a.skipped == true || a.at == null) continue
        long minute = ((a.at as long) / 60000L) as long
        def states = a.states instanceof List ? a.states : []
        for (s in states) {
            def id = s?.id?.toString()
            if (!id) continue
            def key = "${minute}|${id}"
            if (!buckets[key]) buckets[key] = new HashSet()
            buckets[key].add(holidayCommandSig(s))
        }
    }
    def ids = []
    buckets.each { key, set ->
        if (set.size() > 1) ids << key.toString().split("\\|")[1]
    }
    return ids.unique()
}

def holidayCandlesBeforeNoon(boundaries, String date, TimeZone tz) {
    long noon = holidayZonedMs(date, "12:00", tz)
    Long best = null
    for (b in boundaries) {
        if (b.kind != "candles") continue
        long at = b.at as long
        if (at < noon && (best == null || at > best)) best = at
    }
    return best
}

def holidayNextBoundary(boundaries, long at) {
    for (b in boundaries) if ((b.at as long) > at) return b.at as long
    return null
}

def holidayParts(long ms, TimeZone tz) {
    Calendar cal = Calendar.getInstance(tz ?: TimeZone.getDefault())
    cal.setTimeInMillis(ms)
    String date = String.format("%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DATE))
    int dow = cal.get(Calendar.DAY_OF_WEEK)
    String weekday = ["", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dow]
    return [date: date, hour: cal.get(Calendar.HOUR_OF_DAY), minute: cal.get(Calendar.MINUTE), weekday: weekday]
}

def holidayAddDays(String date, int n) {
    def p = date.split("-")
    Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"))
    cal.set(Calendar.YEAR, p[0] as int)
    cal.set(Calendar.MONTH, (p[1] as int) - 1)
    cal.set(Calendar.DATE, (p[2] as int) + n)
    cal.set(Calendar.HOUR_OF_DAY, 12)
    return String.format("%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DATE))
}

def holidayZonedMs(String date, String hhmm, TimeZone tz) {
    def p = date.split("-")
    def hm = (hhmm ?: "00:00").split(":")
    Calendar cal = Calendar.getInstance(tz ?: TimeZone.getDefault())
    cal.set(Calendar.YEAR, p[0] as int)
    cal.set(Calendar.MONTH, (p[1] as int) - 1)
    cal.set(Calendar.DATE, p[2] as int)
    cal.set(Calendar.HOUR_OF_DAY, (hm[0] ?: "0") as int)
    cal.set(Calendar.MINUTE, hm.length > 1 ? (hm[1] as int) : 0)
    cal.set(Calendar.SECOND, 0)
    cal.set(Calendar.MILLISECOND, 0)
    return cal.getTimeInMillis()
}

// --- runtime ---

def holidayActiveSpan(long nowMs) {
    def selected = holidaySelectSpans(state.config, nowMs)
    for (span in (selected.kept ?: [])) {
        if (holidaySpanSkipped(span)) continue
        if (span?.id?.toString() != "test" && holidaySpanPaused(span, state.config)) continue
        if ((span.start as long) <= nowMs && (span.end as long) > nowMs) return span
    }
    return null
}

def holidayWhen(long ms) {
    try {
        def fmt = new java.text.SimpleDateFormat("EEE MMM d, h:mm a", java.util.Locale.US)
        def tz = holidayTz()
        if (tz) fmt.setTimeZone(tz)
        return fmt.format(new Date(ms))
    } catch (e) {
        return ""
    }
}

def holidayArm() {
    holidayEnsureState()
    try { unschedule("holidayFire") } catch (e) {}
    def problem = holidayLocationProblem()
    if (problem) holidayStoreLocationProblem(problem)
    if (holidayPaused()) return [scheduled: false]
    if (!holidayPreflight().ok && !state.runtime?.testSpan) return [scheduled: false]
    if (!state.calendar?.boundaries && !state.runtime?.testSpan) {
        return holidayFetch(false) ?: [scheduled: false]
    }
    long nowMs = now()
    Long nextAt = holidayNextFireAt(nowMs)
    if (nextAt != null) {
        // Hubitat drops a runOnce that is already due. A few seconds ahead still
        // falls inside the on-time window, so the action runs when the job fires.
        long fireAt = nextAt
        if (fireAt < nowMs + 3000L) fireAt = nowMs + 3000L
        try {
            runOnce(new Date(fireAt), holidayFire)
            if (debugLogging) log.debug "mDash Holidays: next action ${new Date(nextAt)}"
            return [scheduled: true, when: holidayWhen(nextAt)]
        } catch (e) {
            log.warn "mDash Holidays: could not arm the next action — ${e}"
            try { runIn(60, holidayRetrySoon, [overwrite: true]) } catch (ignored) {}
            return [scheduled: false, retry: true]
        }
    }
    return [scheduled: false]
}

def holidayFire() {
    holidayReconcile(false)
}

def holidayCatchUp() {
    holidayReconcile(true)
}

def holidayReconcile(boolean fromBoot) {
    holidayModeThisRun = null
    holidayModeFailed = false
    boolean needsRetry = false
    try {
    holidayEnsureState()
    if (holidayPaused()) return
    long nowMs = now()
    holidayPruneDone(nowMs)
    def built = [spans: holidayRuntimeSpans(nowMs, nowMs + 15000L)]
    def done = state.runtime.doneIds ?: [:]
    def due = []
    for (span in built.spans) {
        if (span.skipped == true || span.paused == true) continue
        due.addAll(span.actions ?: [])
    }
    due = due.findAll { a -> a.skipped != true && a.at != null && done[a.id?.toString()] == null }
    due.sort { a, b ->
        int byTime = (a.at as long) <=> (b.at as long)
        if (byTime != 0) return byTime
        return holidayQuestionOrder(a.question?.toString()) <=> holidayQuestionOrder(b.question?.toString())
    }
    long twoHours = 2L * 60 * 60 * 1000
    boolean heldNow = state.runtime?.activeSpan?.held == true
    def heldSpanId = state.runtime?.activeSpan?.id?.toString()
    def replayHeldId = state.runtime?.replayHeld?.toString()
    def onTime = []
    def missed = []
    for (a in due) {
        long at = a.at as long
        boolean spanOpen = holidaySpanOpen(built.spans, a.spanId, nowMs)
        boolean waitingOnHold = heldNow && spanOpen && heldSpanId == a.spanId?.toString()
        boolean releasingHold = replayHeldId && replayHeldId == a.spanId?.toString()
        if (at > nowMs + 15000L) continue
        if (at >= nowMs - 20000L) onTime << a
        else if (a.kind == "modeEnter" && spanOpen) onTime << a
        else if (a.kind == "modeEnter" && (nowMs - at) <= twoHours) onTime << a
        else if (a.kind == "devices" && ((nowMs - at) <= twoHours || waitingOnHold || releasingHold)) missed << a
        else holidayMarkDone(a.id?.toString(), nowMs, "skipped")
    }
    for (a in onTime) {
        holidayNoteLateStart(a, nowMs)
        try {
            holidayExecute(a, nowMs)
        } catch (e) {
            needsRetry = true
            log.warn "mDash Holidays: action ${a?.id} failed — ${e}"
        }
    }
    def doneNow = state.runtime.doneIds ?: [:]
    def latest = [:]
    for (a in missed) {
        if (doneNow[a.id?.toString()] != null) continue
        for (s in (a.states ?: [])) latest["${s.kind}:${s.id}"] = [id: a.id, at: a.at, state: s]
    }
    def replay = []
    def ran = new HashSet()
    for (row in latest.values().sort { a, b -> (a.at as long) <=> (b.at as long) }) {
        if (row.state?.kind?.toString() == "lock" && row.state?.locked == false) {
            log.info "mDash Holidays: skipped a late unlock for ${row.state?.id}"
        } else {
            replay << row.state
            ran.add(row.id.toString())
        }
    }
    boolean held = state.runtime.activeSpan?.held == true
    if (!held) {
        for (a in missed) {
            if (ran.contains(a.id?.toString())) continue
            if (replayHeldId && replayHeldId == a.spanId?.toString()) continue
            def states = a.states ?: []
            def onlyUnlocks = states && states.every { it?.kind?.toString() == "lock" && it?.locked == false }
            holidayMarkDone(a.id?.toString(), nowMs, onlyUnlocks ? "skipped" : "collapsed")
        }
    }
    // Replay while the hub is still in the holiday mode, then restore the end mode.
    boolean replayFailed = false
    if (replay && !held && holidayCurrentMode() == state.config.settings.holidayMode?.toString()) {
        try {
            parent.holidayRunAction(replay)
            for (id in ran) holidayMarkDone(id, nowMs, "replayed")
            if (replayHeldId) holidayPutRuntime([replayHeld: null])
            holidayRemember("", fromBoot ? "replayed after restart" : "replayed after delay")
        } catch (e) {
            needsRetry = true
            replayFailed = true
            log.warn "mDash Holidays: replay failed — ${e}"
        }
    } else if (replayHeldId && !held && !replay) {
        holidayPutRuntime([replayHeld: null])
    }
    if (!replayFailed) holidayFixMode(built, nowMs)
    } catch (e) {
        needsRetry = true
        log.warn "mDash Holidays: reconcile failed — ${e}"
    } finally {
        if (needsRetry) {
            try { runIn(60, holidayRetrySoon, [overwrite: true]) } catch (e2) {}
        }
        try {
            if (!holidayPaused()) holidayArm()
        } catch (e2) {
            log.warn "mDash Holidays: re-arm failed — ${e2}"
        }
    }
}

// An action that starts well after its time usually waited behind another call
// into this app, or was caught up after a restart.
def holidayNoteLateStart(a, long nowMs) {
    try {
        long late = nowMs - (a.at as long)
        if (late >= 5000L) log.warn "mDash Holidays: ${a.question ?: a.kind} started ${Math.round(late / 1000.0d)} s after its time"
    } catch (e) {}
}

def holidayExecute(a, long nowMs) {
    def settings = state.config.settings
    def holidayMode = settings.holidayMode?.toString()
    def endMode = settings.endMode?.toString()
    def current = holidayCurrentMode()
    def active = state.runtime.activeSpan ?: [:]
    if (a.kind == "modeEnter") {
        if (holidayDoNotStart(current)) {
            holidayPutRuntime([activeSpan: [id: a.spanId, start: a.at, end: holidaySpanEnd(a.spanId), held: true, overridden: false, startRan: false, ended: false]])
            holidayMarkDone(a.id?.toString(), nowMs, "held")
            log.info "mDash Holidays: held — hub is ${current}"
            return
        }
        if (!holidaySetMode(holidayMode)) {
            if (holidayModeFailed) {
                try { runIn(60, holidayRetrySoon, [overwrite: true]) } catch (e) {}
                log.info "mDash Holidays: mode change failed — will retry"
            } else {
                holidayMarkDone(a.id?.toString(), nowMs, "skipped")
                log.info "mDash Holidays: skipped mode change — holiday mode is blank"
            }
            return
        }
        holidayPutRuntime([activeSpan: [id: a.spanId, start: a.at, end: holidaySpanEnd(a.spanId), held: false, overridden: false, startRan: true, ended: false]])
        holidayMarkDone(a.id?.toString(), nowMs, "mode")
        return
    }
    if (a.kind == "modeExit") {
        if (active.held != true && active.overridden != true && holidayCurrentMode() == holidayMode) {
            if (!holidaySetMode(endMode) && holidayModeFailed) {
                try { runIn(60, holidayRetrySoon, [overwrite: true]) } catch (e) {}
                log.info "mDash Holidays: end mode failed — will retry"
                return
            }
        }
        if (active instanceof Map) {
            active = new LinkedHashMap(active)
            active.ended = true
        }
        def patch = [activeSpan: active]
        if (a.spanId?.toString() == "test") patch.testSpan = null
        holidayPutRuntime(patch)
        holidayMarkDone(a.id?.toString(), nowMs, "mode")
        holidayRemember(a.spanId?.toString(), "ended")
        return
    }
    if (state.runtime.activeSpan?.held == true) return
    if (holidayModeFailed) return
    if (holidayCurrentMode() != holidayMode) {
        holidayMarkDone(a.id?.toString(), nowMs, "skipped")
        log.info "mDash Holidays: skipped ${a.id} — hub is not in ${holidayMode}"
        return
    }
    def result = parent.holidayRunAction(a.states ?: [])
    holidayMarkDone(a.id?.toString(), nowMs, "ran")
    log.info "mDash Holidays: ran ${a.question} — ${result}"
    holidayRemember(a.spanId?.toString(), "ran ${a.question}".toString())
}

def holidayFixMode(built, long nowMs) {
    def active = state.runtime.activeSpan
    def settings = state.config.settings
    def holidayMode = settings.holidayMode?.toString()
    def current = holidayCurrentMode()
    def span = null
    for (s in built.spans) {
        if (s.paused == true || s.skipped == true) continue
        if ((s.start as long) <= nowMs && (s.end as long) > nowMs) { span = s; break }
    }
    if (active?.held == true) return
    if (active?.overridden == true) return
    if (span && (active == null || active.id?.toString() != span.id?.toString() || active.startRan != true)) {
        if (holidayDoNotStart(current)) {
            holidayPutRuntime([activeSpan: [id: span.id, start: span.start, end: span.end, held: true, overridden: false, startRan: false, ended: false]])
            return
        }
        holidaySetMode(holidayMode)
        holidayPutRuntime([activeSpan: [id: span.id, start: span.start, end: span.end, held: false, overridden: false, startRan: true, ended: false]])
        return
    }
    if (active?.startRan == true && span && active.id?.toString() == span.id?.toString() && current != holidayMode) {
        holidaySetMode(holidayMode)
        return
    }
    for (s in built.spans) {
        if (s.paused == true || s.skipped == true) continue
        if ((s.end as long) <= nowMs && (s.end as long) > nowMs - 36L * 60 * 60 * 1000) {
            if (current == holidayMode && active?.id?.toString() == s.id?.toString() && active?.ended != true && active?.held != true && active?.overridden != true) {
                holidaySetMode(settings.endMode?.toString())
                active = new LinkedHashMap(active)
                active.ended = true
                holidayPutRuntime([activeSpan: active])
            }
        }
    }
}

def holidayDoNotStart(String mode) {
    def list = state.config?.settings?.doNotStartModes
    if (!(list instanceof List)) return false
    for (m in list) if (m?.toString() == mode) return true
    return false
}

def holidaySpanOpen(spans, spanId, long nowMs) {
    for (span in (spans ?: [])) {
        if (span?.id?.toString() != spanId?.toString()) continue
        try { return (span.end as long) > nowMs } catch (e) { return false }
    }
    return false
}

def holidaySpanEnd(spanId) {
    for (s in holidayActionSpans(now())) if (s.id?.toString() == spanId?.toString()) return s.end
    return null
}

// location.mode stays at the old value for the rest of this execution after setMode.
def holidayModeThisRun = null
def holidayModeFailed = false

def holidaySetMode(String mode) {
    if (!mode) return false
    if (holidayCurrentMode() == mode) {
        holidayModeThisRun = mode
        return true
    }
    holidayPutRuntime([changingMode: true])
    try {
        location.setMode(mode)
        holidayModeThisRun = mode
        log.info "mDash Holidays: mode → ${mode}"
        return true
    } catch (e) {
        holidayModeThisRun = null
        holidayModeFailed = true
        log.warn "mDash Holidays: mode change failed — ${e}"
        return false
    } finally {
        holidayPutRuntime([changingMode: false])
    }
}

def holidayCurrentMode() {
    if (holidayModeThisRun != null) return holidayModeThisRun
    try { return location?.mode?.toString() ?: "" } catch (e) { return "" }
}

def holidayMarkDone(String id, long ts, String how) {
    if (!id) return
    def rt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    def done = rt.doneIds instanceof Map ? new LinkedHashMap(rt.doneIds) : [:]
    done[id.toString()] = ts
    rt.doneIds = done
    state.runtime = rt
}

// keepPending is for a dashboard save. Resume-from-pause passes false and marks
// every past action, so unpausing does not replay the holiday that already happened.
// Matches saveKeepsPending in lib/holiday-core.mjs.
def holidayMarkPassedDone(boolean keepPending = false, boolean keepDeviceCatchUp = true) {
    long nowMs = now()
    try {
        def spans = holidayRuntimeSpans(nowMs, nowMs)
        def rt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
        def done = rt.doneIds instanceof Map ? new LinkedHashMap(rt.doneIds) : [:]
        boolean heldNow = rt.activeSpan?.held == true
        def heldSpanId = rt.activeSpan?.id?.toString()
        def replayHeldId = rt.replayHeld?.toString()
        boolean changed = false
        for (span in spans) {
            for (a in (span.actions ?: [])) {
                if (a.skipped == true || a.at == null) continue
                if ((a.at as long) > nowMs) continue
                if (keepPending && holidayActionStillPending(a, span, nowMs, heldNow, heldSpanId, replayHeldId, keepDeviceCatchUp)) continue
                def id = a.id?.toString()
                if (!id) continue
                if (done[id] != nowMs) {
                    done[id] = nowMs
                    changed = true
                }
            }
        }
        if (changed) {
            rt.doneIds = done
            state.runtime = rt
        }
    } catch (e) {
        log.warn "mDash Holidays: could not mark past actions — ${e}"
    }
}

def holidayActionStillPending(a, span, long nowMs, boolean heldNow, String heldSpanId, String replayHeldId, boolean keepDeviceCatchUp = true) {
    long at = a.at as long
    boolean spanOpen = false
    try { spanOpen = (span?.end as long) > nowMs } catch (e) {}
    def spanId = a.spanId?.toString()
    boolean waitingOnHold = heldNow && spanOpen && heldSpanId && heldSpanId == spanId
    boolean releasingHold = replayHeldId && replayHeldId == spanId
    if (at >= nowMs - 20000L) return true
    if (a.kind == "modeEnter" && spanOpen) return true
    if (a.kind == "modeEnter" && (nowMs - at) <= (2L * 60 * 60 * 1000)) return true
    if (a.kind == "devices" && (waitingOnHold || releasingHold || (keepDeviceCatchUp && (nowMs - at) <= (2L * 60 * 60 * 1000)))) return true
    return false
}

def holidayPruneDone(long nowMs) {
    def rt = state.runtime instanceof Map ? state.runtime : [:]
    def done = rt.doneIds instanceof Map ? rt.doneIds : [:]
    def next = [:]
    boolean changed = !(rt.doneIds instanceof Map)
    done.each { id, ts ->
        long t = 0
        try { t = ts as long } catch (e) { t = 0 }
        if (nowMs - t < 4L * 24 * 60 * 60 * 1000) next[id.toString()] = ts
        else changed = true
    }
    if (!changed) return
    def copy = rt instanceof Map ? new LinkedHashMap(rt) : [:]
    copy.doneIds = next
    state.runtime = copy
}

def holidayRemember(String spanId, String note) {
    def rt = state.runtime instanceof Map ? new LinkedHashMap(state.runtime) : [:]
    def hist = rt.history instanceof List ? new ArrayList(rt.history) : []
    hist << [spanId: spanId?.toString() ?: "", note: note?.toString() ?: "", ts: now()]
    if (hist.size() > 10) hist = hist[-10..-1]
    rt.history = hist
    state.runtime = rt
}

def holidayMissedNote(String spanId) {
    def notes = []
    for (h in (state.runtime.history ?: [])) {
        if (h?.spanId?.toString() == spanId && h?.note?.toString()?.contains("skipped")) notes << "Missed while the hub was offline"
    }
    return notes ? notes[0] : ""
}

def holidayConflicts() {
    def mode = state.config?.settings?.holidayMode?.toString() ?: ""
    def out = []
    try {
        def parsed = parent.parseSchedulesMapResult()
        def map = parsed?.map instanceof Map ? parsed.map : [:]
        map.each { id, s ->
            if (!s || s.enabled == false) return
            def only = s.onlyInModes instanceof List ? s.onlyInModes : []
            boolean triggerMode = s?.trigger?.kind?.toString() == "mode" && s?.trigger?.mode?.toString() == mode
            boolean setsMode = s?.action?.target?.toString() == "hubMode" && s?.action?.mode?.toString() == mode
            boolean unrestricted = !only && s?.trigger?.kind?.toString() != "mode"
            boolean restricted = false
            for (m in only) if (m?.toString() == mode) restricted = true
            if (triggerMode || setsMode || unrestricted || restricted) {
                def devices = []
                if (s?.action?.states instanceof List) {
                    for (st in s.action.states) if (st?.id != null) devices << st.id.toString()
                }
                if (s?.action?.target?.toString() == "thermostats" && s?.action?.devices instanceof List) {
                    for (devId in s.action.devices) if (devId != null && !devices.contains(devId.toString())) devices << devId.toString()
                }
                out << [id: id.toString(), name: s?.name?.toString() ?: "Untitled schedule", devices: devices]
            }
        }
    } catch (e) {}
    return out
}
