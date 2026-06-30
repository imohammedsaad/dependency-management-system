package com.dms.controller;

import com.dms.dto.DashboardSummary;
import com.dms.service.ScanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class DashboardController {

    private final ScanService scanService;

    /**
     * GET /api/dashboard/summary
     * Aggregate stats: totals, severity counts, safe vs vulnerable packages.
     */
    @GetMapping("/summary")
    public ResponseEntity<DashboardSummary> getSummary() {
        return ResponseEntity.ok(scanService.getDashboardSummary());
    }
}
