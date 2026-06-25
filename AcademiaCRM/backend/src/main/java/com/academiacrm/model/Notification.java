package com.academiacrm.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type; // e.g. "lead_assigned", "followup_due", etc.
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String message;
    
    private LocalDateTime time;
    private Boolean isRead; // Note: 'read' is a SQL reserved keyword in some databases, so let's use 'isRead' (and map it to 'read' or just keep it)
    private String priority; // "high", "medium", "low"
    private String icon; // e.g. "UserPlus", "Bell", "Calendar"
}
