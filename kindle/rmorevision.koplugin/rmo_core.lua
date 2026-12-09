-- Pure Lua (5.1 / LuaJIT safe, no KOReader calls): the same spacing and queue rules as the RMO Revision app (app.js).
local Core = {}

Core.INT = { 1, 3, 7, 14, 28 }   -- days; same as INT in app.js

local function parse(s)
    local y, m, d = tostring(s):match("^(%d+)-(%d+)-(%d+)")
    return os.time({ year = tonumber(y), month = tonumber(m), day = tonumber(d), hour = 12 })
end

function Core.today() return os.date("%Y-%m-%d") end
function Core.diff(a, b) return math.floor((parse(a) - parse(b)) / 86400 + 0.5) end
function Core.addDays(s, n) return os.date("%Y-%m-%d", parse(s) + n * 86400) end

-- Newest-wins merge of rating sources (app state, Kindle ratings already on the server, ratings waiting on this Kindle).
-- Ratings older than resetAt were wiped by "Reset" in the app and are ignored.
function Core.mergeItems(resetAt, ...)
    local out = {}
    for _, src in ipairs({ ... }) do
        for id, it in pairs(src or {}) do
            local t = tonumber(it.t) or 0
            if t >= (resetAt or 0) and (not out[id] or (tonumber(out[id].t) or 0) < t) then out[id] = it end
        end
    end
    return out
end

-- Anki's SM-2 with Anki's default settings: the same rules as srNext() in app.js (see the comment there). Keep them the same.
-- One learning step of 10 min (Again 10 min, Hard 15 min, Good 1 day, Easy 4 days); ease per mille from 2500 (Again -200, Hard -150, Easy +150, min 1300);
-- a lapse relearns for 10 min and comes back at 1 day; review intervals get a fuzz made from the card id and the day.
Core.SR = { learn = { 10 }, relearn = { 10 }, grad = 1, easyGrad = 4, f = 2500, minF = 1300, max = 36500, ahead = 20, mature = 21 }
local SR = Core.SR

function Core.normHow(h)
    if h == "shaky" then return "again" elseif h == "got" then return "good" end
    return h
end

-- Ratings from the old 1-3-7-14-28 ladder carry over: the gap becomes the interval, at 250% ease.
function Core.srOf(s)
    if not s then return nil end
    if s.q then return s end
    local n = math.min(math.max(tonumber(s.step) or 0, 0), #Core.INT - 1)
    return { q = "r", ivl = Core.INT[n + 1], f = SR.f, ls = 0, lapses = 0, due = s.due, last = s.last, r = Core.normHow(s.r), t = s.t }
end
local srOf = Core.srOf
local function learning(s) return s ~= nil and (s.q == "l" or s.q == "rl") end
Core.learning = learning

local function hash(x)
    local h = 5381
    for i = 1, #x do h = (h * 33 + x:byte(i)) % 4294967296 end
    return h
end
-- Mixes a 32-bit number so near-identical inputs give unrelated outputs (same as srMix in app.js; exact integer maths)
local function mul32(a, b) return ((math.floor(a / 65536) * b % 65536) * 65536 + (a % 65536) * b) % 4294967296 end
local bit = require("bit")  -- LuaJIT (KOReader)
local function u32(x) return x % 4294967296 end
function Core.mix(x)  -- MurmurHash3 finaliser, same as srMix in app.js
    x = u32(bit.bxor(x, bit.rshift(x, 16))); x = mul32(x, 0x85ebca6b)
    x = u32(bit.bxor(x, bit.rshift(x, 13))); x = mul32(x, 0xc2b2ae35)
    return u32(bit.bxor(x, bit.rshift(x, 16)))
end
Core.hash = hash
-- daily shuffle key for due reviews (same as srKey in app.js)
function Core.key(day, id) return Core.mix(u32(bit.bxor(hash(id), Core.mix(hash(day))))) end

function Core.fuzz(id, day, ivl)
    if ivl < 2 then return ivl end
    local lo, hi = 2, 3
    if ivl > 2 then
        local d
        if ivl < 7 then d = math.max(1, math.floor(ivl * 0.25))
        elseif ivl < 30 then d = math.max(2, math.floor(ivl * 0.15))
        else d = math.max(4, math.floor(ivl * 0.05)) end
        lo, hi = ivl - d, ivl + d
    end
    return lo + math.floor(hash(id .. "|" .. day) / 4294967296 * (hi - lo + 1))
end

local function isoAt(ms) return os.date("%Y-%m-%d", math.floor(ms / 1000)) end

-- Next state of a card for one answer. nowMs in ms, day "YYYY-MM-DD". nofuzz: plain number for the button labels.
function Core.next(prev, how, id, nowMs, day, nofuzz)
    local s = srOf(prev)
    local function lrn(q, i, mins, ivl, f, lapses)
        local at = nowMs + math.floor(mins * 60000 + 0.5)
        return { q = q, ls = i, at = at, due = isoAt(at), ivl = ivl, f = f, lapses = lapses }
    end
    local function rev(ivl, f, lapses, min)
        ivl = math.max(1, ivl)
        if not nofuzz then ivl = Core.fuzz(id, day, ivl) end
        ivl = math.min(SR.max, math.max(ivl, min or 1))
        return { q = "r", ls = 0, ivl = ivl, f = f, lapses = lapses, due = Core.addDays(day, ivl) }
    end
    local function hardMins(steps, i)
        if i > 0 then return steps[i + 1] end
        if #steps > 1 then return (steps[1] + steps[2]) / 2 end
        return math.min(steps[1] * 1.5, steps[1] + 1440)
    end
    if not s or s.q == "l" then
        local st = SR.learn
        local ls = s and math.min(tonumber(s.ls) or 0, #st - 1) or 0
        if how == "again" then return lrn("l", 0, st[1], 0, SR.f, 0) end
        if how == "hard" then return lrn("l", ls, hardMins(st, ls), 0, SR.f, 0) end
        if how == "good" and ls + 1 < #st then return lrn("l", ls + 1, st[ls + 2], 0, SR.f, 0) end
        return rev(how == "easy" and SR.easyGrad or SR.grad, SR.f, 0)
    end
    local f = tonumber(s.f) or SR.f
    local ivl = math.max(1, tonumber(s.ivl) or 1)
    local lapses = tonumber(s.lapses) or 0
    if s.q == "rl" then
        local st = SR.relearn
        local ls = math.min(tonumber(s.ls) or 0, #st - 1)
        if how == "again" then return lrn("rl", 0, st[1], ivl, f, lapses) end
        if how == "hard" then return lrn("rl", ls, hardMins(st, ls), ivl, f, lapses) end
        if how == "good" and ls + 1 < #st then return lrn("rl", ls + 1, st[ls + 2], ivl, f, lapses) end
        return rev(how == "easy" and ivl + 1 or ivl, f, lapses)
    end
    local late = math.max(0, Core.diff(day, s.due))
    if how == "again" then return lrn("rl", 0, SR.relearn[1], 1, math.max(SR.minF, f - 200), lapses + 1) end
    local hard = math.max(ivl + 1, math.floor(ivl * 1.2))
    if how == "hard" then return rev(hard, math.max(SR.minF, f - 150), lapses, ivl + 1) end
    local good = math.max(hard + 1, math.floor((ivl + math.floor(late / 2)) * f / 1000))
    if how == "good" then return rev(good, f, lapses, ivl + 1) end
    return rev(math.max(good + 1, math.floor((ivl + late) * f * 13 / 10000)), f + 150, lapses, ivl + 1)
end

-- "10 min", "1 day", "12 days", "2.1 mo", "1.3 yr" (same as srSpan in app.js)
local function r1(x) return math.floor(x + 0.5) end
function Core.span(n, nowMs)
    if n.at and learning(n) then
        local m = math.max(0, (n.at - nowMs) / 60000)
        if m < 1 then return "<1 min" elseif m < 60 then return r1(m) .. " min" end
        return r1(m / 60) .. " h"
    end
    local d = n.ivl
    local function one(x) local v = r1(x) / 10; if v == math.floor(v) then return tostring(math.floor(v)) end return tostring(v) end
    if d < 30 then return d == 1 and "1 day" or (d .. " days") end
    if d < 365 then return one(d / 3) .. " mo" end
    return one(d / 36.5) .. " yr"
end

-- 'new' (never rated), 'due' (due now) or 'ok' (not due yet); second value true for a card in learning
function Core.state(items, id, today, nowMs)
    local s = srOf(items[id])
    if not s then return "new" end
    if learning(s) and s.at then return (tonumber(s.at) <= (nowMs or os.time() * 1000)) and "due" or "ok", true end
    return Core.diff(today, s.due) >= 0 and "due" or "ok", false
end

-- topics: array of {id, name, cards = {{id,g,p,t,k}, ...}} in app order
-- studied: { [topicId] = "YYYY-MM-DD" } topics you have started in the app (new cards only come from these)
-- skipRev: { [cardId] = { on = bool } }
-- Order as in Anki: cards in learning due now (oldest first), due reviews, new cards. When nothing else is left, learning cards
-- due within 20 minutes come early. wait = cards in learning still to come back today.
function Core.queue(topics, studied, skipRev, items, today, nowMs)
    nowMs = nowMs or os.time() * 1000
    local lrn, due, fresh, wait = {}, {}, {}, {}
    local day0 = (parse(today) - 43200) * 1000  -- local midnight (parse gives noon)
    for _, t in ipairs(topics) do
        local started = type(studied[t.id]) == "string"
        for _, c in ipairs(t.cards) do
            local sk = skipRev[c.id]
            if not (sk and sk.on) then
                local st, isL = Core.state(items, c.id, today, nowMs)
                local e = { card = c, tid = t.id, topic = t.name }
                if isL then e.at = tonumber(srOf(items[c.id]).at) end
                -- cards left in their minute steps from an earlier day mix in with the reviews (Anki's default), as in app.js
                if st == "due" then if isL and e.at >= day0 then lrn[#lrn + 1] = e else e.due = srOf(items[c.id]).due; e.mix = Core.key(today, c.id); due[#due + 1] = e end
                elseif st == "new" then if started then fresh[#fresh + 1] = e end
                elseif isL then wait[#wait + 1] = e end
            end
        end
    end
    local function byAt(a, b) return a.at < b.at end
    table.sort(lrn, byAt); table.sort(wait, byAt)
    -- due reviews as Anki does by default: oldest due date first, then a shuffle that changes each day but holds all day (same as app.js)
    table.sort(due, function (a, b)
        if a.due ~= b.due then return a.due < b.due end
        if a.mix ~= b.mix then return a.mix < b.mix end
        return a.card.id < b.card.id
    end)
    local d = {}
    for _, e in ipairs(lrn) do d[#d + 1] = e end
    for _, e in ipairs(due) do d[#d + 1] = e end
    if #d == 0 and #fresh == 0 then
        local rest = {}
        for _, e in ipairs(wait) do if e.at <= nowMs + SR.ahead * 60000 then d[#d + 1] = e else rest[#rest + 1] = e end end
        wait = rest
    end
    local all = {}
    for _, e in ipairs(d) do all[#all + 1] = e end
    for _, e in ipairs(fresh) do all[#all + 1] = e end
    return { due = d, fresh = fresh, all = all, wait = wait }
end

-- Same as rate() in app.js. Returns the new item, or nil when Good/Easy is refused (review card not due yet).
function Core.rate(items, id, how, today, nowMs)
    how = Core.normHow(how)
    if how ~= "again" and how ~= "hard" and how ~= "good" and how ~= "easy" then return nil end
    local st, isL = Core.state(items, id, today, nowMs)
    if (how == "good" or how == "easy") and st == "ok" and not isL then return nil end
    local n = Core.next(items[id], how, id, nowMs, today)
    n.last = today; n.r = how; n.t = nowMs
    return n
end

-- Button label for each answer: when the card comes back
function Core.label(items, id, how, today, nowMs)
    return Core.span(Core.next(items[id], how, id, nowMs, today, true), nowMs)
end

-- new, weak (last answer was Again), learning (in the minute steps), young (interval under 21 days), mature (21 days or more)
Core.LEVELS = { "all", "weak", "learning", "young", "mature", "new" }
Core.LEVEL_NAME = { all = "All", weak = "Weak", learning = "Learning", young = "Young", mature = "Mature", new = "New" }
function Core.level(items, id)
    local s = srOf(items[id])
    if not s then return "new" end
    if Core.normHow(s.r) == "again" then return "weak" end
    if learning(s) then return "learning" end
    return (tonumber(s.ivl) or 0) >= SR.mature and "mature" or "young"
end

-- Keep only the cards at one level ("all" keeps everything)
function Core.filter(q, items, level)
    if not level or level == "all" then return q end
    local function keep(list) local o = {} for _, e in ipairs(list) do if Core.level(items, e.card.id) == level then o[#o + 1] = e end end return o end
    local due, fresh = keep(q.due), keep(q.fresh)
    local all = {}
    for _, e in ipairs(due) do all[#all + 1] = e end
    for _, e in ipairs(fresh) do all[#all + 1] = e end
    return { due = due, fresh = fresh, all = all, wait = q.wait or {} }
end

local function esc(x) return (tostring(x):gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;")) end
Core.esc = esc

-- A card front is "Title" or "Title\n\226\128\162 ask\n\226\128\162 ask": title line, then the parts the answer covers
function Core.questionHtml(t, cls)
    local parts = {}
    for line in (tostring(t) .. "\n"):gmatch("(.-)\n") do if line ~= "" then parts[#parts + 1] = line end end
    local out = { '<p class="' .. cls .. '">' .. esc(parts[1] or "") .. "</p>" }
    for i = 2, #parts do out[#out + 1] = '<p class="qa ' .. (cls:match("old") and "old" or "") .. '">' .. esc(parts[i]) .. "</p>" end
    return table.concat(out, "\n")
end

-- Parts of this card the learner keeps missing (from the server, shared with the app and LearnHarness): a box on the
-- question screen naming each part without its answer. Missed twice or more: thicker box and a bold "Missed N\195\151".
function Core.missHtml(list)
    if type(list) ~= "table" or #list == 0 then return "" end
    local hot = (tonumber(list[1].n) or 0) >= 2
    local out = { '<div class="miss' .. (hot and " hot" or "") .. '"><p class="mh">' .. (hot and "You keep missing this" or "You missed this last time") .. "</p>" }
    for _, m in ipairs(list) do
        local n = tonumber(m.n) or 1
        out[#out + 1] = '<p class="mi">\226\128\162 ' .. (n >= 2 and ("<b>Missed " .. n .. "\195\151</b> ") or "") .. esc(m.c or "") .. "</p>"
    end
    out[#out + 1] = "</div>"
    return table.concat(out, "\n")
end
function Core.missText(list)
    if type(list) ~= "table" or #list == 0 then return "" end
    local out = {}
    for _, m in ipairs(list) do local n = tonumber(m.n) or 1; out[#out + 1] = (n >= 2 and ("Missed " .. n .. "\195\151: ") or "Missed: ") .. tostring(m.c or "") end
    return "\n\n" .. table.concat(out, "\n")
end

-- HTML for the card screen: "Label: text" gets a bold label, arrows and (notes) are indented
function Core.answerHtml(k)
    local out = {}
    for line in (tostring(k) .. "\n"):gmatch("(.-)\n") do
        if line ~= "" then
            if line:match("^%s*\226\134\146") then out[#out + 1] = '<p class="arrow">' .. esc(line:gsub("^%s+", "")) .. "</p>"
            elseif line:match("^%s*%(") then out[#out + 1] = '<p class="note">' .. esc(line:gsub("^%s+", "")) .. "</p>"
            else
                local label, rest = line:match("^([^:]+):%s+(.+)$")
                if label and #label <= 40 then out[#out + 1] = '<p class="ln">\226\128\162 <b>' .. esc(label) .. ":</b> " .. esc(rest) .. "</p>"
                else out[#out + 1] = '<p class="ln">\226\128\162 ' .. esc(line) .. "</p>" end
            end
        end
    end
    return table.concat(out, "\n")
end

-- 2-line text for the answer: bullets for plain lines, arrows and notes left as they are
function Core.answerText(k)
    local out = {}
    for line in (tostring(k) .. "\n"):gmatch("(.-)\n") do
        if line ~= "" then
            if line:match("^%s*\226\134\146") or line:match("^%s*%(") then out[#out + 1] = "   " .. line
            else out[#out + 1] = "\226\128\162 " .. line end
        end
    end
    return table.concat(out, "\n")
end

return Core
