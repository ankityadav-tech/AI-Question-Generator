import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'default',
    fontFamily: 'Arial, sans-serif',
    themeVariables: {
        fontSize: '12px',
        primaryColor: '#eef2ff',
        primaryTextColor: '#1f2937',
        primaryBorderColor: '#818cf8',
        lineColor: '#64748b',
        secondaryColor: '#f0fdf4',
        tertiaryColor: '#fff7ed',
    },
    flowchart: {
        useMaxWidth: true,
        htmlLabels: false,
        nodeSpacing: 15,
        rankSpacing: 20,
        padding: 4,
        curve: 'basis',
    },
    sequence: {
        useMaxWidth: true,
        actorMargin: 20,
        messageMargin: 15,
        noteFontSize: 10,
        actorFontSize: 10,
        messageFontSize: 9,
    },
    class: {
        useMaxWidth: true,
    },
    er: {
        useMaxWidth: true,
    },
});

const cleanMermaidChart = (diagram) => {
    if (!diagram || typeof diagram !== 'string') return '';

    let clean = diagram
        .replace(/```mermaid/gi, '')
        .replace(/```/g, '')
        .trim();

    clean = clean.replace(/^\s*mermaid\s*\n/i, '');

    const supportedTypes = [
        /^flowchart\s+(TD|TB|BT|RL|LR)\b/i,
        /^graph\s+(TD|TB|BT|RL|LR)\b/i,
        /^sequenceDiagram\b/i,
        /^classDiagram\b/i,
        /^erDiagram\b/i,
        /^stateDiagram(-v2)?\b/i,
        /^mindmap\b/i,
        /^journey\b/i,
        /^timeline\b/i,
    ];

    if (supportedTypes.some((pattern) => pattern.test(clean))) {
        return clean;
    }

    const parts = clean
        .split(/\s*(?:->|→)\s*/)
        .map((part) => part.trim())
        .filter(Boolean);

    if (parts.length < 2) return '';

    const nodes = parts.map((part, index) => {
        const label = part
            .replace(/["[\]{}<>]/g, '')
            .slice(0, 35);

        return `N${index}["${label}"]`;
    });

    return `flowchart TD\n${nodes
        .slice(0, -1)
        .map((node, index) => `    ${node} --> ${nodes[index + 1]}`)
        .join('\n')}`;
};

function MermaidSetup({ diagram, title = 'Diagram' }) {
    const containerRef = useRef(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const renderDiagram = async () => {
            const container = containerRef.current;
            if (!container) return;

            container.innerHTML = '';
            setError(false);

            const safeChart = cleanMermaidChart(diagram);

            if (!safeChart) {
                setError(true);
                return;
            }

            try {
                const uniqueId = `mermaid-${Math.random()
                    .toString(36)
                    .slice(2, 10)}`;

                const { svg } = await mermaid.render(uniqueId, safeChart);

                if (!isMounted || !containerRef.current) return;

                container.innerHTML = svg;

                const svgElement = container.querySelector('svg');

                if (svgElement) {
                    const viewBox = svgElement.getAttribute('viewBox');

                    svgElement.removeAttribute('width');
                    svgElement.removeAttribute('height');

                    svgElement.style.display = 'block';
                    svgElement.style.width = '100%';
                    svgElement.style.maxWidth = '100%';
                    svgElement.style.height = 'auto';
                    svgElement.style.margin = '0 auto';
                    svgElement.style.overflow = 'visible';

                    svgElement.setAttribute(
                        'preserveAspectRatio',
                        'xMidYMid meet'
                    );

                    // Reduce text size without changing node backgrounds.
                    svgElement.querySelectorAll('text').forEach((element) => {
                        element.style.setProperty(
                            'font-size',
                            '12px',
                            'important'
                        );
                        element.style.setProperty(
                            'font-family',
                            'Arial, sans-serif',
                            'important'
                        );
                    });

                    svgElement.querySelectorAll(
                        '.nodeLabel, .edgeLabel, .label'
                    ).forEach((element) => {
                        element.style.setProperty(
                            'font-size',
                            '12px',
                            'important'
                        );
                    });

                    // Keep borders thin.
                    svgElement.querySelectorAll(
                        '.node rect, .node polygon, .node circle'
                    ).forEach((element) => {
                        element.style.setProperty('stroke-width', '1px');
                    });

                    // Preserve the complete diagram proportions.
                    if (viewBox) {
                        const values = viewBox.trim().split(/[\s,]+/).map(Number);

                        if (values.length === 4 && values.every(Number.isFinite)) {
                            const [, , width, height] = values;

                            if (width > 0 && height > 0) {
                                svgElement.style.aspectRatio = `${width} / ${height}`;
                            }
                        }
                    }
                }
            } catch (err) {
                console.error('Mermaid render failed:', err);
                if (isMounted) setError(true);
            }
        };

        renderDiagram();

        return () => {
            isMounted = false;
        };
    }, [diagram]);

    if (!diagram) return null;

    return (
        <section className="w-full min-w-0 rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
                {title}
            </h3>

            {error ? (
                <p className="text-sm text-red-500">
                    Diagram could not be displayed. Please check the generated Mermaid syntax.
                </p>
            ) : (
                <div className="w-full min-w-0 overflow-hidden">
                    <div
                        ref={containerRef}
                        className="mx-auto w-full min-w-0"
                    />
                </div>
            )}

            <p className="mt-3 text-xs text-gray-500">
                Follow the arrows to understand the steps and relationships.
            </p>
        </section>
    );
}

export default MermaidSetup;