const Gemini_URL =
    "https://generativelanguage.googleapis.com/v1beta/interactions";

export const generateGeminiResponse = async (prompt) => {
    try {
        console.log("1. Gemini API call started");

        console.log(
            "2. API key available:",
            Boolean(process.env.GEMINI_API_KEY)
        );

        console.log("3. Prompt received:", Boolean(prompt));

        const response = await fetch(Gemini_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": process.env.GEMINI_API_KEY,
            },
            body: JSON.stringify({
                model: "gemini-3.5-flash-lite",
                input: prompt,
            }),
            signal: AbortSignal.timeout(60000),
        });

        console.log("4. Gemini HTTP status:", response.status);

        const data = await response.json();

        if (!response.ok) {
            const message =
                data?.error?.message ||
                `Gemini API error: ${response.status}`;

            console.error("Gemini API Error:", message);
            throw new Error(message);
        }

        console.log("5. Gemini response received");

        // Extract text from the API response
        const text =
            data.output_text ??
            data.output
                ?.find((item) => item.type === "model_output")
                ?.content
                ?.find((item) => item.type === "text")
                ?.text ??
            data.steps
                ?.find((item) => item.type === "model_output")
                ?.content
                ?.find((item) => item.type === "text")
                ?.text;

        if (!text) {
            console.error(
                "Unexpected Gemini response:",
                JSON.stringify(data, null, 2)
            );

            throw new Error("Gemini response mein text nahi mila");
        }

        console.log("6. Gemini text received successfully");

        const cleanText = text
            .replace(/^```json\s*/i, "")
            .replace(/\s*```$/, "")
            .trim();

        const result = JSON.parse(cleanText);

        console.log("7. Gemini JSON parsed successfully");

        // Print final generated data
        console.log("FINAL GEMINI DATA:", result);

        return result;
    } catch (error) {
        console.error("Gemini Fetch Error:", error.message);
        throw error;
    }
};
