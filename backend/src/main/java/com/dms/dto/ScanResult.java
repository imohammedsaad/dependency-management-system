package com.dms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO returned by POST /api/scan
 * Contains per-package risk scores for a given project
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScanResult {

    private Long projectId;
    private String projectName;
    private int overallRiskScore;       // worst-case score across all packages
    private String overallRiskLevel;
    private List<DependencyResponse> packages;
}
