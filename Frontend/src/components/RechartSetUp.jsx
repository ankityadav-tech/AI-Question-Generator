import React from 'react';
import {
    ResponsiveContainer,
    Tooltip,
    Bar,
    BarChart,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    XAxis,
    YAxis,
    CartesianGrid,
    Legend,
} from 'recharts';

function RechartSetUp({ charts }) {
    if (!Array.isArray(charts) || charts.length === 0) return null;

    const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4'];

    return (
        <div className="w-full min-w-0 space-y-8">
            {charts.map((chart, index) => {
                const type = String(chart?.type || '').toLowerCase();

                const data = Array.isArray(chart?.data)
                    ? chart.data.map((item, i) => ({
                          name: String(item.name ?? item.label ?? `Item ${i + 1}`),
                          value: Number(item.value ?? item.count ?? 0),
                      }))
                    : Array.isArray(chart?.labels) && Array.isArray(chart?.values)
                      ? chart.labels.map((name, i) => ({
                            name: String(name),
                            value: Number(chart.values[i] ?? 0),
                        }))
                      : [];

                const validData = data.filter((item) => Number.isFinite(item.value));

                if (!['bar', 'line', 'pie'].includes(type) || validData.length === 0) {
                    return null;
                }

                return (
                    <div
                        key={chart.id ?? index}
                        className="w-full min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white p-4"
                    >
                        <h4 className="mb-3 break-words font-semibold text-gray-800">
                            📊 {chart.title || 'Chart'}
                        </h4>

                        <div className="h-72 w-full min-w-0">
                            <ResponsiveContainer width="100%" height="100%">
                                {type === 'bar' ? (
                                    <BarChart data={validData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                                        <YAxis tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="value" name={chart.title || 'Value'} radius={[5, 5, 0, 0]}>
                                            {validData.map((_, i) => (
                                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                ) : type === 'line' ? (
                                    <LineChart data={validData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                                        <YAxis tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="value"
                                            name={chart.title || 'Value'}
                                            stroke="#6366f1"
                                            strokeWidth={2}
                                            dot={{ r: 3 }}
                                            activeDot={{ r: 5 }}
                                        />
                                    </LineChart>
                                ) : (
                                    <PieChart>
                                        <Tooltip />
                                        <Legend />
                                        <Pie
                                            data={validData}
                                            dataKey="value"
                                            nameKey="name"
                                            outerRadius="70%"
                                            label={({ name }) => name}
                                        >
                                            {validData.map((_, i) => (
                                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                )}
                            </ResponsiveContainer>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default RechartSetUp;