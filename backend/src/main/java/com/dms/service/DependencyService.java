package com.dms.service;

import com.dms.dto.DependencyRequest;
import com.dms.dto.DependencyResponse;
import com.dms.exception.ResourceNotFoundException;
import com.dms.model.Package;
import com.dms.repository.PackageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DependencyService {

    private final PackageRepository packageRepository;
    private final RiskScoringService riskScoringService;

    /**
     * Upload a new dependency (package).
     * If the same name+version already exists, return the existing record.
     */
    public DependencyResponse create(DependencyRequest request) {
        // Idempotency: don't create duplicates
        return packageRepository.findByNameAndVersion(request.getName(), request.getVersion())
                .map(riskScoringService::buildResponse)
                .orElseGet(() -> {
                    Package pkg = new Package();
                    pkg.setName(request.getName());
                    pkg.setVersion(request.getVersion());
                    pkg.setLicense(request.getLicense());
                    pkg.setEcosystem(request.getEcosystem() != null ? request.getEcosystem() : "maven");
                    Package saved = packageRepository.save(pkg);
                    return riskScoringService.buildResponse(saved);
                });
    }

    /**
     * Paginated list of all dependencies with their risk scores.
     */
    public Page<DependencyResponse> findAll(Pageable pageable) {
        return packageRepository.findAll(pageable)
                .map(riskScoringService::buildResponse);
    }

    /**
     * Single dependency by ID with full risk detail.
     */
    public DependencyResponse findById(Long id) {
        Package pkg = packageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Package not found with id: " + id));
        return riskScoringService.buildResponse(pkg);
    }
}
