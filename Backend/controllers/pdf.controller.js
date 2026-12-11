import PDFDocument from "pdfkit";

export const pdfDownload = async (req, res) => {
    try {
        const { result } = req.body;

        if (!result) {
            return res.status(400).json({
                error: "No content provided",
            });
        }

        const doc = new PDFDocument({
            margin: 50,
            size: "A4",
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            'attachment; filename="ExamNotesAI.pdf"'
        );

        doc.pipe(res);

        // Title
        doc.fontSize(22).text("ExamNotes AI", {
            align: "center",
        });

        doc.moveDown();

        // Importance
        doc.fontSize(16).text("Importance");
        doc.moveDown(0.5);
        doc.fontSize(12).text(String(result.importance || "N/A"));

        doc.moveDown();

        // Sub Topics
        doc.fontSize(16).text("Sub Topics");
        doc.moveDown(0.5);

        if (
            result.subTopics &&
            typeof result.subTopics === "object" &&
            !Array.isArray(result.subTopics)
        ) {
            Object.entries(result.subTopics).forEach(([priority, topics]) => {
                doc.fontSize(13).text(`${priority} Priority`);

                const topicList = Array.isArray(topics)
                    ? topics
                    : topics
                        ? [topics]
                        : [];

                topicList.forEach((topic) => {
                    doc.fontSize(12).text(`- ${String(topic)}`);
                });

                doc.moveDown(0.5);
            });
        }

        doc.moveDown();

        // Notes
        doc.fontSize(16).text("Notes");
        doc.moveDown(0.5);

        const notes =
            typeof result.notes === "string" ? result.notes : "";

        doc.fontSize(12).text(notes.replace(/[#*]/g, ""));

        doc.moveDown();

        // Revision Points
        doc.fontSize(16).text("Revision Points");
        doc.moveDown(0.5);

        const revisionPoints = Array.isArray(result.revisionPoints)
            ? result.revisionPoints
            : [];

        revisionPoints.forEach((point, index) => {
            const text =
                typeof point === "string"
                    ? point
                    : JSON.stringify(point);

            doc.fontSize(12).text(`${index + 1}. ${text}`);
            doc.moveDown(0.3);
        });

        doc.moveDown();

        // Important Questions
        doc.fontSize(16).text("Important Questions");
        doc.moveDown(0.5);

        // IMPORTANT: FinalResult.jsx uses result.questions
        const questions = result.questions || {};

        // Short Questions
        doc.fontSize(13).text("Short Questions:");
        doc.moveDown(0.3);

        const shortQuestions = Array.isArray(questions.short)
            ? questions.short
            : [];

        if (shortQuestions.length > 0) {
            shortQuestions.forEach((question, index) => {
                const text =
                    typeof question === "string"
                        ? question
                        : question?.question || JSON.stringify(question);

                doc.fontSize(12).text(`${index + 1}. ${text}`);
                doc.moveDown(0.3);
            });
        } else {
            doc.fontSize(12).text("No short questions available.");
        }

        doc.moveDown(0.5);

        // Long Questions
        doc.fontSize(13).text("Long Questions:");
        doc.moveDown(0.3);

        const longQuestions = Array.isArray(questions.long)
            ? questions.long
            : [];

        if (longQuestions.length > 0) {
            longQuestions.forEach((question, index) => {
                const text =
                    typeof question === "string"
                        ? question
                        : question?.question || JSON.stringify(question);

                doc.fontSize(12).text(`${index + 1}. ${text}`);
                doc.moveDown(0.3);
            });
        } else {
            doc.fontSize(12).text("No long questions available.");
        }

        doc.moveDown(0.5);

        // Diagram Questions
        doc.fontSize(13).text("Diagram Questions:");
        doc.moveDown(0.3);

        const diagramQuestions = questions.diagram;

        if (Array.isArray(diagramQuestions) && diagramQuestions.length > 0) {
            diagramQuestions.forEach((question, index) => {
                const text =
                    typeof question === "string"
                        ? question
                        : question?.question || JSON.stringify(question);

                doc.fontSize(12).text(`${index + 1}. ${text}`);
                doc.moveDown(0.3);
            });
        } else if (typeof diagramQuestions === "string" && diagramQuestions) {
            doc.fontSize(12).text(diagramQuestions);
        } else {
            doc.fontSize(12).text("No diagram questions available.");
        }

        // Finish PDF
        doc.end();
    } catch (error) {
        console.error("PDF Generation Error:", error);

        if (!res.headersSent) {
            res.status(500).json({
                error: "Failed to generate PDF",
            });
        } else {
            res.destroy(error);
        }
    }
};