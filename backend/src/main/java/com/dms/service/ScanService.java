package com.dms.service;

import com.dms.dto.DashboardSummary;
import com.dms.dto.DependencyResponse;
import com.dms.dto.ScanResult;
import com.dms.exception.ResourceNotFoundException;
import com.dms.model.Package;
import com.dms.model.Project;
import com.dms.model.Vulnerability;
import com.dms.repository.PackageRepository;
import com.dms.repository.ProjectRepository;
import com.dms.repository.VulnerabilityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScanService {

    private final ProjectRepository projectRepository;
    private final PackageRepository packageRepository;
    private final VulnerabilityRepository vulnerabilityRepository;
    private final RiskScoringService riskScoringService;

    /**
     * Run a risk scan on a project: score every package and
     * compute the overall worst-case risk level.
     */
    public ScanResult scan(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));

        List<DependencyResponse> scoredPackages = project.getPackages().stream()
                .map(riskScoringService::buildResponse)
                .sorted(Comparator.comparingInt(DependencyResponse::getRiskScore).reversed())
                .collect(Collectors.toList());

        int overallScore = scoredPackages.stream()
                .mapToInt(DependencyResponse::getRiskScore)
                .max()
                .orElse(0);

        return new ScanResult(
                project.getId(),
                project.getName(),
                overallScore,
                riskScoringService.toLevel(overallScore),
                scoredPackages
        );
    }

    /**
     * Aggregate stats for the dashboard summary card.
     */
    public DashboardSummary getDashboardSummary() {
        long totalPackages = packageRepository.count();
        long totalProjects = projectRepository.count();

        List<Vulnerability> allVulns = vulnerabilityRepository.findAll();
        long totalVulns = allVulns.size();

        long critical = allVulns.stream().filter(v -> "CRITICAL".equals(v.getSeverity())).count();
        long high     = allVulns.stream().filter(v -> "HIGH".equals(v.getSeverity())).count();
        long medium   = allVulns.stream().filter(v -> "MEDIUM".equals(v.getSeverity())).count();
        long low      = allVulns.stream().filter(v -> "LOW".equals(v.getSeverity())).count();
        long noFix    = allVulns.stream().filter(v -> v.getFixVersion() == null).count();

        long vulnerableIds = allVulns.stream()
                .map(v -> v.getPkg().getId())
                .distinct()
                .count();
        long safePackages = totalPackages - vulnerableIds;

        return new DashboardSummary(
                totalPackages, totalProjects, totalVulns,
                critical, high, medium, low,
                noFix, safePackages
        );
    }
}
