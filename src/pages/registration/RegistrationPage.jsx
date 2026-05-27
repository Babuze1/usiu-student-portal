import { useState, useMemo } from "react";
import {
  useAvailableUnits,
  useRegisteredUnits,
  useRegisterUnit,
  useDropUnit,
} from "../../hooks/useCourses";
import AIRecommendations from "./AIRecommendations";
import Skeleton from "../../components/ui/Skeleton";

const FACULTIES = [
  "All",
  "Computing & Engineering",
  "Business",
  "Arts & Sciences",
  "Nursing & Public Health",
];

const MAX_CREDITS = 21;

function conflictExists(unit, registeredUnits, allUnits) {
  // Check if the unit's time slot clashes with any registered unit
  const regDetails = registeredUnits
    .map((code) => allUnits.find((u) => u.code === code))
    .filter(Boolean);

  return regDetails.some(
    (reg) => reg.day === unit.day && reg.time === unit.time
  );
}

function UnitCard({ unit, isRegistered, onAdd, onDrop, hasConflict, loading }) {
  const totalSeats  = unit.capacity ?? 40;
  const takenSeats  = unit.enrolled ?? 0;
  const available   = totalSeats - takenSeats;
  const almostFull  = available <= 5;
  const full        = available <= 0;

  return (
    <div
      className={`bg-white border rounded-2xl p-4 transition ${
        isRegistered
          ? "border-usiu-navy shadow-sm"
          : hasConflict
          ? "border-yellow-300 opacity-70"
          : "border-gray-200 hover:shadow-sm"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <p className="text-xs font-mono text-gray-400">{unit.code}</p>
          <p className="text-sm font-semibold text-gray-900 mt-0.5 leading-tight">
            {unit.name}
          </p>
        </div>
        <span className="flex-shrink-0 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
          {unit.credits ?? 3} cr
        </span>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 mb-3 text-xs text-gray-400">
        {unit.day && unit.time && (
          <span>📅 {unit.day} {unit.time}</span>
        )}
        {unit.venue && <span>📍 {unit.venue}</span>}
        {unit.lecturer && <span>👤 {unit.lecturer}</span>}
      </div>

      {/* Prerequisites */}
      {unit.prerequisites && unit.prerequisites.length > 0 && (
        <p className="text-xs text-gray-400 mb-3">
          Prereq:{" "}
          <span className="font-mono">{unit.prerequisites.join(", ")}</span>
        </p>
      )}

      {/* Seats */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>{takenSeats} enrolled</span>
          <span className={almostFull ? "text-red-500 font-medium" : ""}>
            {full ? "Full" : `${available} seats left`}
          </span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              full ? "bg-red-500" : almostFull ? "bg-yellow-500" : "bg-green-500"
            }`}
            style={{ width: `${Math.min((takenSeats / totalSeats) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Conflict warning */}
      {hasConflict && !isRegistered && (
        <p className="text-xs text-yellow-600 mb-2">
          ⚠ Time conflict with a registered unit
        </p>
      )}

      {/* Action button */}
      {isRegistered ? (
        <button
          onClick={() => onDrop(unit)}
          disabled={loading}
          className="w-full text-xs font-medium text-red-600 border border-red-200 rounded-xl py-2 hover:bg-red-50 transition disabled:opacity-50"
        >
          {loading ? "Dropping…" : "Drop unit"}
        </button>
      ) : (
        <button
          onClick={() => onAdd(unit)}
          disabled={full || hasConflict || loading}
          className="w-full text-xs font-medium text-usiu-navy border border-usiu-navy rounded-xl py-2 hover:bg-blue-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Adding…" : full ? "Unit full" : hasConflict ? "Conflict" : "Add unit"}
        </button>
      )}
    </div>
  );
}

export default function RegistrationPage() {
  const { data: units,      isLoading: unitsLoading }   = useAvailableUnits();
  const { data: registered, isLoading: regLoading }     = useRegisteredUnits();
  const registerMutation = useRegisterUnit();
  const dropMutation     = useDropUnit();

  const [search,          setSearch]          = useState("");
  const [facultyFilter,   setFacultyFilter]   = useState("All");
  const [tab,             setTab]             = useState("browse"); // "browse" | "registered"
  const [toast,           setToast]           = useState("");

  const registeredCodes  = (registered ?? []).map((u) => u.code ?? u);
  const totalCredits     = (registered ?? []).reduce(
    (sum, u) => sum + (u.credits ?? 3),
    0
  );

  // Filter available units
  const filtered = useMemo(() => {
    if (!units) return [];
    return units.filter((u) => {
      const matchSearch =
        !search ||
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.code?.toLowerCase().includes(search.toLowerCase());
      const matchFaculty =
        facultyFilter === "All" || u.faculty === facultyFilter;
      return matchSearch && matchFaculty;
    });
  }, [units, search, facultyFilter]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function handleAdd(unit) {
    if (totalCredits + (unit.credits ?? 3) > MAX_CREDITS) {
      showToast(`Cannot exceed ${MAX_CREDITS} credits per semester.`);
      return;
    }
    await registerMutation.mutateAsync(unit);
    showToast(`✓ ${unit.code} added to your registration.`);
  }

  async function handleDrop(unit) {
    await dropMutation.mutateAsync(unit);
    showToast(`${unit.code} dropped.`);
  }

  const isLoading = unitsLoading || regLoading;

  return (
    <div className="max-w-5xl mx-auto">

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-lg z-50 transition">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-gray-900">
          Course Registration
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Semester 3 · 2025 · Registration open
        </p>
      </div>

      {/* Credit load bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-5">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-gray-700">
            Credit load: <strong>{totalCredits}</strong> / {MAX_CREDITS}
          </p>
          <span
            className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
              totalCredits >= MAX_CREDITS
                ? "bg-red-100 text-red-600"
                : totalCredits >= 15
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {totalCredits >= MAX_CREDITS
              ? "Maximum reached"
              : totalCredits >= 15
              ? "Good load"
              : "Add more units"}
          </span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              totalCredits >= MAX_CREDITS ? "bg-red-500" : "bg-usiu-navy"
            }`}
            style={{ width: `${Math.min((totalCredits / MAX_CREDITS) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* AI recommendations */}
      {!isLoading && (
        <AIRecommendations
          availableUnits={units ?? []}
          registeredCodes={registeredCodes}
        />
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {["browse", "registered"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`text-sm font-medium px-4 py-2 rounded-full border transition ${
              tab === t
                ? "bg-usiu-navy text-white border-usiu-navy"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            }`}
          >
            {t === "browse"
              ? `Browse units (${filtered.length})`
              : `Registered (${registeredCodes.length})`}
          </button>
        ))}
      </div>

      {/* Browse tab */}
      {tab === "browse" && (
        <>
          {/* Search + filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search unit name or code…"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy focus:ring-1 focus:ring-usiu-navy"
            />
            <select
              value={facultyFilter}
              onChange={(e) => setFacultyFilter(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-usiu-navy bg-white text-gray-700"
            >
              {FACULTIES.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-52 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl px-4 py-12 text-center">
              <p className="text-gray-400 text-sm">
                No units match your search. Try a different keyword.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((unit) => (
                <UnitCard
                  key={unit.id}
                  unit={unit}
                  isRegistered={registeredCodes.includes(unit.code)}
                  hasConflict={conflictExists(unit, registeredCodes, units ?? [])}
                  onAdd={handleAdd}
                  onDrop={handleDrop}
                  loading={
                    registerMutation.isPending || dropMutation.isPending
                  }
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Registered tab */}
      {tab === "registered" && (
        <>
          {regLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : registeredCodes.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl px-4 py-12 text-center">
              <p className="text-gray-400 text-sm mb-3">
                You haven't registered any units yet.
              </p>
              <button
                onClick={() => setTab("browse")}
                className="text-sm font-medium text-usiu-navy underline"
              >
                Browse available units
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(registered ?? []).map((unit) => (
                <UnitCard
                  key={unit.code ?? unit}
                  unit={
                    typeof unit === "object"
                      ? unit
                      : units?.find((u) => u.code === unit) ?? { code: unit, name: unit }
                  }
                  isRegistered
                  hasConflict={false}
                  onAdd={handleAdd}
                  onDrop={handleDrop}
                  loading={
                    registerMutation.isPending || dropMutation.isPending
                  }
                />
              ))}
            </div>
          )}

          {/* Confirm registration button */}
          {registeredCodes.length > 0 && (
            <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {registeredCodes.length} unit{registeredCodes.length !== 1 ? "s" : ""} ·{" "}
                  {totalCredits} credits
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Review your selection before confirming
                </p>
              </div>
              <button
                onClick={() =>
                  showToast("Registration confirmed. You will receive a confirmation email.")
                }
                className="bg-usiu-navy text-white text-sm font-medium px-6 py-2.5 rounded-xl hover:bg-blue-950 transition"
              >
                Confirm registration
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}