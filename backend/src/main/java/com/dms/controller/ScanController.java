package com.dms.controller;

import com.dms.dto.ScanResult;
import com.dms.service.ScanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/scan")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class ScanController {

    private final ScanService scanService;

    /**
     * POST /api/scan
     * Body: { "projectId": 1 }
     * Triggers a risk scan on the given project.
     * Returns per-package scores + overall project risk level.
     */
    @PostMapping
    public ResponseEntity<ScanResult> scan(@RequestBody Map<String, Long> body) {
        Long projectId = body.get("projectId");
        if (projectId == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(scanService.scan(projectId));
    }
}
