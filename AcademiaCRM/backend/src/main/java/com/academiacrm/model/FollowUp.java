package com.academiacrm.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "follow_ups")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FollowUp {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long leadId;
    private String institutionName;
    private String type; // "Call", "Email", "Meeting", "LinkedIn"
    private String dueDate; // YYYY-MM-DD
    private String dueTime; // HH:MM
    private String assignedTo;
    
    @Column(columnDefinition = "TEXT")
    private String notes;
    
    private String status; // "Pending", "Completed", "Missed", "Rescheduled"
    private String priority; // "High", "Medium", "Low"
}
