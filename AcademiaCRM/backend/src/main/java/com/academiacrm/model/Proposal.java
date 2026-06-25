package com.academiacrm.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "proposals")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Proposal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String proposalNumber;

    @Column(nullable = false)
    private String institution;

    private String program;
    private Integer pricing;
    private String proposalDate; // YYYY-MM-DD
    private String expiryDate;   // YYYY-MM-DD
    private String status;       // "Draft", "Sent", "Under Review", "Accepted", "Rejected"
    
    @Column(columnDefinition = "TEXT")
    private String notes;
}
