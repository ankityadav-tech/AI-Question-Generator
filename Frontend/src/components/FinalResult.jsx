
import React, { useState } from "react";
import ReactMarkDown from "react-markdown";
import MermaidSetup from "./MermaidSetup";
import RechartSetUp from "./RechartSetUp";
import { downloadpdf } from "../services/api";

const markDownComponent = {
    h1: ({ children }) => (
        <h1 className="mt-6 mb-4 border-b pb-2 text-2xl font-bold text-indigo-700">
            {children}
        </h1>
    ),

    h2: ({ children }) => (
        <h2 className="mt-5 mb-3 text-2xl font-semibold text-indigo-600">
            {children}
        </h2>
    ),

    h3: ({ children }) => (
        <h3 className="mt-4 mb-2 text-lg font-semibold text-gray-800">
            {children}
        </h3>
    ),

    p: ({ children }) => (
        <p className="mb-3 leading-relaxed text-gray-700">{children}</p>
    ),

    ul: ({ children }) => (
        <ul className="ml-6 list-disc space-y-1 text-gray-700">
            {children}
        </ul>
    ),

    li: ({ children }) => (
        <li className="marker:text-indigo-500">{children}</li>
    ),
};

function FinalResult({ result }) {
    const [quickRevision, setQuickRevision] = useState(false);

    if (!result) {
        return <p className="text-gray-500">No result available.</p>;
    }

    return (
        <div className="mt-6 min-w-0 space-y-10 overflow-x-hidden bg-white p-3">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h2 className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-3xl font-bold text-transparent">
                    Generated Notes
                </h2>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => setQuickRevision(!quickRevision)}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                            quickRevision
                                ? "bg-green-600 text-white"
                                : "bg-gray-100 text-green-700 hover:bg-green-200"
                        }`}
                    >
                        {quickRevision
                            ? "Exit Revision Mode"
                            : "Quick Revision (5 min)"}
                    </button>

                    <button
                        onClick={() => downloadpdf(result)}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        ⬇️ Download PDF
                    </button>
                </div>
            </div>

            {!quickRevision && (
                <section>
                    <SectionHeader icon="⭐️" title="Sub Topics" color="indigo" />

                    {Object.entries(result.subTopics || {}).map(
                        ([star, topics]) => (
                            <div key={star} className="mb-3">
                                <p className="mb-1 font-medium text-indigo-600">
                                    {star} Priority
                                </p>

                                <ul className="ml-6 list-disc text-gray-700">
                                    {Array.isArray(topics) &&
                                        topics.map((topic, i) => (
                                            <li key={i}>{topic}</li>
                                        ))}
                                </ul>
                            </div>
                        )
                    )}
                </section>
            )}

            {!quickRevision && (
                <section className="min-w-0">
                    <SectionHeader
                        icon="📝"
                        title="Detailed Notes"
                        color="purple"
                    />

                    <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-6">
                        {result.notes ? (
                            <ReactMarkDown components={markDownComponent}>
                                {result.notes}
                            </ReactMarkDown>
                        ) : (
                            <p className="text-red-500">
                                Notes content is missing from the API response.
                            </p>
                        )}
                    </div>
                </section>
            )}

            {quickRevision && (
                <section className="rounded-xl border border-green-200 bg-gradient-to-r from-green-100 to-green-50 p-6">
                    <h3 className="mb-3 text-lg font-bold text-green-700">
                        Exam Quick Revision Points
                    </h3>

                    <ul className="ml-6 list-disc space-y-1 text-gray-800">
                        {Array.isArray(result.revisionPoints) &&
                        result.revisionPoints.length > 0 ? (
                            result.revisionPoints.map((point, i) => (
                                <li key={i}>{point}</li>
                            ))
                        ) : (
                            <li>No revision points available.</li>
                        )}
                    </ul>
                </section>
            )}

            {result.Diagram?.data && (
                <section className="min-w-0 w-full">
                    <SectionHeader
                        icon="📊"
                        title="Diagram"
                        color="cyan"
                    />

                    <div className="w-full min-w-0">
                        <MermaidSetup diagram={result.Diagram.data} />
                    </div>

                    <p className="mt-3 text-xs italic text-gray-500">
                        ⬇️ Save the diagram by taking a screenshot for future
                        reference or revision.
                    </p>
                </section>
            )}

            {result.charts?.length > 0 && (
                <section className="min-w-0">
                    <SectionHeader
                        icon="📈"
                        title="Visual Charts"
                        color="indigo"
                    />

                    <RechartSetUp charts={result.charts} />

                    <p className="mt-3 text-xs italic text-gray-500">
                        💎 Save these charts by taking a screenshot for future
                        reference or revision.
                    </p>
                </section>
            )}

            {result.charts && result.charts.length === 0 && (
                <p className="text-sm italic text-gray-400">
                    📈 Charts are not relevant for this topic.
                </p>
            )}

            <section>
                <SectionHeader
                    icon="❓"
                    title="Important Questions"
                    color="rose"
                />

                <p className="font-medium">Short Questions:</p>
                <ul className="ml-6 list-disc text-gray-700">
                    {(result.questions?.short || []).map((q, i) => (
                        <li key={i}>{q}</li>
                    ))}
                </ul>

                <p className="mt-4 font-medium">Long Questions:</p>
                <ul className="ml-6 list-disc text-gray-700">
                    {(result.questions?.long || []).map((q, i) => (
                        <li key={i}>{q}</li>
                    ))}
                </ul>

                <p className="mt-4 font-medium">Diagram Questions:</p>
                <ul className="ml-6 list-disc text-gray-700">
                    {(result.questions?.diagram || []).map((q, i) => (
                        <li key={i}>{q}</li>
                    ))}
                </ul>
            </section>
        </div>
    );
}

function SectionHeader({ icon, title, color }) {
    const colors = {
        indigo: "from-indigo-100 to-indigo-50 text-indigo-700",
        purple: "from-purple-100 to-purple-50 text-purple-700",
        blue: "from-green-100 to-green-50 text-green-700",
        cyan: "from-cyan-100 to-cyan-50 text-cyan-700",
        rose: "from-rose-100 to-rose-50 text-rose-700",
    };

    return (
        <div
            className={`mb-4 flex items-center gap-2 rounded-lg bg-gradient-to-r px-2 font-semibold ${
                colors[color] || colors.indigo
            }`}
        >
            <span>{icon}</span>
            <span>{title}</span>
        </div>
    );
}

export default FinalResult;
