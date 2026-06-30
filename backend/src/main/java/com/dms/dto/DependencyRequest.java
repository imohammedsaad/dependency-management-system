package com.dms.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * DTO for uploading a new dependency (package) via POST /api/dependencies
 */
@Data
public class DependencyRequest {

    @NotBlank(message = "Package name is required")
    private String name;

    @NotBlank(message = "Version is required")
    private String version;

    private String license;

    private String ecosystem = "maven";
}
