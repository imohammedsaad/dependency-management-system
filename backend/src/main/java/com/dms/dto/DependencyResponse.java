package com.dms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * DTO returned for GET /api/dependencies/{id}
 * Includes the risk score computed by RiskScoringService
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DependencyResponse {

    private Long id;
    private String name;
    private String version;
    private String license;
    private String ecosystem;

    // Risk scoring results
    private int riskScore;          // 0–100
    private String riskLevel;       // CRITICAL / HIGH / MEDIUM / LOW / SAFE
    private List<VulnSummary> vulnerabilities;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VulnSummary {
        private String cveId;
        private String severity;
        private BigDecimal cvssScore;
        private String description;
        private String fixVersion;   // null = no patch available
    }
}
