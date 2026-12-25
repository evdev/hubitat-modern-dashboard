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
    boolean hasCapability(String c) { c == "Switch" }
    boolean hasCommand(String c) { true }
    boolean hasAttribute(String a) { attrs.containsKey(a) }
    def currentState(String a) { attrs.containsKey(a) ? [name: a, value: attrs[a]] : null }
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

// --- Scheduler: only a run missed while the schedule was waiting is caught up ---
def lamp = null
def main = null
def startMain = { String at ->
    main = load(MAIN)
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
check(offCues([["Long", "09:00", 180, false], ["Short", "10:00", 30]]) == ["10:30"], "a longer event that runs no cues does not leave the lights on")

if (failed) { println "${failed} hub regression check(s) failed"; System.exit(1) }
println "hub regressions ok"
