import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm text-xs">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      <p className="text-blue-600">
        GPA: {Number(payload[0].value).toFixed(2)}
      </p>
    </div>
  );
}

export default function GPAChart({ data }) {
  // data: [{ semester: "Sem 1 2023", gpa: 3.2 }, ...]
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-gray-400">
        No historical GPA data yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart
        data={data}
        margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="semester"
          tick={{ fontSize: 10, fill: "#9ca3af" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 4]}
          ticks={[0, 1, 2, 3, 4]}
          tick={{ fontSize: 10, fill: "#9ca3af" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={3.0} stroke="#e5e7eb" strokeDasharray="4 2" />
        <Line
          type="monotone"
          dataKey="gpa"
          stroke="#002147"
          strokeWidth={2.5}
          dot={{ fill: "#002147", r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6, fill: "#CC0000" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
