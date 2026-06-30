package com.dms.service;

import com.dms.dto.DependencyResponse;
import com.dms.dto.DependencyResponse.VulnSummary;
import com.dms.model.Package;
import com.dms.model.Vulnerability;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Risk Scoring Logic
 * ==================
 * Score is 0–100. Factors:
 *
 *   1. CVSS score weight  — the maximum CVSS score across all CVEs
 *      CRITICAL (9.0–10.0) → base 80
 *      HIGH     (7.0–8.9)  → base 60
 *      MEDIUM   (4.0–6.9)  → base 35
 *      LOW      (0.1–3.9)  → base 15
 *
 *   2. Number of vulnerabilities bonus (+5 per extra CVE, max +15)
 *
 *   3. No-fix penalty (+10 if any CVE has no fix version)
 *
 * Final risk level:
 *   80–100 → CRITICAL
 *   60–79  → HIGH
 *   35–59  → MEDIUM
 *   1–34   → LOW
 *   0      → SAFE
 */
@Service
public class RiskScoringService {

    public DependencyResponse buildResponse(Package pkg) {
        Set<Vulnerability> vulns = pkg.getVulnerabilities();

        List<VulnSummary> vulnSummaries = vulns.stream()
                .map(v -> new VulnSummary(
                        v.getCveId(),
                        v.getSeverity(),
                        v.getCvssScore(),
                        v.getDescription(),
                        v.getFixVersion()))
                .collect(Collectors.toList());

        int score = calculateScore(vulns);
        String level = toLevel(score);

        return new DependencyResponse(
                pkg.getId(),
                pkg.getName(),
                pkg.getVersion(),
                pkg.getLicense(),
                pkg.getEcosystem(),
                score,
                level,
                vulnSummaries
        );
    }

    /**
     * Core risk score calculation
     */
    public int calculateScore(Set<Vulnerability> vulns) {
        if (vulns == null || vulns.isEmpty()) {
            return 0;
        }

        // 1. Base score from worst CVSS
        double maxCvss = vulns.stream()
                .filter(v -> v.getCvssScore() != null)
                .mapToDouble(v -> v.getCvssScore().doubleValue())
                .max()
                .orElse(0.0);

        int baseScore;
        if (maxCvss >= 9.0) {
            baseScore = 80;
        } else if (maxCvss >= 7.0) {
            baseScore = 60;
        } else if (maxCvss >= 4.0) {
            baseScore = 35;
        } else if (maxCvss > 0) {
            baseScore = 15;
        } else {
            baseScore = 10; // no CVSS data but CVE exists
        }

        // 2. Multiple CVE bonus (+5 per extra, capped at +15)
        int extraVulns = Math.min(vulns.size() - 1, 3);
        int multiBonus = extraVulns * 5;

        // 3. No-fix penalty
        boolean hasNoFix = vulns.stream().anyMatch(v -> v.getFixVersion() == null);
        int noFixPenalty = hasNoFix ? 10 : 0;

        return Math.min(100, baseScore + multiBonus + noFixPenalty);
    }

    /**
     * Convert numeric score → label
     */
    public String toLevel(int score) {
        if (score >= 80) return "CRITICAL";
        if (score >= 60) return "HIGH";
        if (score >= 35) return "MEDIUM";
        if (score >= 1)  return "LOW";
        return "SAFE";
    }
}
