// Runs the real app code against small Hubitat stubs, for bugs that left devices in the wrong state.
// Works on Groovy 2.4 (what Hubitat runs) and newer. The stub state is static on purpose: on 2.4,
// setting a property on a script writes to its binding, not to a field of the stub.
// Run from the repo root: groovy preview/verify-hub-regressions.groovy

import org.codehaus.groovy.control.CompilerConfiguration

class RegDevice {
    def id
    String displayName
    Map attrs = [:]
    List calls = []
    boolean hasCapability(String c) { c == "Switch" || attrs.containsKey(c[0].toLowerCase() + c.substring(1)) }
    boolean hasCommand(String c) { true }
    boolean hasAttribute(String a) { attrs.containsKey(a) }
    def currentState(String a) { attrs.containsKey(a) ? [name: a, value: attrs[a]] : null }
    def setColorTemperature(v) { calls << v }
    def on() { calls << "on"; attrs.switch = "on" }
    def off() { calls << "off"; attrs.switch = "off" }
}

class RegLocation {
    TimeZone timeZone = TimeZone.getTimeZone("America/New_York")
    def latitude = 40.71
    def longitude = -74.0
    String zipCode = "10001"
    String mode = "Home"
    List modes = ["Home", "Shabbat"]
    def setMode(String next) { mode = next }
}

class RegHub {
    static long clock = 0L
    static Map state = [:]
    static Map settings = [:]
    static List jobs = []
    static List feed = []
    static def body = null
    static Map rendered = null
    static RegLocation location = new RegLocation()
    static void reset() {
        state = [:]; settings = [:]; jobs = []; feed = []; body = null; rendered = null
        location = new RegLocation()
    }
}

abstract class RegScript extends Script {
    long now() { RegHub.clock }
    def getState() { RegHub.state }
    def getLocation() { RegHub.location }
    def getRequest() { [JSON: RegHub.body] }
    def getParams() { [:] }
    def getApp() { [id: 1] }
    def getLog() { def quiet = { Object... a -> }; [info: quiet, warn: quiet, error: quiet, debug: quiet] }
    def definition(Map m) {}
    def preferences(Closure c) {}
    def mappings(Closure c) {}
    def render(Map m) { RegHub.rendered = m }
    def schedule(Object... a) {}
    def runEvery5Minutes(Object... a) {}
    def runOnce(Object when, Object handler, Object opts = null) { RegHub.jobs << [at: when.time, handler: handler] }
    def runIn(Object... a) {}
    def runInMillis(Object... a) {}
    def unschedule(Object... a) { RegHub.jobs = [] }
    def subscribe(Object... a) {}
    def unsubscribe(Object... a) {}
    def getSunriseAndSunset(Map m) { [sunrise: null, sunset: null] }
    // Like HebCal: nothing dated before start= comes back.
    def httpGet(Map m, Closure c) {
        def start = (m.uri.toString() =~ /[?&]start=([0-9-]+)/)[0][1]
        c([status: 200, data: [items: RegHub.feed.findAll { it.date.substring(0, 10) >= start }]])
    }
    def propertyMissing(String name) { RegHub.settings[name] }
}

def tz = TimeZone.getTimeZone("America/New_York")
def ms = { String text -> def f = new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm"); f.timeZone = tz; f.parse(text).time }
def load = { String path ->
    RegHub.reset()
    def cc = new CompilerConfiguration()
    cc.scriptBaseClass = RegScript.name
    new GroovyShell(this.class.classLoader, new Binding(), cc).parse(new File(path))
}
// The dashboard app is large and slow to parse, so it is parsed once. Each case gets its own instance.
def mainClass = null
int failed = 0
def check = { boolean ok, String what -> println((ok ? "ok " : "FAIL ") + what); if (!ok) failed++ }
def MAIN = "app/ModernLightsDashboard.groovy.template"

// --- Shabbat: a weekly calendar reload on Shabbat morning must not lose the Shabbat in progress ---
def iso = { String text -> def f = new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssXXX"); f.timeZone = tz; f.format(new Date(ms(text))) }
def shabbatWeek = { String loadedAt, String refreshAt ->
    def app = load("app/mDashHolidays.groovy")
    def runs = []
    app.parent = [
        holidayRunAction: { states -> runs << states[0].on; [attempted: 1, succeeded: 1] },
        holidaySupportedKinds: { ["light"] }, holidaySetUserPaused: { p -> }, thermostatSettingError: { s -> null },
        parseSchedulesMapResult: { [ok: true, map: [:]] }
    ]
    RegHub.feed = [
        ["candles", "2027-01-01 16:21"], ["havdalah", "2027-01-02 17:25"],
        ["candles", "2027-01-08 16:28"], ["havdalah", "2027-01-09 17:32"]
    ].collect { [category: it[0], date: iso(it[1])] }
    def template = app.holidayEmptyTemplate()
    template.start.states = [[id: "5", kind: "light", on: true]]
    template.end.states = [[id: "5", kind: "light", on: false]]
    def settings = app.holidayDefaultSettings()
    settings.holidayMode = "Shabbat"
    settings.endMode = "Home"
    RegHub.state.config = [settings: settings, templates: [shabbat: template], occasions: app.holidayDefaultOccasions(), pausedOccasions: [], spanOverrides: [:]]
    RegHub.clock = ms(loadedAt)
    app.holidayRefresh()
    for (long t = ms(loadedAt); t <= ms("2027-01-03 12:00"); t += 60000L) {
        RegHub.clock = t
        def hm = new Date(t).format("HH:mm", tz)
        if (hm == "00:15") app.holidayMidnight()
        if (hm.endsWith(":05")) app.holidayWatch()
        if (refreshAt && t == ms(refreshAt)) app.holidayRefresh()
        if (RegHub.jobs.any { it.at <= t }) { RegHub.jobs = []; app.holidayFire() }
    }
    return [runs: runs, mode: RegHub.location.mode]
}
for (row in [["2026-12-26 20:00", null], ["2026-12-27 20:00", null], ["2026-12-27 20:00", "2027-01-02 10:00"]]) {
    def loaded = row[0] + (row[1] ? ", refreshed " + row[1] : "")
    def r = shabbatWeek(row[0], row[1])
    check(r.mode == "Home", "calendar loaded ${loaded}: the hub leaves Shabbat mode (${r.mode})")
    check(r.runs == [true, false], "calendar loaded ${loaded}: havdalah actions run (${r.runs})")
}

// --- Shabbat: the test span can be run again ---
def testApp = load("app/mDashHolidays.groovy")
def testRuns = []
testApp.parent = [
    holidayRunAction: { states -> testRuns << states[0].on; [attempted: 1, succeeded: 1] },
    holidaySupportedKinds: { ["light"] }, holidaySetUserPaused: { p -> }, thermostatSettingError: { s -> null },
    parseSchedulesMapResult: { [ok: true, map: [:]] }
]
def testTemplate = testApp.holidayEmptyTemplate()
testTemplate.start.states = [[id: "5", kind: "light", on: true]]
testTemplate.end.states = [[id: "5", kind: "light", on: false]]
RegHub.state.config = [settings: testApp.holidayDefaultSettings() + [holidayMode: "Shabbat", endMode: "Home"], templates: [shabbat: testTemplate], occasions: [:], pausedOccasions: [], spanOverrides: [:]]
for (at in ["2026-12-28 10:00", "2026-12-28 10:13"]) {
    RegHub.clock = ms(at)
    testApp.holidayStartTestSpan()
    def begun = RegHub.state.runtime.testSpan
    for (early in [0L, 1L, 5L, 12L]) {
        RegHub.clock = ms(at) + early * 60000L + 30000L
        testApp.holidayStartTestSpan()
        check(RegHub.state.runtime.testSpan == begun && testApp.holidayTestWaitText() != "", "a test started ${at} cannot be started again ${early} min 30 s later")
    }
    for (long t = ms(at); t < ms(at) + 13 * 60000L; t += 60000L) {
        RegHub.clock = t
        if (RegHub.jobs.any { it.at <= t }) { RegHub.jobs = []; testApp.holidayFire() }
    }
}
check(testRuns == [true, false, true, false] && RegHub.location.mode == "Home", "a second test span runs a minute after the first ends (${testRuns})")

// --- Scheduler: only a run missed while the schedule was waiting is caught up ---
def lamp = null
def main = null
def startMain = { String at ->
    if (mainClass == null) mainClass = load(MAIN).class
    RegHub.reset()
    main = mainClass.newInstance()
    main.binding = new Binding()
    lamp = new RegDevice(id: 5, displayName: "Lamp", attrs: [switch: "on"])
    RegHub.settings.lights = [lamp]
    RegHub.clock = ms(at)
}
def reply = { new groovy.json.JsonSlurper().parseText(RegHub.rendered.data.toString()) }
def save = { Map extra ->
    RegHub.body = [name: "Night", enabled: true, trigger: [kind: "daily", time: "08:00"], action: [target: "lights", states: [[id: 5, on: false]]]] + extra
    main.schedulesSave()
    return reply().id
}
def cleanupAt = { String at -> RegHub.clock = ms(at); main.cleanupSchedules() }

startMain("2026-12-24 08:03"); save([:]); cleanupAt("2026-12-24 08:05")
check(lamp.calls == [], "a schedule created after its time waits for the next day")

startMain("2026-12-24 07:00"); def id = save([enabled: false])
RegHub.clock = ms("2026-12-24 08:03"); RegHub.body = [id: id]; main.schedulesToggle(); cleanupAt("2026-12-24 08:05")
check(lamp.calls == [], "a schedule turned on after its time waits for the next day")

startMain("2026-12-24 07:00"); id = save([trigger: [kind: "daily", time: "20:00"]])
RegHub.clock = ms("2026-12-24 08:03"); save([id: id]); cleanupAt("2026-12-24 08:05")
check(lamp.calls == [], "a schedule moved to a time that just passed waits for the next day")

startMain("2026-12-24 07:00"); save([:]); cleanupAt("2026-12-24 08:05")
check(lamp.calls == ["off"], "a run the hub missed is still caught up")

startMain("2026-12-24 07:00"); id = save([:])
RegHub.clock = ms("2026-12-24 08:01"); save([id: id, name: "Renamed"]); cleanupAt("2026-12-24 08:05")
check(lamp.calls == ["off"], "renaming a schedule does not drop a missed run")

startMain("2026-12-24 07:00"); id = save([:])
def stored = main.parseSchedulesMap(); stored[id].remove("activeFrom"); main.saveSchedulesMap(stored); cleanupAt("2026-12-24 08:05")
check(lamp.calls == ["off"], "a schedule saved by an older version is still caught up")

startMain("2026-12-24 07:00"); id = save([enabled: false, trigger: [kind: "once", at: "2026-12-24T08:00"]])
RegHub.clock = ms("2026-12-24 08:03"); RegHub.body = [id: id]; main.schedulesToggle()
check(RegHub.rendered.status == 422 && RegHub.jobs.isEmpty(), "a one-time schedule cannot be turned on after its time")

startMain("2026-12-24 07:00")
def rule = { [schedule: [importKey: "sar-1-lights", name: "Rule", enabled: true, trigger: [kind: "daily", time: "20:00"], action: [target: "lights", states: [[id: 5, on: true]]]]] }
main.schedImportApplyOk([rule()])
RegHub.clock += 60000L
save([id: main.parseSchedulesMap().keySet()[0], name: "Edited"])
RegHub.clock += 60000L
main.schedImportApplyOk([rule()])
check(main.parseSchedulesMap().size() == 1, "importing an edited rule again replaces it")

// --- Scheduler: skip the next run once, also from mDash Tablet ---
def skipping = { Map b -> RegHub.body = b; main.schedulesSkip(); reply() }
def row = { String rowId -> main.parseSchedulesMap()[rowId] }
startMain("2026-12-24 07:00"); id = save([:])
def skipped = skipping([id: id, skip: true])
check(skipped.ok && skipped.schedules[0].skipAt == row(id).nextFire && main.schedulesJsonFragment().contains('"skipAt":' + row(id).nextFire), "the next run can be skipped, and both lists say so")
save([id: id, name: "Renamed"])
check(row(id).skipAt == row(id).nextFire, "a new name keeps the skip")
RegHub.clock = ms("2026-12-24 08:00"); main.scheduledJobHandler([id: id]); cleanupAt("2026-12-24 08:05")
check(lamp.calls == [] && row(id).lastResult.skipped == "once" && row(id).skipAt == null && row(id).nextFire == ms("2026-12-25 08:00"), "it does nothing once, is not caught up, and the next one is planned")
RegHub.clock = ms("2026-12-25 08:00"); main.scheduledJobHandler([id: id])
check(lamp.calls == ["off"], "the next day it runs again")
skipping([id: id, skip: true]); skipping([id: id, skip: false])
check(row(id).skipAt == null, "a skip can be taken back")
skipping([id: id, skip: true]); save([id: id, trigger: [kind: "daily", time: "09:00"]])
check(row(id).skipAt == null, "a new time ends the skip")
skipping([id: id, skip: true]); RegHub.body = [id: id]; main.schedulesToggle()
check(row(id).skipAt == null && !skipping([id: id, skip: true]).ok && RegHub.rendered.status == 422, "a schedule that is off has nothing to skip")
RegHub.settings.dashboardPasswordEnabled = true; RegHub.settings.dashboardPassword = "secret"
skipping([id: id, skip: true])
check(RegHub.rendered.status == 401, "skipping asks for the dashboard password")

// --- Dashboard password ---
startMain("2026-12-24 08:00")
RegHub.settings.dashboardPasswordEnabled = true
RegHub.settings.dashboardPassword = "right"
def unlock = { String pw -> RegHub.body = [password: pw]; main.authUnlock(); RegHub.rendered.status }
check(unlock("right") == 200 && reply().session ==~ /ds-[0-9a-f]{8}-[0-9a-f-]{27}/, "a session cannot be guessed from the time")
def session = reply().session
check(main.validateAndRenewDashboardSession(session) != null, "a new session works")
main.saveDashSessionsMap([("ds-1766570000123-1".toString()): RegHub.clock + 100000L, (session): RegHub.clock + 100000L])
check(main.validateAndRenewDashboardSession("ds-1766570000123-1") == null, "a session from an older version asks for the password again")
check(main.validateAndRenewDashboardSession(session) != null, "dropping old sessions keeps the new ones")
check((1..5).collect { unlock("wrong") } == [403] * 5, "five wrong passwords are answered")
check(unlock("right") == 429, "the next try has to wait")
check(main.validateAndRenewDashboardSession(session) != null, "a device that is already unlocked is not affected")
RegHub.clock += 31000L
check(unlock("wrong") == 403 && unlock("wrong") == 429, "another wrong password waits again")
RegHub.clock += 31000L
check(unlock("right") == 200 && unlock("wrong") == 403 && unlock("right") == 200, "the right password clears the count")

// --- Files: a failed read must not be cached ---
startMain("2026-12-24 08:00")
def cached = ["renderCss", "renderCssPost", "renderJs", "renderJsCore", "renderJsPost", "renderJsPost2", "renderJsPost3"].findAll { main."$it"(); !RegHub.rendered.headers["Cache-Control"].contains("no-store") }
check(cached == [], "a missing dashboard file is not cached (${cached})")

// --- Lights: a second command must not strand the first ---
def roomLights = { ids -> ids.collect { new RegDevice(id: it, displayName: "L" + it, attrs: [switch: "on"]) } }
def finish = { 20.times { main.lightCommandNextStep() } }
def bulk = { devices, cmd -> main.enqueueLightCommandJob("bulk", main.buildBulkSteps(cmd, devices), [cmd: cmd], devices.collect { it.id }) }
startMain("2026-12-24 08:00")
def a = roomLights(1..4), b = roomLights(11..12)
RegHub.settings.lights = a + b
bulk(a, "off"); bulk(b, "off"); finish()
check((a + b).every { it.attrs.switch == "off" }, "turning off a second room finishes the first room too")

startMain("2026-12-24 08:00")
a = roomLights(1..4)
RegHub.settings.lights = a
RegHub.settings.lightControlOnOffOptimization = true
bulk(a, "off"); bulk(a, "on"); finish()
check(a.every { it.attrs.switch == "on" }, "the newest command wins for the same lights")

startMain("2026-12-24 08:00")
def warm = new RegDevice(id: 21, displayName: "Warm", attrs: [switch: "off", colorTemperature: "2200"])
RegHub.settings.lights = [warm]
def saved = main.captureLightState(warm) + [s: 1]
main.enqueueLightCommandJob("restore", main.buildRestoreSteps(["21": saved], [21]), [:], [21])
check(warm.calls.contains(2200), "restoring a snapshot keeps the bulb's own color temperature (${warm.calls})")
main.runLightCmd(warm, "setCT", 2200)
check(warm.calls[-1] == 2500, "the slider range still applies to a tap")

// --- Synagogue: an event inside a longer one must not turn the room off ---
def syn = load("app/mDashSynagogue.groovy")
RegHub.clock = ms("2026-12-23 08:00")
def offCues = { List bookings ->
    def config = syn.synagogueDefaultConfig()
    config.spaces = [[id: "s", name: "Main", stayOnGapMin: 45,
        controls: [[id: "c", name: "Lights", kind: "light", devices: [[id: "5", name: "Lights"]]]],
        cues: [[id: "on", controlId: "c", action: "on", anchor: "start", offsetMin: 0], [id: "off", controlId: "c", action: "off", anchor: "end", offsetMin: 0]]]]
    config.bookings = bookings.collect { [id: it[0], name: it[0], date: "2026-12-24", start: it[1], minutes: it[2], spaceId: "s", runCues: it[3] != false] }
    def built = syn.synagogueExpand(config, [tz: tz, now: RegHub.clock, zmanim: [:], flags: [:], sun: [:], events: [], horizon: 3])
    return built.actions.findAll { it.cueId == "off" && !it.suppressed }.collect { new Date(it.at as long).format("HH:mm", tz) }
}
check(offCues([["Long", "09:00", 180], ["Short", "10:00", 30]]) == ["12:00"], "lights stay on until the longer service ends")
check(offCues([["Long", "09:00", 180], ["Short", "09:00", 30]]) == ["12:00"], "the same when both start together")
check(offCues([["Long", "09:00", 180], ["Short", "10:00", 30], ["Next", "12:15", 45]]) == ["13:00"], "back-to-back still holds after a short event inside")
check(offCues([["First", "09:00", 60], ["Second", "10:15", 60]]) == ["11:15"], "back-to-back services keep the room on")
check(offCues([["Long", "09:00", 180], ["Short", "10:00", 30], ["Quiet", "12:15", 45, false]]) == ["12:00"], "a next event that runs no cues does not hold the lights on, with a short event inside")
check(offCues([["Short", "08:45", 30], ["Long", "09:00", 180], ["Quiet", "12:15", 45, false]]) == ["12:00"], "an off cue that is itself held back does not hold an earlier one")
check(offCues([["First", "09:00", 60], ["Quiet", "10:15", 60, false]]) == ["10:00"], "a next event that runs no cues does not hold the lights on")
check(offCues([["A", "09:00", 60], ["B", "09:30", 60], ["C", "10:15", 60], ["Inside", "10:20", 10]]) == ["11:15"], "a chain of events turns the room off once, at the end")
check(offCues([["Long", "09:00", 180, false], ["Short", "10:00", 30]]) == ["10:30"], "a longer event that runs no cues does not leave the lights on")

// Each event has its own off cue here: [name, start, minutes, off offset in minutes].
def ownOffs = { List events, String controlId = "c", List extra = [] ->
    def config = syn.synagogueDefaultConfig()
    config.spaces = [[id: "s", name: "Main", stayOnGapMin: 45,
        controls: [[id: "c", name: "Lights", kind: "light", devices: [[id: "5", name: "Lights"]]]],
        cues: events.collect { [id: "off", controlId: "c", action: "off", anchor: "end", offsetMin: it[3], appliesTo: [it[0]]] }]]
    config.bookings = events.collect { [id: it[0], name: it[0], date: "2026-12-24", start: it[1], minutes: it[2], spaceId: "s"] }
    def built = syn.synagogueExpand(config, [tz: tz, now: RegHub.clock, zmanim: [:], flags: [:], sun: [:], events: [], horizon: 3])
    return built.actions.findAll { it.cueId == "off" && !it.suppressed }.collect { it.occName + " " + new Date(it.at as long).format("HH:mm", tz) }
}
check(ownOffs([["A", "09:00", 60, 0], ["B", "10:30", 60, 0]]) == ["B 11:30"], "each event can have its own off cue")
check(ownOffs([["A", "09:00", 60, 30], ["B", "10:20", 25, -20], ["C", "10:50", 60, 0]]) == ["C 11:50"], "a held off cue still holds the ones before it")
check(ownOffs([["A", "09:00", 60, 60], ["C", "10:50", 60, 0]]) == ["C 11:50"], "a late off cue does not land in the next event")
check(ownOffs([["A", "09:00", 60, 30], ["B", "10:05", 20, -15]]) == ["B 10:10", "A 10:30"], "an off cue that comes after every other one still runs")

def heatRun = { String secondStart, int warmAt, int coolAt = 0 ->
    def config = syn.synagogueDefaultConfig()
    config.spaces = [[id: "s", name: "Main", stayOnGapMin: 45,
        controls: [
            [id: "h", name: "Heat", kind: "thermostat", devices: [[id: "7", name: "Heat"]], comfort: ["7": [mode: "heat", heat: 70]], setback: ["7": [mode: "heat", heat: 60]]],
            [id: "c", name: "Lights", kind: "light", devices: [[id: "5", name: "Lights"]]]],
        cues: [[id: "warm", controlId: "h", action: "comfort", anchor: "start", offsetMin: warmAt], [id: "cool", controlId: "h", action: "setback", anchor: "end", offsetMin: coolAt],
            [id: "on", controlId: "c", action: "on", anchor: "start", offsetMin: -2], [id: "off", controlId: "c", action: "off", anchor: "end", offsetMin: 0]]]]
    config.bookings = [["A", "09:00", 60], ["B", secondStart, 60]].collect { [id: it[0], name: it[0], date: "2026-12-24", start: it[1], minutes: it[2], spaceId: "s"] }
    def built = syn.synagogueExpand(config, [tz: tz, now: RegHub.clock, zmanim: [:], flags: [:], sun: [:], events: [], horizon: 3])
    def at = { String cueId -> built.actions.findAll { it.cueId == cueId && !it.suppressed }.collect { new Date(it.at as long).format("HH:mm", tz) } }
    return [cool: at("cool"), off: at("off"), stayOn: built.occurrences.find { it.name == "A" }.stayOn]
}
check(heatRun("10:50", -60) == [cool: ["11:50"], off: ["10:00", "11:50"], stayOn: false], "heat that already started for the next event is not turned down, and the lights still go off")
check(heatRun("11:30", -60) == [cool: ["10:00", "12:30"], off: ["10:00", "12:30"], stayOn: false], "heat goes down between events that are far apart")
check(heatRun("10:30", -60) == [cool: ["11:30"], off: ["11:30"], stayOn: true], "back-to-back events hold heat and lights")

check(heatRun("10:50", -10, 60) == [cool: ["12:50"], off: ["10:00", "11:50"], stayOn: false], "a held setback does not say the lights stay on")
def lateOff = [[id: "o|off|end", at: ms("2026-12-24 11:00"), occId: "o", occEnd: ms("2026-12-24 10:00"), anchor: "end", unlock: false, suppressed: false]]
check(syn.synagogueDue(lateOff, ms("2026-12-24 10:59"), [:]) == [], "an off cue an hour after the end waits for its time")
check(syn.synagogueDue(lateOff, ms("2026-12-24 11:00") + 1000L, [:]).size() == 1, "an off cue an hour after the end runs even when the event has no start cue")
check(syn.synagogueDue(lateOff, ms("2026-12-24 11:31"), [:]) == [], "it is still dropped when the hub is more than 30 minutes late")

// --- Menu order ---
startMain("2026-12-24 08:00")
main.saveNavOrderFromList(["fans", "lights", "nonsense"])
check(RegHub.state.navOrder == "fans,lights", "Fans keeps its place in a saved menu order (${RegHub.state.navOrder})")

if (failed) { println "${failed} hub regression check(s) failed"; System.exit(1) }
println "hub regressions ok"
