package com.academiacrm.controller;

import com.academiacrm.dto.DashboardStatsDto;
import com.academiacrm.model.Lead;
import com.academiacrm.model.Meeting;
import com.academiacrm.model.Proposal;
import com.academiacrm.repository.LeadRepository;
import com.academiacrm.repository.MeetingRepository;
import com.academiacrm.repository.ProposalRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final LeadRepository leadRepository;
    private final MeetingRepository meetingRepository;
    private final ProposalRepository proposalRepository;

    public DashboardController(LeadRepository leadRepository, MeetingRepository meetingRepository, ProposalRepository proposalRepository) {
        this.leadRepository = leadRepository;
        this.meetingRepository = meetingRepository;
        this.proposalRepository = proposalRepository;
    }

    @GetMapping("/stats")
    public DashboardStatsDto getDashboardStats() {
        List<Lead> leads = leadRepository.findAll();
        List<Meeting> meetings = meetingRepository.findAll();
        List<Proposal> proposals = proposalRepository.findAll();

        long totalInstitutions = leads.size();
        long activeLeads = leads.stream()
                .filter(l -> !List.of("Closed Won", "Closed Lost").contains(l.getLeadStatus()))
                .count();
        long highPriorityLeads = leads.stream()
                .filter(l -> l.getPriorityScore() != null && l.getPriorityScore() >= 80)
                .count();
        long meetingsScheduled = meetings.stream()
                .filter(m -> "Upcoming".equalsIgnoreCase(m.getStatus()))
                .count();
        long proposalsSent = proposals.stream()
                .filter(p -> List.of("Sent", "Under Review").contains(p.getStatus()))
                .count();
        
        long closedDeals = leads.stream()
                .filter(l -> "Closed Won".equalsIgnoreCase(l.getLeadStatus()))
                .count();
        
        int conversionRate = totalInstitutions > 0 
                ? (int) Math.round(((double) closedDeals / totalInstitutions) * 100)
                : 0;

        long revenueGenerated = proposals.stream()
                .filter(p -> "Accepted".equalsIgnoreCase(p.getStatus()))
                .mapToLong(p -> p.getPricing() != null ? p.getPricing() : 0)
                .sum();

        return DashboardStatsDto.builder()
                .totalInstitutions(totalInstitutions)
                .activeLeads(activeLeads)
                .highPriorityLeads(highPriorityLeads)
                .meetingsScheduled(meetingsScheduled)
                .proposalsSent(proposalsSent)
                .closedDeals(closedDeals)
                .conversionRate(conversionRate)
                .revenueGenerated(revenueGenerated)
                .build();
    }
}
