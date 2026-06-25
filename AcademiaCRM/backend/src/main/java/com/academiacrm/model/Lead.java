package com.academiacrm.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "leads")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Lead {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String institutionName;

    private String location;
    private String institutionType; // e.g. "Engineering College", "University"
    private Integer studentStrength;
    private String website;
    private String contactPerson;
    private String designation;
    private String email;
    private String phoneNumber;
    private String programInterest;
    private String leadSource;
    private String leadStatus; // e.g. "New Lead", "Negotiation", "Closed Won"
    private String assignedExecutive;
    
    @Column(columnDefinition = "TEXT")
    private String notes;
    
    private Integer priorityScore;
    
    private LocalDateTime createdDate;
    private LocalDateTime updatedDate;
}
