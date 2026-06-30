package com.dms.repository;

import com.dms.model.Package;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PackageRepository extends JpaRepository<Package, Long> {

    Optional<Package> findByNameAndVersion(String name, String version);

    // Find all packages that have at least one vulnerability
    @Query("SELECT DISTINCT p FROM Package p JOIN p.vulnerabilities v")
    List<Package> findVulnerablePackages();
}
