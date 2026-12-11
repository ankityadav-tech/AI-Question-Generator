import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { generateNotes } from "../services/api";
import { useDispatch } from "react-redux";
import { updateCredits } from "../redux/userSlice";

function TopicForm({ setResult, setLoading, loading, setError }) {
    const [topic, setTopic] = useState("");
    const [classLevel, setClassLevel] = useState("");
    const [examType, setExamType] = useState("");
    const [revisionMode, setRevisiMode] = useState(false);
    const [includeDiagram, setIncludeDiagram] = useState(false);
    const [includeChart, setIncludeChart] = useState(false);

    const [progress, setProgress] = useState(0);
    const [progressText, setProgressText] = useState("");

    const dispatch =useDispatch()

    // Simulated progress while the API request is running
    useEffect(() => {
        if (!loading) {
            return;
        }

        const interval = setInterval(() => {
            setProgress((prev) => {
                const next = Math.min(
                    prev + Math.random() * 8,
                    95
                );

                return Math.floor(next);
            });
        }, 700);

        return () => clearInterval(interval);
    }, [loading]);

    // Update progress message
    useEffect(() => {
        if (!loading) {
            setProgressText("");
            return;
        }

        if (progress >= 75) {
            setProgressText("Almost done...");
        } else if (progress >= 45) {
            setProgressText("Processing content...");
        } else {
            setProgressText("Generating notes...");
        }
    }, [loading, progress]);

    const handleSubmit = async () => {
        if (!topic.trim()) {
            setError("Please enter the topic");
            return;
        }

        setError("");
        setResult(null);
        setProgress(0);
        setProgressText("Generating notes...");
        setLoading(true);


        try {
            const result = await generateNotes({
                topic: topic.trim(),
                classLevel,
                examType,
                revisionMode,
                includeDiagram,
                includeChart        });
                setResult(result.data)
                setLoading(false)
                setClassLevel("")
                setTopic("")
                setExamType("")
                setIncludeChart(false)
                setIncludeDiagram(false)


                if(typeof result.creditsLeft=== "number"){
                    dispatch(updateCredits(result.creditsLeft));
                }


    

            console.log("Generated Notes Response:", result);

            if (result === undefined || result === null) {
                throw new Error(
                    "No data received from the server."
                );
            }

            // Support both direct data and Axios response formats
            const notes = result?.data ?? result;

            setProgress(100);
            setProgressText("Notes generated successfully!");

            setResult(notes);
        } catch (error) {
            console.error(
                "Generate Notes Error:",
                error.response?.data || error.message
            );

            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "Failed to generate notes. Please try again."
            );

            setProgress(0);
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-gradient-to-br from-black/90 via-black/80 to-black/90 backdrop-blur-2xl border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.75)] p-8 space-y-6 text-white"
        >
            <input
                type="text"
                className="w-full p-3 rounded-xl bg-white/10 backdrop-blur-lg border border-white/20 placeholder-gray-400 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
                placeholder="Enter topic (e.g. Web Development)"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
            />

            <input
                type="text"
                className="w-full p-3 rounded-xl bg-white/10 backdrop-blur-lg border border-white/20 placeholder-gray-400 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
                placeholder="Class / Level (e.g. Class 10)"
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
            />

            <input
                type="text"
                className="w-full p-3 rounded-xl bg-white/10 backdrop-blur-lg border border-white/20 placeholder-gray-400 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
                placeholder="Exam Type (e.g. CBSE, JEE, NEET)"
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
            />

            <div className="flex flex-col md:flex-row gap-6">
                <Toggle
                    label="Exam Revision Mode"
                    checked={revisionMode}
                    onChange={() =>
                        setRevisiMode((prev) => !prev)
                    }
                />

                <Toggle
                    label="Include Diagram"
                    checked={includeDiagram}
                    onChange={() =>
                        setIncludeDiagram((prev) => !prev)
                    }
                />

                <Toggle
                    label="Include Charts"
                    checked={includeChart}
                    onChange={() =>
                        setIncludeChart((prev) => !prev)
                    }
                />
            </div>

            <motion.button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                whileHover={!loading ? { scale: 1.02 } : {}}
                whileTap={!loading ? { scale: 0.95 } : {}}
                className={`w-full mt-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-3 transition ${
                    loading
                        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                        : "bg-gradient-to-br from-white to-gray-200 text-black shadow-[0_15px_35px_rgba(0,0,0,0.4)]"
                }`}
            >
                {loading
                    ? "Generating Notes..."
                    : "Generate Notes"}
            </motion.button>

            {loading && (
                <div className="mt-4 space-y-2">
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                            initial={{ width: "0%" }}
                            animate={{ width: `${progress}%` }}
                            transition={{
                                ease: "easeOut",
                                duration: 0.6,
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-green-400 via-emerald-400 to-green-500"
                        />
                    </div>

                    <div className="flex justify-between text-xs text-gray-300">
                        <span>{progressText}</span>
                        <span>{progress}%</span>
                    </div>

                    <p className="text-xs text-gray-400 text-center">
                        This may take a few minutes. Please
                        don't close or refresh the page.
                    </p>
                </div>
            )}
        </motion.div>
    );
}

function Toggle({ label, checked, onChange }) {
    return (
        <div
            className="flex items-center gap-4 cursor-pointer select-none"
            onClick={onChange}
        >
            <motion.div
                animate={{
                    backgroundColor: checked
                        ? "rgba(34,197,94,0.35)"
                        : "rgba(255,255,255,0.15)",
                }}
                transition={{ duration: 0.25 }}
                className="relative w-12 h-6 rounded-full border border-white/20 backdrop-blur-lg"
            >
                <motion.div
                    layout
                    transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                    }}
                    className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-[0_5px_15px_rgba(0,0,0,0.5)]"
                    style={{
                        left: checked ? "1.6rem" : "0.25rem",
                    }}
                />
            </motion.div>

            <span
                className={`text-sm transition-colors ${
                    checked
                        ? "text-green-300"
                        : "text-gray-300"
                }`}
            >
                {label}
            </span>
        </div>
    );
}

export default TopicForm;