import { useTimetable } from "../../hooks/useStudentData";
import Skeleton from "../../components/ui/Skeleton";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIMES = [
  "8:00 AM",
  "10:00 AM",
  "12:00 PM",
  "2:00 PM",
  "4:00 PM",
  "6:00 PM",
];

// Assign a consistent colour to each unit code
const UNIT_COLORS = [
  "bg-blue-100 text-blue-800 border-blue-200",
  "bg-yellow-100 text-yellow-800 border-yellow-200",
  "bg-green-100 text-green-800 border-green-200",
  "bg-purple-100 text-purple-800 border-purple-200",
  "bg-pink-100 text-pink-800 border-pink-200",
  "bg-orange-100 text-orange-800 border-orange-200",
];

function getUnitColor(unitCode, colorMap) {
  if (!colorMap[unitCode]) {
    const idx = Object.keys(colorMap).length % UNIT_COLORS.length;
    colorMap[unitCode] = UNIT_COLORS[idx];
  }
  return colorMap[unitCode];
}

function isToday(day) {
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  return days[new Date().getDay()] === day;
}

export default function TimetablePage() {
  const { data: timetable, isLoading } = useTimetable();

  // Build a lookup: { "Monday": { "8:00 AM": classObj } }
  const colorMap = {};
  const grid = {};

  if (timetable) {
    timetable.forEach((cls) => {
      if (!grid[cls.day]) grid[cls.day] = {};
      grid[cls.day][cls.time] = cls;
      getUnitColor(cls.unitCode, colorMap); // pre-assign colours
    });
  }

  // Today's classes sorted by time
  const todayName = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][new Date().getDay()];
  const todayClasses = (timetable ?? [])
    .filter((c) => c.day === todayName)
    .sort((a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time));

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Timetable</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Semester 2 · 2024/25 ·{" "}
            {new Date().toLocaleDateString("en-KE", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
        </div>
        <button
          onClick={() => alert("Google Calendar sync wired in Step 8.")}
          className="flex items-center gap-2 text-sm font-medium text-usiu-navy border border-usiu-navy rounded-xl px-4 py-2 hover:bg-blue-50 transition">
          <span>📅</span> Sync to Calendar
        </button>
      </div>

      {/* Today's classes strip */}
      {!isLoading && todayClasses.length > 0 && (
        <div className="bg-usiu-navy rounded-2xl p-4 mb-5">
          <p className="text-xs font-semibold text-white/60 uppercase tracking-wide mb-3">
            Today — {todayName}
          </p>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {todayClasses.map((cls) => (
              <div
                key={cls.id}
                className="flex-shrink-0 bg-white/10 border border-white/20 rounded-xl px-4 py-3 min-w-[160px]">
                <p className="text-white text-xs font-semibold">
                  {cls.unitCode}
                </p>
                <p className="text-white/70 text-xs mt-0.5 truncate">
                  {cls.unitName}
                </p>
                <p className="text-white/50 text-xs mt-2">{cls.time}</p>
                <p className="text-white/50 text-xs">{cls.venue ?? "TBA"}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly grid — desktop */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-5 hidden lg:block">
        <div className="grid grid-cols-6 border-b border-gray-100">
          <div className="px-3 py-3 text-xs text-gray-400 font-medium" />
          {DAYS.map((day) => (
            <div
              key={day}
              className={`px-3 py-3 text-xs font-semibold text-center border-l border-gray-100 ${
                isToday(day) ? "bg-blue-50 text-usiu-navy" : "text-gray-600"
              }`}>
              {isToday(day) && (
                <span className="block w-1.5 h-1.5 bg-usiu-navy rounded-full mx-auto mb-1" />
              )}
              {day.slice(0, 3)}
            </div>
          ))}
        </div>

        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          TIMES.map((time) => (
            <div
              key={time}
              className="grid grid-cols-6 border-b border-gray-50 last:border-0">
              <div className="px-3 py-3 text-xs text-gray-400 flex items-center">
                {time}
              </div>
              {DAYS.map((day) => {
                const cls = grid[day]?.[time];
                return (
                  <div
                    key={day}
                    className={`border-l border-gray-50 px-2 py-2 min-h-[60px] flex items-center ${
                      isToday(day) ? "bg-blue-50/40" : ""
                    }`}>
                    {cls && (
                      <div
                        className={`w-full rounded-lg border px-2 py-2 text-xs ${getUnitColor(
                          cls.unitCode,
                          colorMap,
                        )}`}>
                        <p className="font-semibold truncate">{cls.unitCode}</p>
                        <p className="truncate opacity-70 mt-0.5">
                          {cls.venue ?? "TBA"}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {/* Mobile list view */}
      <div className="lg:hidden space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : (
          DAYS.map((day) => {
            const dayClasses = (timetable ?? [])
              .filter((c) => c.day === day)
              .sort((a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time));

            if (dayClasses.length === 0) return null;

            return (
              <div
                key={day}
                className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                <div
                  className={`px-4 py-2.5 border-b border-gray-100 flex items-center gap-2 ${
                    isToday(day) ? "bg-blue-50" : ""
                  }`}>
                  <p
                    className={`text-sm font-semibold ${isToday(day) ? "text-usiu-navy" : "text-gray-700"}`}>
                    {day}
                  </p>
                  {isToday(day) && (
                    <span className="text-xs bg-usiu-navy text-white px-2 py-0.5 rounded-full">
                      Today
                    </span>
                  )}
                </div>
                <ul className="divide-y divide-gray-50">
                  {dayClasses.map((cls) => (
                    <li
                      key={cls.id}
                      className="flex items-center gap-3 px-4 py-3">
                      <div
                        className={`w-2 h-10 rounded-full flex-shrink-0 ${
                          getUnitColor(cls.unitCode, colorMap).split(" ")[0]
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {cls.unitCode} — {cls.unitName}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {cls.time} · {cls.venue ?? "TBA"}
                        </p>
                      </div>
                      {cls.lecturer && (
                        <p className="text-xs text-gray-400 flex-shrink-0">
                          {cls.lecturer}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}

        {!isLoading && (!timetable || timetable.length === 0) && (
          <div className="bg-white border border-gray-200 rounded-2xl px-4 py-12 text-center">
            <p className="text-gray-400 text-sm">
              No timetable found. Add entries to the database.
            </p>
          </div>
        )}
      </div>

      {/* Legend */}
      {!isLoading && timetable && timetable.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {[...new Set(timetable.map((c) => c.unitCode))].map((code) => (
            <span
              key={code}
              className={`text-xs px-3 py-1 rounded-full border ${getUnitColor(code, colorMap)}`}>
              {code}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
