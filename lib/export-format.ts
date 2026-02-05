// lib/export-format.ts
/**
 * Export formatters for PulsePM
 * Input: PulsePM reply text (Progress/Risks/Next Steps)
 * Output: Email / Slack / Jira-ready text
 */

export type ExportTarget = "email" | "slack" | "jira";

type Sections = {
    progress: string[];
    risks: string[];
    nextSteps: string[];
};

function cleanLine(s: string) {
    return s.replace(/\r/g, "").trim();
}

function parsePulsePM(text: string): Sections {
    const lines = text.split("\n").map(cleanLine).filter(Boolean);

    let mode: keyof Sections | null = null;

    const out: Sections = { progress: [], risks: [], nextSteps: [] };

    for (const line of lines) {
        const lower = line.toLowerCase();

        if (lower.startsWith("progress:")) {
            mode = "progress";
            continue;
        }
        if (lower.startsWith("risks:")) {
            mode = "risks";
            continue;
        }
        if (lower.startsWith("next steps:") || lower.startsWith("nextsteps:")) {
            mode = "nextSteps";
            continue;
        }

        // Accept bullet lines like "- item"
        if (mode) {
            const bullet = line.replace(/^\-\s*/, "");
            out[mode].push(bullet.length ? bullet : line);
        }
    }

    // Default fallbacks to keep outputs clean
    if (out.progress.length === 0) out.progress = ["None identified"];
    if (out.risks.length === 0) out.risks = ["None identified"];
    if (out.nextSteps.length === 0) out.nextSteps = ["None identified"];

    return out;
}

export function formatExport(
    rawReply: string,
    target: ExportTarget,
    meta?: { projectName?: string; periodLabel?: string }
): string {
    const { progress, risks, nextSteps } = parsePulsePM(rawReply);

    const project = meta?.projectName ?? "Project Update";
    const period = meta?.periodLabel ? ` (${meta.periodLabel})` : "";

    if (target === "email") {
        return [
            `Subject: ${project} — Status Update${period}`,
            ``,
            `Hi team,`,
            ``,
            `Here is the latest status update:`,
            ``,
            `Progress:`,
            ...progress.map((x) => `- ${x}`),
            ``,
            `Risks:`,
            ...risks.map((x) => `- ${x}`),
            ``,
            `Next Steps:`,
            ...nextSteps.map((x) => `- ${x}`),
            ``,
            `Thanks,`,
            `[Your Name]`,
        ].join("\n");
    }

    if (target === "slack") {
        return [
            `*${project} — Status Update${period}*`,
            `*Progress*`,
            ...progress.map((x) => `• ${x}`),
            ``,
            `*Risks*`,
            ...risks.map((x) => `• ${x}`),
            ``,
            `*Next Steps*`,
            ...nextSteps.map((x) => `• ${x}`),
        ].join("\n");
    }

    // Jira
    return [
        `h3. ${project} — Status Update${period}`,
        ``,
        `*Progress*`,
        ...progress.map((x) => `- ${x}`),
        ``,
        `*Risks*`,
        ...risks.map((x) => `- ${x}`),
        ``,
        `*Next Steps*`,
        ...nextSteps.map((x) => `- ${x}`),
    ].join("\n");
}
