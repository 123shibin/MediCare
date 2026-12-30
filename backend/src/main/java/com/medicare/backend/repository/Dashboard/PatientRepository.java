
package com.medicare.backend.repository.Dashboard;

import com.medicare.backend.models.dashboard.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.Optional;
import java.util.List;

public interface PatientRepository
        extends JpaRepository<Patient, Long> {

        @EntityGraph(attributePaths = {"reports", "labs"})
        @Override
        List<Patient> findAll();

        @EntityGraph(attributePaths = {"reports", "labs"})
        @Override
        Optional<Patient> findById(Long id);


    Optional<Patient> findByMedicalRecordNumber(String medicalRecordNumber);

    boolean existsByMedicalRecordNumber(String medicalRecordNumber);
}
