package com.dms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO returned for GET /api/dashboard/summary
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummary {

    private long totalPackages;
    private long totalProjects;
    private long totalVulnerabilities;
    private long criticalCount;
    private long highCount;
    private long mediumCount;
    private long lowCount;
    private long packagesWithNoFix;     // CVEs with no fix_version available
    private long safePackages;          // packages with zero vulnerabilities
}
