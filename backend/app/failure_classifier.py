from __future__ import annotations

import re
from dataclasses import dataclass


@dataclass(frozen=True)
class FailurePattern:
    category: str
    pattern: str
    description: str


FAILURE_PATTERNS: list[FailurePattern] = [
    FailurePattern("dependency install failure", r"(npm ERR!|pip failed|Could not resolve dependencies|poetry install)", "Dependency installation failed."),
    FailurePattern("test failure", r"(FAILED tests?|AssertionError|pytest failed|Jest failed|Test suite failed)", "Tests failed during workflow execution."),
    FailurePattern("build failure", r"(Build failed|Compilation failed|TypeScript error|Module not found|vite build)", "Build or compilation step failed."),
    FailurePattern("Docker build failure", r"(docker build|failed to solve|buildx failed|executor failed running)", "Docker image build failed."),
    FailurePattern("environment variable missing", r"(KeyError|Missing required environment variable|not set|No value for required variable)", "Required environment variable or secret was missing."),
    FailurePattern("deployment failure", r"(deployment failed|release failed|helm upgrade failed|terraform apply failed)", "Deployment or release step failed."),
    FailurePattern("timeout", r"(timed out|timeout|operation exceeded|The operation was canceled)", "Job or step timed out."),
]


def classify_failure(log_text: str) -> tuple[str, str]:
    excerpt = extract_relevant_excerpt(log_text)
    for pattern in FAILURE_PATTERNS:
        if re.search(pattern.pattern, log_text, flags=re.IGNORECASE):
            return pattern.category, excerpt
    return "unknown failure", excerpt


def extract_relevant_excerpt(log_text: str, max_lines: int = 8) -> str:
    lines = [line.strip() for line in log_text.splitlines() if line.strip()]
    if not lines:
        return "No logs available."

    interesting = [
        line
        for line in lines
        if any(keyword in line.lower() for keyword in ["error", "failed", "exception", "timeout", "cannot", "missing"])
    ]
    source = interesting if interesting else lines[-max_lines:]
    return "\n".join(source[:max_lines])[:4000]
