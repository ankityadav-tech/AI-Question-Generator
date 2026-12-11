import React from "react";

function Sidebar({ result }) {
    if (!result || !result.subTopics) {
        return null;
    }

    const priorities = [
        {
            key: "⭐️",
            title: "⭐ Priority",
            color: "border-red-200 bg-red-50",
            titleColor: "text-red-600",
        },
        {
            key: "⭐️ ⭐️",
            title: "⭐⭐ Priority",
            color: "border-orange-200 bg-orange-50",
            titleColor: "text-orange-600",
        },
        {
            key: "⭐️ ⭐️ ⭐️",
            title: "⭐⭐⭐ Priority",
            color: "border-yellow-200 bg-yellow-50",
            titleColor: "text-yellow-700",
        },
    ];

    return (
        <div className="w-full max-w-[500px] min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-6">
            <div className="flex items-center gap-2">
                <span className="text-xl">📌</span>
                <h3 className="text-lg font-semibold text-indigo-600">
                    Quick Exam View
                </h3>
            </div>

            <section>
                <p className="mb-4 text-sm font-semibold text-gray-700">
                    ⭐ Sub Topics (Priority Wise)
                </p>

                <div className="flex flex-col gap-4">
                    {priorities.map((priority) => {
                        const topics = Array.isArray(
                            result.subTopics[priority.key]
                        )
                            ? result.subTopics[priority.key]
                            : [];

                        return (
                            <div
                                key={priority.key}
                                className={`rounded-xl border p-4 ${priority.color}`}
                            >
                                <h4
                                    className={`mb-3 text-sm font-bold ${priority.titleColor}`}
                                >
                                    {priority.title}
                                </h4>

                                {topics.length > 0 ? (
                                    <ul className="space-y-2">
                                        {topics.map((topic, index) => (
                                            <li
                                                key={index}
                                                className="border-b border-gray-200 pb-2 text-sm text-gray-700 last:border-b-0"
                                            >
                                                {index + 1}. {topic}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        No topics available.
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="rounded-lg border border-yellow-200 bg-yellow-50 p-3">
                <p className="mb-1 text-sm font-semibold text-gray-700">
                    🔥 Exam Importance
                </p>

                <span className="text-sm font-bold text-yellow-700">
                    ⭐⭐⭐
                </span>

                <p className="mb-3 mt-2 text-sm font-semibold text-gray-700">
                    ❓ Important Questions
                </p>

                <div className="mb-4 rounded-lg border border-indigo-200 bg-indigo-50 p-3">
                    <p className="mb-2 text-sm font-medium text-indigo-700">
                        Short Questions
                    </p>

                    {Array.isArray(result.questions?.short) &&
                    result.questions.short.length > 0 ? (
                        <ul className="ml-4 list-disc space-y-1 text-sm text-gray-700">
                            {result.questions.short.map((t, i) => (
                                <li key={i}>{t}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500">
                            No short questions available.
                        </p>
                    )}
                </div>

                <div className="mb-4 rounded-lg border border-purple-200 bg-purple-50 p-3">
                    <p className="mb-2 text-sm font-medium text-purple-700">
                        Long Questions
                    </p>

                    {Array.isArray(result.questions?.long) &&
                    result.questions.long.length > 0 ? (
                        <ul className="ml-4 list-disc space-y-1 text-sm text-gray-700">
                            {result.questions.long.map((t, i) => (
                                <li key={i}>{t}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500">
                            No long questions available.
                        </p>
                    )}
                </div>

                <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
                    <p className="mb-2 text-sm font-medium text-blue-700">
                        Diagram Questions
                    </p>

                    {Array.isArray(result.questions?.diagram) &&
                    result.questions.diagram.length > 0 ? (
                        <ul className="ml-4 list-disc space-y-1 text-sm text-gray-700">
                            {result.questions.diagram.map((question, i) => (
                                <li key={i}>{question}</li>
                            ))}
                        </ul>
                    ) : typeof result.questions?.diagram === "string" &&
                      result.questions.diagram.trim() ? (
                        <p className="text-sm text-gray-700">
                            {result.questions.diagram}
                        </p>
                    ) : (
                        <p className="text-sm text-gray-500">
                            No diagram questions available.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Sidebar;