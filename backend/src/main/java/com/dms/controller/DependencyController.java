package com.dms.controller;

import com.dms.dto.DependencyRequest;
import com.dms.dto.DependencyResponse;
import com.dms.service.DependencyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dependencies")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")   // Allow React dev server
public class DependencyController {

    private final DependencyService dependencyService;

    /**
     * POST /api/dependencies
     * Upload a new dependency (package) record.
     * Returns 201 Created.
     */
    @PostMapping
    public ResponseEntity<DependencyResponse> create(@Valid @RequestBody DependencyRequest request) {
        DependencyResponse response = dependencyService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/dependencies?page=0&size=10
     * Paginated list of all tracked dependencies with risk scores.
     */
    @GetMapping
    public ResponseEntity<Page<DependencyResponse>> listAll(
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(dependencyService.findAll(pageable));
    }

    /**
     * GET /api/dependencies/{id}
     * Single dependency detail + risk score.
     * Returns 404 if not found.
     */
    @GetMapping("/{id}")
    public ResponseEntity<DependencyResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(dependencyService.findById(id));
    }
}
