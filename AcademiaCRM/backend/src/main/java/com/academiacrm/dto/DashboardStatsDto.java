package com.academiacrm.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDto {
    private long totalInstitutions;
    private long activeLeads;
    private long highPriorityLeads;
    private long meetingsScheduled;
    private long proposalsSent;
    private long closedDeals;
    private int conversionRate;
    private long revenueGenerated;
}
