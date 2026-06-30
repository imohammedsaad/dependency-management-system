package com.dms.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "packages")
@Data
public class Package {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Package name is required")
    @Column(nullable = false)
    private String name;

    @NotBlank(message = "Version is required")
    @Column(nullable = false)
    private String version;

    private String license;

    @Column(name = "ecosystem")
    private String ecosystem = "maven";

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    // One package can have many vulnerabilities
    @OneToMany(mappedBy = "pkg", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<Vulnerability> vulnerabilities = new HashSet<>();
}
