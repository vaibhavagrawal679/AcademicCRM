package com.academiacrm.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "meetings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Meeting {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String institutionName;

    private String date; // YYYY-MM-DD
    private String time; // HH:MM
    private String mode; // e.g. "Online", "Offline", "Phone Call"
    private String link; // Meeting URL
    private String attendees;
    
    @Column(columnDefinition = "TEXT")
    private String notes;
    
    @Column(columnDefinition = "TEXT")
    private String outcome;
    
    private String status; // "Upcoming", "Completed", "Cancelled"
}
